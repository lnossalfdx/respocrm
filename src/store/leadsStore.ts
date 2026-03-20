import { create } from 'zustand';
import type { Lead, FunnelStage, Interaction } from '../types';
import { supabase } from '../lib/supabase';

type RealtimePayload = { eventType: 'INSERT' | 'UPDATE' | 'DELETE'; new: Record<string, unknown>; old: Record<string, unknown> };

function mapRow(row: Record<string, unknown>): Lead {
  return {
    id: row.id as string,
    name: row.name as string,
    company: (row.company as string) || '',
    email: (row.email as string) || '',
    phone: (row.phone as string) || '',
    stage: row.stage as FunnelStage,
    responsible: (row.responsible as string) || '',
    responsibleId: (row.responsible_id as string) || '',
    temperature: row.temperature as Lead['temperature'],
    value: Number(row.value) || 0,
    valueSetup: Number(row.value_setup) || 0,
    valueMonthly: Number(row.value_monthly) || 0,
    lastContact: (row.last_contact as string)?.split('T')[0] || '',
    tags: (row.tags as string[]) || [],
    notes: (row.notes as string) || '',
    imported: Boolean(row.imported),
    acceptedFromImport: Boolean(row.accepted_from_import),
    createdAt: (row.created_at as string)?.split('T')[0] || '',
    interactions: [],
  };
}

function mapInteractionRow(row: Record<string, unknown>): Interaction {
  return {
    id: row.id as string,
    type: row.type as Interaction['type'],
    description: row.description as string,
    date: (row.date as string)?.split('T')[0] || '',
    userId: (row.user_id as string) || '',
  };
}

interface LeadsState {
  leads: Lead[];
  loading: boolean;
  initialized: boolean;
  fetchLeads: () => Promise<void>;
  subscribeRealtime: () => () => void;
  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'interactions'>) => Promise<void>;
  updateLead: (id: string, updates: Partial<Lead>) => Promise<void>;
  deleteLead: (id: string) => Promise<void>;
  moveLead: (id: string, stage: FunnelStage) => Promise<void>;
  addInteraction: (leadId: string, interaction: Omit<Interaction, 'id'>) => Promise<void>;
  deleteInteraction: (leadId: string, interactionId: string) => Promise<void>;
}

