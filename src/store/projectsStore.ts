import { create } from 'zustand';
import type { Project, Access, ChecklistItem, Material } from '../types';
import { supabase } from '../lib/supabase';

type RealtimePayload = { eventType: 'INSERT' | 'UPDATE' | 'DELETE'; new: Record<string, unknown>; old: Record<string, unknown> };

async function fetchFullProject(id: string): Promise<Project | null> {
  const { data: p } = await supabase.from('projects').select('*').eq('id', id).single();
  if (!p) return null;
  const [{ data: accesses }, { data: materials }, { data: checklist }] = await Promise.all([
    supabase.from('accesses').select('*').eq('project_id', id),
    supabase.from('materials').select('*').eq('project_id', id),
    supabase.from('checklist_items').select('*').eq('project_id', id),
  ]);
  return mapProject(p as Record<string, unknown>, accesses || [], materials || [], checklist || []);
}

function mapProject(p: Record<string, unknown>, accesses: Record<string, unknown>[], materials: Record<string, unknown>[], checklist: Record<string, unknown>[]): Project {
  return {
    id: p.id as string,
    clientName: p.client_name as string,
    leadId: (p.lead_id as string) || '',
    startDate: (p.start_date as string)?.split('T')[0] || '',
    status: p.status as Project['status'],
    responsibleId: (p.responsible_id as string) || '',
    responsible: (p.responsible as string) || '',
    progress: Number(p.progress) || 0,
    briefing: (p.briefing as Record<string, string>) || {},
    contractUrl: (p.contract_url as string) || '',
    accesses: accesses.map((a) => ({ id: a.id as string, label: a.label as string, url: (a.url as string) || '', username: (a.username as string) || '', password: (a.password as string) || '' })),
    materials: materials.map((m) => ({ id: m.id as string, name: m.name as string, type: (m.type as string) || '', size: (m.size as string) || '', uploadedAt: (m.uploaded_at as string)?.split('T')[0] || '' })),
    checklistItems: checklist.map((c) => ({ id: c.id as string, label: c.label as string, done: Boolean(c.done) })),
  };
}

interface ProjectsState {
  projects: Project[];
  loading: boolean;
  initialized: boolean;
  fetchProjects: () => Promise<void>;
  subscribeRealtime: () => () => void;
  addProject: (project: Omit<Project, 'id' | 'accesses' | 'materials' | 'checklistItems' | 'briefing'>) => Promise<void>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  addAccess: (projectId: string, access: Omit<Access, 'id'>) => Promise<void>;
  updateAccess: (projectId: string, accessId: string, updates: Partial<Access>) => Promise<void>;
  deleteAccess: (projectId: string, accessId: string) => Promise<void>;
  addChecklistItem: (projectId: string, item: Omit<ChecklistItem, 'id'>) => Promise<void>;
  toggleChecklistItem: (projectId: string, itemId: string) => Promise<void>;
  deleteChecklistItem: (projectId: string, itemId: string) => Promise<void>;
  addMaterial: (projectId: string, material: Omit<Material, 'id'>) => Promise<void>;
  deleteMaterial: (projectId: string, materialId: string) => Promise<void>;
  updateBriefing: (projectId: string, briefing: Record<string, string>) => Promise<void>;
}

