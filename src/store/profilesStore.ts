import { create } from 'zustand';
import { supabase } from '../lib/supabase';

interface Profile { id: string; name: string; email: string; role: string; cargo: string; }
interface ProfilesState { profiles: Profile[]; fetchProfiles: () => Promise<void>; }

export const useProfilesStore = create<ProfilesState>()((set) => ({
  profiles: [],
  fetchProfiles: async () => {
    const { data } = await supabase.from('profiles').select('*');
    set({ profiles: data || [] });
  },
}));