export const useLeadsStore = create<LeadsState>()((set, get) => ({
  leads: [],
  loading: false,
  initialized: false,

  fetchLeads: async () => {
    set({ loading: true });
    const { data: leadsData, error } = await supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) { set({ loading: false }); return; }

    const { data: interactionsData } = await supabase
      .from('interactions')
      .select('*')
      .order('created_at', { ascending: false });

    const interactionsByLead: Record<string, Interaction[]> = {};
    (interactionsData || []).forEach((row) => {
      const leadId = row.lead_id as string;
      if (!interactionsByLead[leadId]) interactionsByLead[leadId] = [];
      interactionsByLead[leadId].push(mapInteractionRow(row as Record<string, unknown>));
    });

    const leads = (leadsData || []).map((row) => ({
      ...mapRow(row as Record<string, unknown>),
      interactions: interactionsByLead[row.id as string] || [],
    }));

    set({ leads, loading: false, initialized: true });
  },

  subscribeRealtime: () => {
    const channel = supabase
      .channel('leads-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, async (payload: RealtimePayload) => {
        if (payload.eventType === 'INSERT') {
          const newLead = { ...mapRow(payload.new), interactions: [] };
          set((s) => ({ leads: [newLead, ...s.leads] }));
        } else if (payload.eventType === 'UPDATE') {
          set((s) => ({
            leads: s.leads.map((l) => l.id === payload.new.id ? { ...mapRow(payload.new), interactions: l.interactions } : l),
          }));
        } else if (payload.eventType === 'DELETE') {
          set((s) => ({ leads: s.leads.filter((l) => l.id !== payload.old.id) }));
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'interactions' }, async (payload: RealtimePayload) => {
        if (payload.eventType === 'INSERT') {
          const interaction = mapInteractionRow(payload.new);
          const leadId = payload.new.lead_id as string;
          set((s) => ({
            leads: s.leads.map((l) => l.id === leadId ? { ...l, interactions: [interaction, ...l.interactions] } : l),
          }));
        } else if (payload.eventType === 'DELETE') {
          const leadId = payload.old.lead_id as string;
          const iId = payload.old.id as string;
          set((s) => ({
            leads: s.leads.map((l) => l.id === leadId ? { ...l, interactions: l.interactions.filter((i) => i.id !== iId) } : l),
          }));
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  },

  addLead: async (lead) => {
    const { error } = await supabase.from('leads').insert({
      name: lead.name,
      company: lead.company,
      email: lead.email,
      phone: lead.phone,
      stage: lead.stage,
      responsible: lead.responsible,
      responsible_id: lead.responsibleId || null,
      temperature: lead.temperature,
      value: lead.value || 0,
      value_setup: lead.valueSetup || 0,
      value_monthly: lead.valueMonthly || 0,
      last_contact: lead.lastContact,
      tags: lead.tags,
      notes: lead.notes,
      imported: lead.imported || false,
      accepted_from_import: lead.acceptedFromImport || false,
    });
    if (error) console.error('addLead error:', error);
  },

  updateLead: async (id, updates) => {
    const patch: Record<string, unknown> = {};
    if (updates.name !== undefined) patch.name = updates.name;
    if (updates.company !== undefined) patch.company = updates.company;
    if (updates.email !== undefined) patch.email = updates.email;
    if (updates.phone !== undefined) patch.phone = updates.phone;
    if (updates.stage !== undefined) patch.stage = updates.stage;
    if (updates.responsible !== undefined) patch.responsible = updates.responsible;
    if (updates.responsibleId !== undefined) patch.responsible_id = updates.responsibleId || null;
    if (updates.temperature !== undefined) patch.temperature = updates.temperature;
    if (updates.value !== undefined) patch.value = updates.value;
    if (updates.valueSetup !== undefined) patch.value_setup = updates.valueSetup;
    if (updates.valueMonthly !== undefined) patch.value_monthly = updates.valueMonthly;
    if (updates.lastContact !== undefined) patch.last_contact = updates.lastContact;
    if (updates.tags !== undefined) patch.tags = updates.tags;
    if (updates.notes !== undefined) patch.notes = updates.notes;
    if (updates.imported !== undefined) patch.imported = updates.imported;
    if (updates.acceptedFromImport !== undefined) patch.accepted_from_import = updates.acceptedFromImport;

    // Handle interactions separately
    if (updates.interactions !== undefined) {
      // Optimistic update only
      set((s) => ({ leads: s.leads.map((l) => l.id === id ? { ...l, interactions: updates.interactions! } : l) }));
      return;
    }

    const { error } = await supabase.from('leads').update(patch).eq('id', id);
    if (error) console.error('updateLead error:', error);
  },

  deleteLead: async (id) => {
    const { error } = await supabase.from('leads').delete().eq('id', id);
    if (error) console.error('deleteLead error:', error);
  },

  moveLead: async (id, stage) => {
    const { error } = await supabase.from('leads').update({ stage }).eq('id', id);
    if (error) console.error('moveLead error:', error);
  },

  addInteraction: async (leadId, interaction) => {
    const { error } = await supabase.from('interactions').insert({
      lead_id: leadId,
      type: interaction.type,
      description: interaction.description,
      date: interaction.date,
      user_id: interaction.userId || null,
    });
    if (error) console.error('addInteraction error:', error);
    // Optimistic local update
    const newInteraction: Interaction = { ...interaction, id: `temp-${Date.now()}` };
    set((s) => ({
      leads: s.leads.map((l) => l.id === leadId ? { ...l, interactions: [newInteraction, ...l.interactions] } : l),
    }));
    await get().fetchLeads(); // refresh to get real id
  },

  deleteInteraction: async (leadId, interactionId) => {
    await supabase.from('interactions').delete().eq('id', interactionId);
    set((s) => ({
      leads: s.leads.map((l) => l.id === leadId ? { ...l, interactions: l.interactions.filter((i) => i.id !== interactionId) } : l),
    }));
  },
}));
