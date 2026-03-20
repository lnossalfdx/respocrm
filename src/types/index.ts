export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'vendedor' | 'operacao';
  avatar?: string;
  cargo: string;
}

export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  stage: FunnelStage;
  responsible: string;
  responsibleId: string;
  temperature: 'hot' | 'warm' | 'cold';
  value: number;
  valueSetup?: number;
  valueMonthly?: number;
  imported?: boolean;
  acceptedFromImport?: boolean;
  lastContact: string;
  tags: string[];
  notes: string;
  createdAt: string;
  interactions: Interaction[];
}

export type FunnelStage =
  | 'prospeccao'
  | 'primeiro-contato'
  | 'qualificacao'
  | 'proposta'
  | 'negociacao'
  | 'fechado'
  | 'perdido';

export interface Interaction {
  id: string;
  type: 'call' | 'email' | 'meeting' | 'whatsapp' | 'note';
  description: string;
  date: string;
  userId: string;
}

export interface Project {
  id: string;
  clientName: string;
  leadId: string;
  startDate: string;
  status: 'em-andamento' | 'concluido' | 'pausado';
  responsibleId: string;
  responsible: string;
  progress: number;
  briefing: Record<string, string>;
  accesses: Access[];
  materials: Material[];
  contractUrl?: string;
  checklistItems: ChecklistItem[];
}

export interface Access {
  id: string;
  label: string;
  url: string;
  username: string;
  password: string;
}

export interface Material {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadedAt: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface Financial {
  id: string;
  clientName: string;
  leadId: string;
  value: number;
  type: 'unico' | 'recorrente';
  dueDate: string;
  status: 'pago' | 'pendente' | 'atrasado';
  month: string;
}

export interface Appointment {
  id: string;
  title: string;
  type: 'reuniao' | 'followup' | 'demo' | 'ligacao' | 'outro';
  leadId?: string;
  leadName?: string;
  responsibleId: string;
  responsible: string;
  date: string;
  time: string;
  duration: number;
  notes?: string;
}

export interface Activity {
  id: string;
  type: 'lead_created' | 'lead_moved' | 'project_created' | 'payment_received' | 'appointment_created';
  description: string;
  date: string;
  userId: string;
  userName: string;
}
