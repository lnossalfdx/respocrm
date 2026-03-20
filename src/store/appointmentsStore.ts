import { create } from 'zustand';
import type { Appointment } from '../types';
import { supabase } from '../lib/supabase';

type RealtimePayload = { eventType: 'INSERT' | 'UPDATE' | 'DELETE'; new: Record<string, unknown>; old: Record<string, unknown> };

function mapRow(row: Record<string, unknown>): Appointment {
  return {
    id: row.id as string,
    title: row.title as string,
    type: row.type as Appointment['type'],
    leadId: (row.lead_id as string) || undefined,
    leadName: (row.lead_name as string) || '',
    responsibleId: (row.responsible_id as string) || '',
    responsible: (row.responsible as string) || '',
    date: (row.date as string)?.split('T')[0] || '',
    time: (row.time as string) || '',
    duration: Number(row.duration) || 60,
    notes: (row.notes as string) || '',
  };
}

interface AppointmentsState {
  appointments: Appointment[];
  loading: boolean;
  initialized: boolean;
  fetchAppointments: () => Promise<void>;
  subscribeRealtime: () => () => void;
  addAppointment: (appointment: Omit<Appointment, 'id'>) => Promise<void>;
  updateAppointment: (id: string, updates: Partial<Appointment>) => Promise<void>;
  deleteAppointment: (id: string) => Promise<void>;
}

export const useAppointmentsStore = create<AppointmentsState>()((set) => ({
  appointments: [],
  loading: false,
  initialized: false,

  fetchAppointments: async () => {
    set({ loading: true });
    const { data, error } = await supabase.from('appointments').select('*').order('date', { ascending: true });
    if (error) { set({ loading: false }); return; }
    set({ appointments: (data || []).map((r) => mapRow(r as Record<string, unknown>)), loading: false, initialized: true });
  },

  subscribeRealtime: () => {
    const channel = supabase
      .channel('appointments-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments' }, (payload: RealtimePayload) => {
        if (payload.eventType === 'INSERT') {
          set((s) => ({ appointments: [...s.appointments, mapRow(payload.new)].sort((a, b) => a.date.localeCompare(b.date)) }));
        } else if (payload.eventType === 'UPDATE') {
          set((s) => ({ appointments: s.appointments.map((a) => a.id === payload.new.id ? mapRow(payload.new) : a) }));
        } else if (payload.eventType === 'DELETE') {
          set((s) => ({ appointments: s.appointments.filter((a) => a.id !== payload.old.id) }));
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  },

  addAppointment: async (appointment) => {
    const { error } = await supabase.from('appointments').insert({
      title: appointment.title,
      type: appointment.type,
      lead_id: appointment.leadId || null,
      lead_name: appointment.leadName,
      responsible_id: appointment.responsibleId || null,
      responsible: appointment.responsible,
      date: appointment.date,
      time: appointment.time,
      duration: appointment.duration,
      notes: appointment.notes,
    });
    if (error) console.error('addAppointment error:', error);
  },

  updateAppointment: async (id, updates) => {
    const patch: Record<string, unknown> = {};
    if (updates.title !== undefined) patch.title = updates.title;
    if (updates.type !== undefined) patch.type = updates.type;
    if (updates.date !== undefined) patch.date = updates.date;
    if (updates.time !== undefined) patch.time = updates.time;
    if (updates.duration !== undefined) patch.duration = updates.duration;
    if (updates.notes !== undefined) patch.notes = updates.notes;
    if (updates.responsible !== undefined) patch.responsible = updates.responsible;
    await supabase.from('appointments').update(patch).eq('id', id);
    set((s) => ({ appointments: s.appointments.map((a) => a.id === id ? { ...a, ...updates } : a) }));
  },

  deleteAppointment: async (id) => {
    await supabase.from('appointments').delete().eq('id', id);
  },
}));
