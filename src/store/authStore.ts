import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../types';
import { supabase } from '../lib/supabase';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginError: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  initAuth: () => Promise<void>;
}

async function fetchProfile(userId: string): Promise<User | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error || !data) return null;
  return {
    id: data.id,
    name: data.name,
    email: data.email,
    role: data.role,
    cargo: data.cargo,
  };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      loginError: null,

      initAuth: async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const profile = await fetchProfile(session.user.id);
          if (profile) set({ user: profile, isAuthenticated: true });
        }
        // Listen for auth state changes
        supabase.auth.onAuthStateChange(async (_event, session) => {
          if (session?.user) {
            const profile = await fetchProfile(session.user.id);
            if (profile) set({ user: profile, isAuthenticated: true });
          } else {
            set({ user: null, isAuthenticated: false });
          }
        });
      },

      login: async (email, password) => {
        set({ isLoading: true, loginError: null });
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error || !data.user) {
          set({ isLoading: false, loginError: 'Email ou senha incorretos.' });
          return false;
        }
        const profile = await fetchProfile(data.user.id);
        if (!profile) {
          set({ isLoading: false, loginError: 'Perfil não encontrado. Contate o administrador.' });
          return false;
        }
        set({ user: profile, isAuthenticated: true, isLoading: false });
        return true;
      },

      logout: async () => {
        await supabase.auth.signOut();
        set({ user: null, isAuthenticated: false });
      },
    }),
    { name: 'auth-store', partialize: (s) => ({ user: s.user, isAuthenticated: s.isAuthenticated }) }
  )
);
