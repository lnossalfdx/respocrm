import { create } from 'zustand';
import type { Activity } from '../types';
import { supabase } from '../lib/supabase';

type RealtimePayload = { eventType: 'INSERT' | 'UPDATE' | 'DELETE'; new: Record<string, unknown>; old: Record<string, unknown> };

function mapRow(row: Record<string, unknown>): Activity {
  return {
    id: row.id as string,
    type: row.type as Activity['type'],
    description: row.description as string,
    date: (row.date as string) || '',
    userId: (row.user_id as string) || '',
    userName: (row.user_name as string) || '',
  };
}

interface ActivitiesState {
  activities: Activity[];
  loading: boolean;
  initialized: boolean;
  fetchActivities: () => Promise<void>;
  subscribeRealtime: () => () => void;
  addActivity: (activity: Omit<Activity, 'id'>) => Promise<void>;
}

export const useActivitiesStore = create<ActivitiesState>()((set) => ({
  activities: [],
  loading: false,
  initialized: false,

  fetchActivities: async () => {
    set({ loading: true });
    const { data, error } = await supabase.from('activities').select('*').order('date', { ascending: false }).limit(50);
    if (error) { set({ loading: false }); return; }
    set({ activities: (data || []).map((r) => mapRow(r as Record<string, unknown>)), loading: false, initialized: true });
  },

  subscribeRealtime: () => {
    const channel = supabase
      .channel('activities-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'activities' }, (payload: RealtimePayload) => {
        set((s) => ({ activities: [mapRow(payload.new), ...s.activities].slice(0, 50) }));
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  },

  addActivity: async (activity) => {
    await supabase.from('activities').insert({
      type: activity.type,
      description: activity.description,
      date: activity.date || new Date().toISOString(),
      user_id: activity.userId || null,
      user_name: activity.userName,
    });
  },
}));
