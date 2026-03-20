import React, { useState, useRef, type MutableRefObject } from 'react';
import {
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  DragOverlay,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Plus, Calendar, X, Save, Trash2, Phone, Mail, Users, MessageCircle, FileText, Clock } from 'lucide-react';
import { useLeadsStore } from '../store/leadsStore';
import { temperatureLabel } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import type { Lead, FunnelStage, Interaction } from '../types';
import { useProfilesStore } from '../store/profilesStore';

const columns: { id: FunnelStage; label: string; emoji?: string; color: string }[] = [
  { id: 'prospeccao', label: 'Prospecção', color: '#64748b' },
  { id: 'primeiro-contato', label: 'Primeiro Contato', color: '#60a5fa' },
  { id: 'qualificacao', label: 'Qualificação', color: '#c084fc' },
  { id: 'proposta', label: 'Proposta Enviada', color: '#fb923c' },
  { id: 'negociacao', label: 'Negociação', color: '#fbbf24' },
  { id: 'fechado', label: 'Fechado', emoji: '✓', color: '#22c55e' },
  { id: 'perdido', label: 'Perdido', emoji: '✗', color: '#f87171' },
];

const tempColors: Record<string, string> = { hot: '#f87171', warm: '#fb923c', cold: '#60a5fa' };

const LeadCard: React.FC<{ lead: Lead; isDragging?: boolean }> = ({ lead, isDragging }) => (
  <div
    style={{
      background: isDragging ? 'rgba(26, 26, 46, 0.98)' : 'rgba(18, 18, 31, 0.9)',
      border: `1px solid ${isDragging ? 'rgba(34,197,94,0.4)' : 'rgba(30, 120, 42, 0.15)'}`,
      borderRadius: '12px',
      padding: '14px',
      cursor: isDragging ? 'grabbing' : 'pointer',
      boxShadow: isDragging ? '0 20px 40px rgba(0,0,0,0.4), 0 0 20px rgba(34,197,94,0.1)' : '0 2px 8px rgba(0,0,0,0.2)',
      transition: isDragging ? 'none' : 'border-color 0.2s, box-shadow 0.2s',
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '13px', fontWeight: 600, color: '#e2e8f0', marginBottom: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {lead.name}
        </div>
        <div style={{ fontSize: '11px', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {lead.company}
        </div>
      </div>
      <div
        title={temperatureLabel[lead.temperature]}
        style={{
          width: '8px', height: '8px', borderRadius: '50%',
          background: tempColors[lead.temperature],
          boxShadow: `0 0 6px ${tempColors[lead.temperature]}80`,
          flexShrink: 0, marginLeft: '8px', marginTop: '3px',
        }}
      />
    </div>

    <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
      {(lead.valueSetup ?? 0) > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '9px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Setup</span>
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#22c55e', fontFamily: "'JetBrains Mono', monospace" }}>
            R$ {(lead.valueSetup ?? 0).toLocaleString('pt-BR')}
          </span>
        </div>
      )}
      {(lead.valueSetup ?? 0) > 0 && (lead.valueMonthly ?? 0) > 0 && (
        <div style={{ width: '1px', background: 'rgba(255,255,255,0.08)', alignSelf: 'stretch' }} />
      )}
      {(lead.valueMonthly ?? 0) > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '9px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Mensal</span>
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#60a5fa', fontFamily: "'JetBrains Mono', monospace" }}>
            R$ {(lead.valueMonthly ?? 0).toLocaleString('pt-BR')}
          </span>
        </div>
      )}
      {(lead.valueSetup ?? 0) === 0 && (lead.valueMonthly ?? 0) === 0 && (
        <span style={{ fontSize: '12px', color: '#334155', fontStyle: 'italic' }}>Sem valor definido</span>
      )}
    </div>

    {lead.tags.length > 0 && (
      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '10px' }}>
        {lead.tags.slice(0, 2).map((tag) => (
          <span key={tag} className="tag" style={{ fontSize: '10px', padding: '1px 6px' }}>{tag}</span>
        ))}
        {lead.tags.length > 2 && (
          <span className="tag" style={{ fontSize: '10px', padding: '1px 6px' }}>+{lead.tags.length - 2}</span>
        )}
      </div>
    )}

    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div
        style={{
          width: '24px', height: '24px', borderRadius: '50%',
          background: 'linear-gradient(135deg, #1E782A, #22c55e)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '9px', fontWeight: 700, color: 'white', flexShrink: 0,
        }}
        title={lead.responsible}
      >
        {lead.responsible.split(' ').map((n) => n[0]).slice(0, 2).join('')}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: '#475569' }}>
        <Calendar size={10} />
        {new Date(lead.lastContact).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
      </div>
    </div>
  </div>
);

