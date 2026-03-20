import { create } from 'zustand';
import type { Financial } from '../types';
import { supabase } from '../lib/supabase';

type RealtimePayload = { eventType: 'INSERT' | 'UPDATE' | 'DELETE'; new: Record<string, unknown>; old: Record<string, unknown> };

function mapRow(row: Record<string, unknown>): Financial {
  return {
    id: row.id as string,
    clientName: row.client_name as string,
    leadId: (row.lead_id as string) || '',
    value: Number(row.value) || 0,
    type: row.type as Financial['type'],
    dueDate: (row.due_date as string)?.split('T')[0] || '',
    status: row.status as Financial['status'],
    month: (row.month as string) || '',
  };
}

interface FinancialState {
  records: Financial[];
  loading: boolean;
  initialized: boolean;
  fetchRecords: () => Promise<void>;
  subscribeRealtime: () => () => void;
  addRecord: (record: Omit<Financial, 'id'>) => Promise<void>;
  updateRecord: (id: string, updates: Partial<Financial>) => Promise<void>;
  deleteRecord: (id: string) => Promise<void>;
}

export const useFinancialStore = create<FinancialState>()((set) => ({
  records: [],
  loading: false,
  initialized: false,

  fetchRecords: async () => {
    set({ loading: true });
    const { data, error } = await supabase.from('financial').select('*').order('created_at', { ascending: false });
    if (error) { set({ loading: false }); return; }
    set({ records: (data || []).map((r) => mapRow(r as Record<string, unknown>)), loading: false, initialized: true });
  },

  subscribeRealtime: () => {
    const channel = supabase
      .channel('financial-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'financial' }, (payload: RealtimePayload) => {
        if (payload.eventType === 'INSERT') {
          set((s) => ({ records: [mapRow(payload.new), ...s.records] }));
        } else if (payload.eventType === 'UPDATE') {
          set((s) => ({ records: s.records.map((r) => r.id === payload.new.id ? mapRow(payload.new) : r) }));
        } else if (payload.eventType === 'DELETE') {
          set((s) => ({ records: s.records.filter((r) => r.id !== payload.old.id) }));
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  },

  addRecord: async (record) => {
    const { error } = await supabase.from('financial').insert({
      client_name: record.clientName,
      lead_id: record.leadId || null,
      value: record.value,
      type: record.type,
      due_date: record.dueDate,
      status: record.status,
      month: record.month,
    });
    if (error) console.error('addRecord error:', error);
  },

  updateRecord: async (id, updates) => {
    const patch: Record<string, unknown> = {};
    if (updates.clientName !== undefined) patch.client_name = updates.clientName;
    if (updates.value !== undefined) patch.value = updates.value;
    if (updates.status !== undefined) patch.status = updates.status;
    if (updates.dueDate !== undefined) patch.due_date = updates.dueDate;
    if (updates.type !== undefined) patch.type = updates.type;
    await supabase.from('financial').update(patch).eq('id', id);
    set((s) => ({ records: s.records.map((r) => r.id === id ? { ...r, ...updates } : r) }));
  },

  deleteRecord: async (id) => {
    await supabase.from('financial').delete().eq('id', id);
  },
}));