export const useProjectsStore = create<ProjectsState>()((set, get) => ({
  projects: [],
  loading: false,
  initialized: false,

  fetchProjects: async () => {
    set({ loading: true });
    const { data: projectsData, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
    if (error) { set({ loading: false }); return; }

    const [{ data: accessesData }, { data: materialsData }, { data: checklistData }] = await Promise.all([
      supabase.from('accesses').select('*'),
      supabase.from('materials').select('*'),
      supabase.from('checklist_items').select('*'),
    ]);

    const projects = (projectsData || []).map((p) => mapProject(
      p as Record<string, unknown>,
      (accessesData || []).filter((a) => a.project_id === p.id) as Record<string, unknown>[],
      (materialsData || []).filter((m) => m.project_id === p.id) as Record<string, unknown>[],
      (checklistData || []).filter((c) => c.project_id === p.id) as Record<string, unknown>[],
    ));

    set({ projects, loading: false, initialized: true });
  },

  subscribeRealtime: () => {
    const channel = supabase
      .channel('projects-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, async (payload: RealtimePayload) => {
        if (payload.eventType === 'DELETE') {
          set((s) => ({ projects: s.projects.filter((p) => p.id !== payload.old.id) }));
        } else {
          const updated = await fetchFullProject(payload.new.id as string);
          if (!updated) return;
          if (payload.eventType === 'INSERT') set((s) => ({ projects: [updated, ...s.projects] }));
          else set((s) => ({ projects: s.projects.map((p) => p.id === updated.id ? updated : p) }));
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'accesses' }, async () => { await get().fetchProjects(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'checklist_items' }, async () => { await get().fetchProjects(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'materials' }, async () => { await get().fetchProjects(); })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  },

  addProject: async (project) => {
    const { error } = await supabase.from('projects').insert({
      client_name: project.clientName,
      lead_id: project.leadId || null,
      start_date: project.startDate,
      status: project.status,
      responsible_id: project.responsibleId || null,
      responsible: project.responsible,
      progress: project.progress,
      briefing: {},
      contract_url: project.contractUrl || '',
    });
    if (error) console.error('addProject error:', error);
  },

  updateProject: async (id, updates) => {
    const patch: Record<string, unknown> = {};
    if (updates.clientName !== undefined) patch.client_name = updates.clientName;
    if (updates.status !== undefined) patch.status = updates.status;
    if (updates.progress !== undefined) patch.progress = updates.progress;
    if (updates.responsible !== undefined) patch.responsible = updates.responsible;
    if (updates.responsibleId !== undefined) patch.responsible_id = updates.responsibleId;
    if (updates.contractUrl !== undefined) patch.contract_url = updates.contractUrl;
    if (Object.keys(patch).length > 0) {
      await supabase.from('projects').update(patch).eq('id', id);
    }
    set((s) => ({ projects: s.projects.map((p) => p.id === id ? { ...p, ...updates } : p) }));
  },

  deleteProject: async (id) => {
    await supabase.from('projects').delete().eq('id', id);
  },

  addAccess: async (projectId, access) => {
    await supabase.from('accesses').insert({ project_id: projectId, ...access });
    await get().fetchProjects();
  },

  updateAccess: async (projectId, accessId, updates) => {
    await supabase.from('accesses').update(updates).eq('id', accessId);
    set((s) => ({
      projects: s.projects.map((p) => p.id === projectId
        ? { ...p, accesses: p.accesses.map((a) => a.id === accessId ? { ...a, ...updates } : a) }
        : p),
    }));
  },

  deleteAccess: async (projectId, accessId) => {
    await supabase.from('accesses').delete().eq('id', accessId);
    set((s) => ({
      projects: s.projects.map((p) => p.id === projectId ? { ...p, accesses: p.accesses.filter((a) => a.id !== accessId) } : p),
    }));
  },

  addChecklistItem: async (projectId, item) => {
    await supabase.from('checklist_items').insert({ project_id: projectId, label: item.label, done: item.done });
    await get().fetchProjects();
  },

  toggleChecklistItem: async (projectId, itemId) => {
    const project = get().projects.find((p) => p.id === projectId);
    const item = project?.checklistItems.find((c) => c.id === itemId);
    if (!item) return;
    await supabase.from('checklist_items').update({ done: !item.done }).eq('id', itemId);
    set((s) => ({
      projects: s.projects.map((p) => p.id === projectId
        ? { ...p, checklistItems: p.checklistItems.map((c) => c.id === itemId ? { ...c, done: !c.done } : c) }
        : p),
    }));
  },

  deleteChecklistItem: async (projectId, itemId) => {
    await supabase.from('checklist_items').delete().eq('id', itemId);
    set((s) => ({
      projects: s.projects.map((p) => p.id === projectId ? { ...p, checklistItems: p.checklistItems.filter((c) => c.id !== itemId) } : p),
    }));
  },

  addMaterial: async (projectId, material) => {
    await supabase.from('materials').insert({ project_id: projectId, name: material.name, type: material.type, size: material.size });
    await get().fetchProjects();
  },

  deleteMaterial: async (projectId, materialId) => {
    await supabase.from('materials').delete().eq('id', materialId);
    set((s) => ({
      projects: s.projects.map((p) => p.id === projectId ? { ...p, materials: p.materials.filter((m) => m.id !== materialId) } : p),
    }));
  },

  updateBriefing: async (projectId, briefing) => {
    await supabase.from('projects').update({ briefing }).eq('id', projectId);
    set((s) => ({ projects: s.projects.map((p) => p.id === projectId ? { ...p, briefing } : p) }));
  },
}));