const SortableCard: React.FC<{
  lead: Lead;
  onCardClick: (lead: Lead) => void;
  wasDraggingRef: MutableRefObject<boolean>;
}> = ({ lead, onCardClick, wasDraggingRef }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: lead.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => {
        if (!wasDraggingRef.current) {
          onCardClick(lead);
        }
      }}
    >
      <LeadCard lead={lead} />
    </div>
  );
};

// ─── Lead Detail / Edit Modal ────────────────────────────────────────────────
const actionTypes: { value: Interaction['type']; label: string; icon: React.ReactNode; color: string }[] = [
  { value: 'call',      label: 'Ligação',   icon: <Phone size={14} />,          color: '#22c55e' },
  { value: 'whatsapp',  label: 'WhatsApp',  icon: <MessageCircle size={14} />,  color: '#25d366' },
  { value: 'email',     label: 'Email',     icon: <Mail size={14} />,           color: '#60a5fa' },
  { value: 'meeting',   label: 'Reunião',   icon: <Users size={14} />,          color: '#c084fc' },
  { value: 'note',      label: 'Anotação',  icon: <FileText size={14} />,       color: '#fb923c' },
];

const LeadDetailModal: React.FC<{ lead: Lead | null; onClose: () => void }> = ({ lead, onClose }) => {
  const { updateLead, deleteLead, addInteraction, deleteInteraction } = useLeadsStore();
  const profiles = useProfilesStore((s) => s.profiles);
  const [tab, setTab] = useState<'dados' | 'acoes'>('dados');
  const [form, setForm] = useState<{
    name: string; company: string; email: string; phone: string;
    stage: FunnelStage; temperature: Lead['temperature']; responsibleId: string;
    value: string; valueSetup: string; valueMonthly: string; tags: string; notes: string;
  }>({
    name: lead?.name ?? '',
    company: lead?.company ?? '',
    email: lead?.email ?? '',
    phone: lead?.phone ?? '',
    stage: lead?.stage ?? 'prospeccao',
    temperature: lead?.temperature ?? 'cold',
    responsibleId: lead?.responsibleId ?? 'u2',
    value: String(lead?.value ?? 0),
    valueSetup: String(lead?.valueSetup ?? 0),
    valueMonthly: String(lead?.valueMonthly ?? 0),
    tags: lead?.tags.join(', ') ?? '',
    notes: lead?.notes ?? '',
  });
  const [actionForm, setActionForm] = useState<{ type: Interaction['type']; description: string; date: string }>({
    type: 'call',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });

  if (!lead) return null;

  const handleSave = () => {
    const resp = profiles.find((u) => u.id === form.responsibleId);
    updateLead(lead.id, {
      name: form.name,
      company: form.company,
      email: form.email,
      phone: form.phone,
      stage: form.stage,
      temperature: form.temperature,
      responsibleId: form.responsibleId,
      responsible: resp?.name || lead.responsible,
      value: parseFloat(form.value.replace(',', '.')) || 0,
      valueSetup: parseFloat(form.valueSetup.replace(',', '.')) || 0,
      valueMonthly: parseFloat(form.valueMonthly.replace(',', '.')) || 0,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      notes: form.notes,
    });
    onClose();
  };

  const handleDelete = () => {
    deleteLead(lead.id);
    onClose();
  };

  const handleAddAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionForm.description.trim()) return;
    addInteraction(lead.id, {
      type: actionForm.type,
      description: actionForm.description.trim(),
      date: actionForm.date,
      userId: '',
    });
    updateLead(lead.id, { lastContact: actionForm.date });
    setActionForm({ type: 'call', description: '', date: new Date().toISOString().split('T')[0] });
  };

  const handleDeleteInteraction = (interactionId: string) => {
    deleteInteraction(lead.id, interactionId);
  };

  const colStage = columns.find((c) => c.id === form.stage);

  return (
    <Modal isOpen={!!lead} onClose={onClose} title="" size="lg">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', marginBottom: '20px' }}>
        <div style={{
          width: '44px', height: '44px', borderRadius: '12px', flexShrink: 0,
          background: 'linear-gradient(135deg, #1E782A, #22c55e)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '16px', fontWeight: 700, color: 'white',
        }}>
          {lead.name[0]}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#e2e8f0' }}>{lead.name}</div>
          <div style={{ fontSize: '13px', color: '#64748b' }}>{lead.company}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginBottom: '4px' }}>
            {((lead.valueSetup ?? 0) > 0 || (lead.valueMonthly ?? 0) > 0) ? (
              <>
                {(lead.valueSetup ?? 0) > 0 && (
                  <div>
                    <div style={{ fontSize: '10px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Setup</div>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: '#22c55e', fontFamily: "'JetBrains Mono', monospace" }}>
                      R$ {(lead.valueSetup ?? 0).toLocaleString('pt-BR')}
                    </div>
                  </div>
                )}
                {(lead.valueMonthly ?? 0) > 0 && (
                  <div>
                    <div style={{ fontSize: '10px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Mensal</div>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: '#60a5fa', fontFamily: "'JetBrains Mono', monospace" }}>
                      R$ {(lead.valueMonthly ?? 0).toLocaleString('pt-BR')}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div style={{ fontSize: '13px', color: '#475569', fontStyle: 'italic' }}>Sem valor definido</div>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: colStage?.color ?? '#64748b' }} />
            <span style={{ fontSize: '11px', color: colStage?.color ?? '#64748b', fontWeight: 600 }}>{colStage?.label}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '4px' }}>
        {[
          { key: 'dados', label: 'Dados do Lead' },
          { key: 'acoes', label: `Ações (${lead.interactions?.length ?? 0})` },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as 'dados' | 'acoes')}
            style={{
              flex: 1, padding: '8px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 600,
              fontFamily: "'Space Grotesk', sans-serif",
              background: tab === t.key ? 'rgba(34,197,94,0.15)' : 'transparent',
              color: tab === t.key ? '#22c55e' : '#64748b',
              transition: 'all 0.2s',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Dados */}
      {tab === 'dados' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <Input label="Nome completo" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Input label="Empresa" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input label="Telefone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Setup (R$)</label>
              <input
                type="number" min="0" step="0.01" value={form.valueSetup}
                onChange={(e) => setForm({ ...form, valueSetup: e.target.value })}
                className="input-dark"
                style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', height: '42px', width: '100%', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Mensalidade (R$)</label>
              <input
                type="number" min="0" step="0.01" value={form.valueMonthly}
                onChange={(e) => setForm({ ...form, valueMonthly: e.target.value })}
                className="input-dark"
                style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', height: '42px', width: '100%', boxSizing: 'border-box' }}
              />
            </div>
            <Input label="Tags (separadas por vírgula)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="tecnologia, b2b" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Etapa</label>
              <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value as FunnelStage })} className="input-dark" style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', height: '42px' }}>
                {columns.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Temperatura</label>
              <select value={form.temperature} onChange={(e) => setForm({ ...form, temperature: e.target.value as Lead['temperature'] })} className="input-dark" style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', height: '42px' }}>
                <option value="hot">🔴 Quente</option>
                <option value="warm">🟠 Morno</option>
                <option value="cold">🔵 Frio</option>
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Responsável</label>
              <select value={form.responsibleId} onChange={(e) => setForm({ ...form, responsibleId: e.target.value })} className="input-dark" style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', height: '42px' }}>
                {profiles.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Observações</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} placeholder="Anotações sobre o lead..." className="input-dark"
              style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', resize: 'vertical', width: '100%', boxSizing: 'border-box', fontFamily: "'Space Grotesk', sans-serif" }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
            <button onClick={handleDelete} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.08)', color: '#f87171', cursor: 'pointer', fontSize: '13px', fontFamily: "'Space Grotesk', sans-serif" }}>
              <Trash2 size={14} /> Excluir lead
            </button>
            <div style={{ display: 'flex', gap: '10px' }}>
              <Button variant="secondary" onClick={onClose}><X size={14} /> Cancelar</Button>
              <Button variant="primary" onClick={handleSave}><Save size={14} /> Salvar</Button>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Ações */}
      {tab === 'acoes' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Form para nova ação */}
          <form onSubmit={handleAddAction} style={{ background: 'rgba(34,197,94,0.04)', border: '1px solid rgba(34,197,94,0.15)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#22c55e', marginBottom: '2px' }}>Registrar nova ação</div>

            {/* Tipo buttons */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {actionTypes.map((at) => (
                <button
                  key={at.value}
                  type="button"
                  onClick={() => setActionForm({ ...actionForm, type: at.value })}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    padding: '7px 14px', borderRadius: '8px', border: `1px solid ${actionForm.type === at.value ? at.color : 'rgba(255,255,255,0.08)'}`,
                    background: actionForm.type === at.value ? `${at.color}20` : 'transparent',
                    color: actionForm.type === at.value ? at.color : '#64748b',
                    cursor: 'pointer', fontSize: '12px', fontWeight: 600,
                    fontFamily: "'Space Grotesk', sans-serif", transition: 'all 0.2s',
                  }}
                >
                  {at.icon} {at.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '10px', alignItems: 'flex-end' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>O que foi feito?</label>
                <input
                  value={actionForm.description}
                  onChange={(e) => setActionForm({ ...actionForm, description: e.target.value })}
                  placeholder="Descreva a ação realizada..."
                  required
                  className="input-dark"
                  style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '13px', width: '100%', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Data</label>
                <input
                  type="date"
                  value={actionForm.date}
                  onChange={(e) => setActionForm({ ...actionForm, date: e.target.value })}
                  className="input-dark"
                  style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '13px', height: '42px' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button variant="primary" type="submit">
                <Plus size={14} /> Registrar ação
              </Button>
            </div>
          </form>

          {/* Timeline */}
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#94a3b8', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={14} /> Histórico de ações
            </div>

            {(!lead.interactions || lead.interactions.length === 0) ? (
              <div style={{ textAlign: 'center', padding: '32px', color: '#475569', fontSize: '13px', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: '10px' }}>
                Nenhuma ação registrada ainda.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                {lead.interactions.map((interaction, i) => {
                  const at = actionTypes.find((a) => a.value === interaction.type)!;
                  return (
                    <div key={interaction.id} style={{ display: 'flex', gap: '12px', paddingBottom: i < lead.interactions.length - 1 ? '16px' : '0' }}>
                      {/* Icon + line */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                        <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: `${at.color}15`, border: `2px solid ${at.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: at.color, flexShrink: 0 }}>
                          {at.icon}
                        </div>
                        {i < lead.interactions.length - 1 && (
                          <div style={{ width: '1px', flex: 1, background: 'rgba(255,255,255,0.06)', marginTop: '4px' }} />
                        )}
                      </div>

                      {/* Content */}
                      <div style={{ flex: 1, paddingTop: '4px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                          <span style={{ fontSize: '12px', fontWeight: 600, color: at.color }}>{at.label}</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ fontSize: '11px', color: '#475569' }}>
                              {new Date(interaction.date + 'T12:00:00').toLocaleDateString('pt-BR')}
                            </span>
                            <button
                              onClick={() => handleDeleteInteraction(interaction.id)}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#334155', padding: '2px', display: 'flex', alignItems: 'center', borderRadius: '4px', transition: 'all 0.15s' }}
                              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = '#f87171'; }}
                              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = '#334155'; }}
                            >
                              <X size={12} />
                            </button>
                          </div>
                        </div>
                        <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0, lineHeight: '1.5' }}>
                          {interaction.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
};

// ─── Add Lead Modal (sem campo de valor) ────────────────────────────────────
const AddLeadModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { addLead } = useLeadsStore();
  const profiles = useProfilesStore((s) => s.profiles);
  const [form, setForm] = useState({
    name: '', company: '', email: '', phone: '',
    stage: 'prospeccao' as FunnelStage,
    responsibleId: 'u2',
    temperature: 'cold' as Lead['temperature'],
    tags: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resp = profiles.find((u) => u.id === form.responsibleId);
    addLead({
      name: form.name,
      company: form.company,
      email: form.email,
      phone: form.phone,
      stage: form.stage,
      responsible: resp?.name || '',
      responsibleId: form.responsibleId,
      temperature: form.temperature,
      value: 0,
      lastContact: new Date().toISOString().split('T')[0],
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      notes: '',
    });
    setForm({ name: '', company: '', email: '', phone: '', stage: 'prospeccao', responsibleId: 'u2', temperature: 'cold', tags: '' });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Novo Lead" size="md">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <Input label="Nome completo" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Empresa" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} required />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Telefone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Etapa</label>
            <select
              value={form.stage}
              onChange={(e) => setForm({ ...form, stage: e.target.value as FunnelStage })}
              className="input-dark"
              style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', height: '42px' }}
            >
              {columns.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Temperatura</label>
            <select
              value={form.temperature}
              onChange={(e) => setForm({ ...form, temperature: e.target.value as Lead['temperature'] })}
              className="input-dark"
              style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', height: '42px' }}
            >
              <option value="hot">🔴 Quente</option>
              <option value="warm">🟠 Morno</option>
              <option value="cold">🔵 Frio</option>
            </select>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Responsável</label>
            <select
              value={form.responsibleId}
              onChange={(e) => setForm({ ...form, responsibleId: e.target.value })}
              className="input-dark"
              style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', height: '42px' }}
            >
              {profiles.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>
          <Input label="Tags (separadas por vírgula)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="tecnologia, b2b" />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
          <Button variant="secondary" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">Criar Lead</Button>
        </div>
      </form>
    </Modal>
  );
};

// ─── Main Page ───────────────────────────────────────────────────────────────
export const FunnelPage: React.FC = () => {
  const { leads, moveLead } = useLeadsStore();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const wasDraggingRef = useRef(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const getLeadsForColumn = (stage: FunnelStage) => leads.filter((l) => l.stage === stage);
  const getColumnTotal = (stage: FunnelStage) => getLeadsForColumn(stage).reduce((sum, l) => sum + l.value, 0);
  const activeLead = leads.find((l) => l.id === activeId);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
    wasDraggingRef.current = true;
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setTimeout(() => { wasDraggingRef.current = false; }, 0);
    if (!over) return;
    const overId = over.id as string;
    const isColumn = columns.some((c) => c.id === overId);
    const targetStage = isColumn
      ? (overId as FunnelStage)
      : (leads.find((l) => l.id === overId)?.stage ?? null);
    if (targetStage && active.id !== over.id) {
      moveLead(active.id as string, targetStage);
    }
  };

  const handleDragOver = (_event: DragOverEvent) => {};

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#e2e8f0', margin: 0 }}>Funil de Vendas</h2>
          <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0' }}>
            {leads.length} leads · Clique para editar · Arraste para mover entre etapas
          </p>
        </div>
        <Button variant="primary" onClick={() => setAddModalOpen(true)}>
          <Plus size={16} />
          Novo Lead
        </Button>
      </div>

      {/* Kanban board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
      >
        <div className="kanban-board">
          {columns.map((col) => {
            const colLeads = getLeadsForColumn(col.id);
            const total = getColumnTotal(col.id);

            return (
              <div key={col.id} className="kanban-column">
                {/* Column header */}
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: '12px 12px 0 0',
                    background: 'rgba(13, 13, 26, 0.8)',
                    border: `1px solid rgba(30,120,42,0.12)`,
                    borderBottom: 'none',
                    borderTop: `3px solid ${col.color}`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: col.color }}>
                      {col.emoji ? `${col.label} ${col.emoji}` : col.label}
                    </span>
                    <span
                      style={{
                        background: `${col.color}20`, color: col.color, borderRadius: '50%',
                        width: '22px', height: '22px', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', fontSize: '11px', fontWeight: 700,
                      }}
                    >
                      {colLeads.length}
                    </span>
                  </div>
                  <div style={{ fontSize: '11px', color: '#475569', fontFamily: "'JetBrains Mono', monospace" }}>
                    R$ {total.toLocaleString('pt-BR')}
                  </div>
                </div>

                {/* Drop zone */}
                <SortableContext items={colLeads.map((l) => l.id)} strategy={verticalListSortingStrategy}>
                  <div
                    style={{
                      minHeight: '400px',
                      background: 'rgba(13, 13, 26, 0.5)',
                      border: '1px solid rgba(30,120,42,0.12)',
                      borderTop: 'none',
                      borderRadius: '0 0 12px 12px',
                      padding: '8px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    {colLeads.map((lead) => (
                      <SortableCard key={lead.id} lead={lead} onCardClick={setSelectedLead} wasDraggingRef={wasDraggingRef} />
                    ))}

                    {colLeads.length === 0 && (
                      <div
                        style={{
                          flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: '#334155', fontSize: '12px', padding: '40px 16px', textAlign: 'center',
                          border: '2px dashed rgba(30,120,42,0.08)', borderRadius: '8px', margin: '4px',
                        }}
                      >
                        Arraste leads aqui
                      </div>
                    )}
                  </div>
                </SortableContext>
              </div>
            );
          })}
        </div>

        <DragOverlay>
          {activeLead ? (
            <div style={{ transform: 'rotate(3deg)', opacity: 0.9 }}>
              <LeadCard lead={activeLead} isDragging />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <AddLeadModal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} />
      <LeadDetailModal lead={selectedLead} onClose={() => setSelectedLead(null)} />
    </div>
  );
};

export default FunnelPage;
