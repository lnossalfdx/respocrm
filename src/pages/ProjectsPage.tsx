import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Eye, EyeOff, Check, Plus, ExternalLink, FileText, Lock,
  Package, ClipboardList, Briefcase, Trash2, Edit3, Save,
  X, Upload, Link2, User, Calendar, AlertCircle, Copy,
  CheckCheck, MoreVertical, ChevronRight, Building2,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import type { Project, Access } from '../types';
import { useProjectsStore } from '../store/projectsStore';
import { useProfilesStore } from '../store/profilesStore';

/* ─── helpers ──────────────────────────────────────────────── */

const statusLabel: Record<string, string> = {
  'em-andamento': 'Em Andamento',
  concluido: 'Concluído',
  pausado: 'Pausado',
};

const statusColors: Record<string, string> = {
  'em-andamento': '#22c55e',
  concluido: '#60a5fa',
  pausado: '#fbbf24',
};

const tabs = [
  { id: 'briefing', label: 'Briefing', icon: <Briefcase size={14} /> },
  { id: 'acessos', label: 'Acessos', icon: <Lock size={14} /> },
  { id: 'materiais', label: 'Materiais', icon: <Package size={14} /> },
  { id: 'contrato', label: 'Contrato', icon: <FileText size={14} /> },
  { id: 'andamento', label: 'Andamento', icon: <ClipboardList size={14} /> },
];

const briefingQuestions: { key: string; label: string; multiline?: boolean }[] = [
  { key: 'objetivo', label: 'Objetivo do Projeto' },
  { key: 'publicoAlvo', label: 'Público-Alvo' },
  { key: 'diferenciais', label: 'Diferenciais da Empresa', multiline: true },
  { key: 'tonVoz', label: 'Tom de Voz / Identidade' },
  { key: 'concorrentes', label: 'Principais Concorrentes' },
  { key: 'expectativas', label: 'Expectativas com o Projeto', multiline: true },
  { key: 'prazo', label: 'Prazo Esperado' },
  { key: 'orcamento', label: 'Orçamento Previsto' },
  { key: 'observacoes', label: 'Observações Adicionais', multiline: true },
];

/* ─── styled helpers ────────────────────────────────────────── */

const labelStyle: React.CSSProperties = {
  fontSize: '11px',
  color: '#64748b',
  textTransform: 'uppercase',
  letterSpacing: '0.07em',
  fontWeight: 600,
  marginBottom: '6px',
};

const fieldStyle: React.CSSProperties = {
  padding: '10px 12px',
  borderRadius: '10px',
  background: '#0D0D1A',
  border: '1px solid rgba(30,120,42,0.2)',
  color: '#e2e8f0',
  fontSize: '13px',
  fontFamily: "'Space Grotesk', sans-serif",
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
  transition: 'border-color 0.2s',
};

const iconBtn = (color = '#64748b'): React.CSSProperties => ({
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  color,
  padding: '4px',
  borderRadius: '6px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'background 0.15s, color 0.15s',
});

/* ─── sub-components ────────────────────────────────────────── */

// Briefing Tab
const BriefingTab: React.FC<{ project: Project }> = ({ project }) => {
  const { updateBriefing } = useProjectsStore();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>(project.briefing);

  const save = () => {
    updateBriefing(project.id, draft);
    setEditing(false);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <span style={{ fontSize: '13px', color: '#64748b' }}>
          {Object.values(draft).filter(Boolean).length}/{briefingQuestions.length} campos preenchidos
        </span>
        {editing ? (
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button variant="secondary" size="sm" onClick={() => { setDraft(project.briefing); setEditing(false); }}>
              <X size={13} /> Cancelar
            </Button>
            <Button variant="primary" size="sm" onClick={save}>
              <Save size={13} /> Salvar
            </Button>
          </div>
        ) : (
          <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
            <Edit3 size={13} /> Editar Briefing
          </Button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {briefingQuestions.map((q) => (
          <div key={q.key}>
            <div style={labelStyle}>{q.label}</div>
            {editing ? (
              q.multiline ? (
                <textarea
                  value={draft[q.key] || ''}
                  onChange={(e) => setDraft({ ...draft, [q.key]: e.target.value })}
                  rows={3}
                  style={{ ...fieldStyle, resize: 'vertical' }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = 'rgba(34,197,94,0.5)')}
                  onBlur={(e) => (e.currentTarget.style.borderColor = 'rgba(30,120,42,0.2)')}
                  placeholder={`Descreva ${q.label.toLowerCase()}...`}
                />
              ) : (
                <input
                  type="text"
                  value={draft[q.key] || ''}
                  onChange={(e) => setDraft({ ...draft, [q.key]: e.target.value })}
                  style={fieldStyle}
                  onFocus={(e) => (e.currentTarget.style.borderColor = 'rgba(34,197,94,0.5)')}
                  onBlur={(e) => (e.currentTarget.style.borderColor = 'rgba(30,120,42,0.2)')}
                  placeholder={`Informar ${q.label.toLowerCase()}...`}
                />
              )
            ) : (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: '10px',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(30,120,42,0.08)',
                  fontSize: '13px',
                  color: draft[q.key] ? '#cbd5e1' : '#334155',
                  lineHeight: '1.6',
                  minHeight: '38px',
                  fontStyle: draft[q.key] ? 'normal' : 'italic',
                }}
              >
                {draft[q.key] || 'Não informado'}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// Acessos Tab
const AcessosTab: React.FC<{ project: Project }> = ({ project }) => {
  const { addAccess, updateAccess, deleteAccess } = useProjectsStore();
  const [shownPasswords, setShownPasswords] = useState<Record<string, boolean>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<Access>>({});
  const [addingNew, setAddingNew] = useState(false);
  const [newAccess, setNewAccess] = useState({ label: '', url: '', username: '', password: '' });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const saveEdit = (accessId: string) => {
    updateAccess(project.id, accessId, editDraft);
    setEditingId(null);
    setEditDraft({});
  };

  const handleAdd = () => {
    if (!newAccess.label) return;
    addAccess(project.id, { ...newAccess });
    setNewAccess({ label: '', url: '', username: '', password: '' });
    setAddingNew(false);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <span style={{ fontSize: '13px', color: '#64748b' }}>{project.accesses.length} credencial(is) salva(s)</span>
        <Button variant="primary" size="sm" onClick={() => setAddingNew(true)}>
          <Plus size={13} /> Adicionar Acesso
        </Button>
      </div>

      {/* Add new access form */}
      <AnimatePresence>
        {addingNew && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{
              overflow: 'hidden',
              marginBottom: '16px',
              padding: '16px',
              borderRadius: '12px',
              background: 'rgba(34,197,94,0.04)',
              border: '1px solid rgba(34,197,94,0.2)',
            }}
          >
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#22c55e', marginBottom: '12px' }}>
              Novo Acesso
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
              <Input label="Plataforma / Sistema" value={newAccess.label} onChange={(e) => setNewAccess({ ...newAccess, label: e.target.value })} placeholder="Ex: WordPress, Google Ads..." />
              <Input label="URL" value={newAccess.url} onChange={(e) => setNewAccess({ ...newAccess, url: e.target.value })} placeholder="https://" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
              <Input label="Usuário / E-mail" value={newAccess.username} onChange={(e) => setNewAccess({ ...newAccess, username: e.target.value })} />
              <Input label="Senha" type="password" value={newAccess.password} onChange={(e) => setNewAccess({ ...newAccess, password: e.target.value })} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <Button variant="secondary" size="sm" onClick={() => setAddingNew(false)}>Cancelar</Button>
              <Button variant="primary" size="sm" onClick={handleAdd}>Salvar Acesso</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {project.accesses.length === 0 && !addingNew && (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#334155' }}>
          <Lock size={36} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.3 }} />
          <p style={{ fontSize: '13px', margin: 0 }}>Nenhum acesso cadastrado ainda</p>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {project.accesses.map((access) => (
          <motion.div
            key={access.id}
            layout
            style={{
              borderRadius: '12px',
              background: 'rgba(13,13,26,0.6)',
              border: editingId === access.id ? '1px solid rgba(34,197,94,0.35)' : '1px solid rgba(30,120,42,0.12)',
              overflow: 'hidden',
              transition: 'border-color 0.2s',
            }}
          >
            {editingId === access.id ? (
              <div style={{ padding: '14px 16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                  <Input label="Plataforma" value={editDraft.label ?? access.label} onChange={(e) => setEditDraft({ ...editDraft, label: e.target.value })} />
                  <Input label="URL" value={editDraft.url ?? access.url} onChange={(e) => setEditDraft({ ...editDraft, url: e.target.value })} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                  <Input label="Usuário" value={editDraft.username ?? access.username} onChange={(e) => setEditDraft({ ...editDraft, username: e.target.value })} />
                  <Input label="Senha" value={editDraft.password ?? access.password} onChange={(e) => setEditDraft({ ...editDraft, password: e.target.value })} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <Button variant="secondary" size="sm" onClick={() => { setEditingId(null); setEditDraft({}); }}>Cancelar</Button>
                  <Button variant="primary" size="sm" onClick={() => saveEdit(access.id)}>
                    <Save size={13} /> Salvar
                  </Button>
                </div>
              </div>
            ) : (
              <div style={{ padding: '12px 16px', display: 'grid', gridTemplateColumns: '160px 1fr 1fr 1fr auto', gap: '12px', alignItems: 'center' }}>
                {/* Platform */}
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#e2e8f0' }}>{access.label}</div>
                  {access.url && (
                    <a href={access.url} target="_blank" rel="noopener noreferrer"
                      style={{ fontSize: '11px', color: '#60a5fa', display: 'flex', alignItems: 'center', gap: '3px', textDecoration: 'none', marginTop: '3px' }}>
                      <Link2 size={10} />
                      {access.url.replace(/^https?:\/\//, '').split('/')[0]}
                    </a>
                  )}
                </div>

                {/* Username */}
                <div>
                  <div style={labelStyle}>Usuário</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '12px', color: '#94a3b8', fontFamily: "'JetBrains Mono', monospace" }}>
                      {access.username || '—'}
                    </span>
                    {access.username && (
                      <button onClick={() => copyToClipboard(access.username, `u-${access.id}`)} style={iconBtn('#475569')}
                        title="Copiar usuário">
                        {copiedId === `u-${access.id}` ? <CheckCheck size={12} color="#22c55e" /> : <Copy size={12} />}
                      </button>
                    )}
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div style={labelStyle}>Senha</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '12px', color: '#94a3b8', fontFamily: "'JetBrains Mono', monospace" }}>
                      {shownPasswords[access.id] ? access.password : '••••••••'}
                    </span>
                    <button onClick={() => setShownPasswords((p) => ({ ...p, [access.id]: !p[access.id] }))}
                      style={iconBtn('#475569')} title={shownPasswords[access.id] ? 'Ocultar' : 'Mostrar'}>
                      {shownPasswords[access.id] ? <EyeOff size={12} /> : <Eye size={12} />}
                    </button>
                    {access.password && (
                      <button onClick={() => copyToClipboard(access.password, `p-${access.id}`)} style={iconBtn('#475569')}
                        title="Copiar senha">
                        {copiedId === `p-${access.id}` ? <CheckCheck size={12} color="#22c55e" /> : <Copy size={12} />}
                      </button>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                  <button
                    onClick={() => { setEditingId(access.id); setEditDraft({}); }}
                    style={{ ...iconBtn('#64748b'), padding: '6px', borderRadius: '8px', background: 'rgba(255,255,255,0.04)' }}
                    title="Editar"
                  >
                    <Edit3 size={13} />
                  </button>
                  <button
                    onClick={() => deleteAccess(project.id, access.id)}
                    style={{ ...iconBtn('#f87171'), padding: '6px', borderRadius: '8px', background: 'rgba(248,113,113,0.06)' }}
                    title="Excluir"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// Materiais Tab
const MateriaisTab: React.FC<{ project: Project }> = ({ project }) => {
  const { addMaterial, deleteMaterial } = useProjectsStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const fileTypeIcon: Record<string, string> = {
    PDF: '📄', PNG: '🖼', JPG: '🖼', JPEG: '🖼', DOC: '📝', DOCX: '📝',
    XLS: '📊', XLSX: '📊', ZIP: '📦', MP4: '🎬', default: '📎',
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      const ext = file.name.split('.').pop()?.toUpperCase() || 'FILE';
      addMaterial(project.id, {
        name: file.name,
        type: ext,
        size: file.size > 1024 * 1024
          ? `${(file.size / 1024 / 1024).toFixed(1)} MB`
          : `${(file.size / 1024).toFixed(0)} KB`,
        uploadedAt: new Date().toISOString().split('T')[0],
      });
    });
  };

  return (
    <div>
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => fileInputRef.current?.click()}
        style={{
          border: `2px dashed ${dragging ? 'rgba(34,197,94,0.6)' : 'rgba(30,120,42,0.2)'}`,
          borderRadius: '14px',
          padding: '28px',
          textAlign: 'center',
          cursor: 'pointer',
          background: dragging ? 'rgba(34,197,94,0.04)' : 'transparent',
          transition: 'all 0.2s',
          marginBottom: '20px',
        }}
      >
        <Upload size={28} color={dragging ? '#22c55e' : '#334155'} style={{ margin: '0 auto 10px', display: 'block' }} />
        <p style={{ margin: 0, fontSize: '13px', color: dragging ? '#22c55e' : '#64748b' }}>
          Arraste arquivos aqui ou <span style={{ color: '#22c55e', fontWeight: 600 }}>clique para selecionar</span>
        </p>
        <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#334155' }}>
          PDF, imagens, documentos, planilhas, vídeos...
        </p>
        <input ref={fileInputRef} type="file" multiple style={{ display: 'none' }} onChange={(e) => handleFiles(e.target.files)} />
      </div>

      {project.materials.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '20px', color: '#334155', fontSize: '13px' }}>
          Nenhum material enviado ainda
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {project.materials.map((material) => (
            <motion.div
              key={material.id}
              layout
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '12px 14px',
                borderRadius: '12px',
                background: 'rgba(13,13,26,0.6)',
                border: '1px solid rgba(30,120,42,0.1)',
              }}
            >
              <div style={{
                width: '40px', height: '40px', borderRadius: '10px',
                background: 'rgba(96,165,250,0.1)', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '20px', flexShrink: 0,
              }}>
                {fileTypeIcon[material.type] || fileTypeIcon.default}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '13px', fontWeight: 500, color: '#e2e8f0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {material.name}
                </div>
                <div style={{ fontSize: '11px', color: '#475569', marginTop: '3px', display: 'flex', gap: '8px' }}>
                  <span style={{ background: 'rgba(96,165,250,0.12)', color: '#60a5fa', borderRadius: '4px', padding: '1px 6px', fontSize: '10px', fontWeight: 600 }}>
                    {material.type}
                  </span>
                  <span>{material.size}</span>
                  <span>{new Date(material.uploadedAt).toLocaleDateString('pt-BR')}</span>
                </div>
              </div>
              <button
                onClick={() => deleteMaterial(project.id, material.id)}
                style={{ ...iconBtn('#f87171'), padding: '6px', borderRadius: '8px', background: 'rgba(248,113,113,0.06)' }}
                title="Remover"
              >
                <Trash2 size={13} />
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

// Contrato Tab
const ContratoTab: React.FC<{ project: Project }> = ({ project }) => {
  const { updateProject } = useProjectsStore();
  const [contractUrl, setContractUrl] = useState(project.contractUrl || '');
  const [editingUrl, setEditingUrl] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <div style={{
        padding: '20px',
        borderRadius: '14px',
        background: 'rgba(13,13,26,0.6)',
        border: '1px solid rgba(30,120,42,0.1)',
        marginBottom: '16px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <div style={{
            width: '48px', height: '48px', borderRadius: '12px',
            background: project.contractUrl ? 'rgba(34,197,94,0.1)' : 'rgba(255,255,255,0.04)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <FileText size={22} color={project.contractUrl ? '#22c55e' : '#475569'} />
          </div>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#e2e8f0' }}>Contrato Assinado</div>
            <div style={{ fontSize: '12px', color: project.contractUrl ? '#22c55e' : '#475569', marginTop: '2px' }}>
              {project.contractUrl ? '✓ Contrato cadastrado' : 'Nenhum contrato vinculado'}
            </div>
          </div>
        </div>

        {editingUrl ? (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <Input
                label="URL do Contrato (Google Drive, Dropbox, etc.)"
                value={contractUrl}
                onChange={(e) => setContractUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
              />
            </div>
            <div style={{ display: 'flex', gap: '6px', marginBottom: '1px' }}>
              <Button variant="secondary" size="sm" onClick={() => { setEditingUrl(false); setContractUrl(project.contractUrl || ''); }}>
                <X size={13} />
              </Button>
              <Button variant="primary" size="sm" onClick={() => { updateProject(project.id, { contractUrl }); setEditingUrl(false); }}>
                <Save size={13} /> Salvar
              </Button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {project.contractUrl && (
              <a href={project.contractUrl} target="_blank" rel="noopener noreferrer"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px',
                  borderRadius: '10px', background: 'linear-gradient(135deg, #1E782A, #22c55e)',
                  color: 'white', textDecoration: 'none', fontSize: '13px', fontWeight: 600,
                }}>
                <ExternalLink size={14} /> Abrir Contrato
              </a>
            )}
            <Button variant="secondary" size="sm" onClick={() => setEditingUrl(true)}>
              <Link2 size={13} /> {project.contractUrl ? 'Alterar URL' : 'Vincular URL'}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
              <Upload size={13} /> Upload de Arquivo
            </Button>
            <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  // In real app: upload and get URL. Here we simulate.
                  updateProject(project.id, { contractUrl: `simulado://${file.name}` });
                }
              }}
            />
          </div>
        )}
      </div>

      {/* Signature info */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        {[
          { label: 'Data de Início', value: new Date(project.startDate).toLocaleDateString('pt-BR'), icon: <Calendar size={14} /> },
          { label: 'Responsável', value: project.responsible, icon: <User size={14} /> },
        ].map((item) => (
          <div key={item.label} style={{
            padding: '14px 16px', borderRadius: '12px',
            background: 'rgba(13,13,26,0.6)', border: '1px solid rgba(30,120,42,0.08)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748b', marginBottom: '6px', fontSize: '12px' }}>
              {item.icon} {item.label}
            </div>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#e2e8f0' }}>{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Andamento Tab
const AndamentoTab: React.FC<{ project: Project }> = ({ project }) => {
  const { toggleChecklistItem, addChecklistItem, deleteChecklistItem } = useProjectsStore();
  const [newItemLabel, setNewItemLabel] = useState('');

  const doneCount = project.checklistItems.filter((c) => c.done).length;
  const progress = project.checklistItems.length > 0 ? (doneCount / project.checklistItems.length) * 100 : 0;

  const handleAddItem = () => {
    if (!newItemLabel.trim()) return;
    addChecklistItem(project.id, {
      label: newItemLabel.trim(),
      done: false,
    });
    setNewItemLabel('');
  };

  return (
    <div>
      {/* Progress summary */}
      <div style={{
        padding: '16px 20px',
        borderRadius: '14px',
        background: 'rgba(13,13,26,0.8)',
        border: '1px solid rgba(30,120,42,0.12)',
        marginBottom: '20px',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#e2e8f0' }}>Progresso Geral</span>
          <span style={{ fontSize: '22px', fontWeight: 800, color: '#22c55e', fontFamily: "'JetBrains Mono', monospace" }}>
            {Math.round(progress)}%
          </span>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '99px', height: '8px', overflow: 'hidden', marginBottom: '10px' }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            style={{
              height: '8px',
              background: 'linear-gradient(90deg, #1E782A, #22c55e)',
              borderRadius: '99px',
              boxShadow: '0 0 10px rgba(34,197,94,0.4)',
            }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748b' }}>
          <span>{doneCount} concluídas</span>
          <span>{project.checklistItems.length - doneCount} pendentes</span>
        </div>
      </div>

      {/* Add new item */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <input
          type="text"
          value={newItemLabel}
          onChange={(e) => setNewItemLabel(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
          placeholder="Nova etapa / tarefa..."
          style={{ ...fieldStyle, flex: 1 }}
          onFocus={(e) => (e.currentTarget.style.borderColor = 'rgba(34,197,94,0.5)')}
          onBlur={(e) => (e.currentTarget.style.borderColor = 'rgba(30,120,42,0.2)')}
        />
        <button
          onClick={handleAddItem}
          style={{
            padding: '10px 14px', borderRadius: '10px',
            background: 'linear-gradient(135deg, #1E782A, #22c55e)',
            border: 'none', color: 'white', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '4px',
            fontSize: '13px', fontWeight: 600, fontFamily: "'Space Grotesk', sans-serif",
            whiteSpace: 'nowrap',
          }}
        >
          <Plus size={14} /> Adicionar
        </button>
      </div>

      {/* Checklist */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <AnimatePresence>
          {project.checklistItems.map((item, idx) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ delay: idx * 0.03 }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 14px',
                borderRadius: '10px',
                border: `1px solid ${item.done ? 'rgba(34,197,94,0.15)' : 'rgba(30,120,42,0.08)'}`,
                background: item.done ? 'rgba(34,197,94,0.04)' : 'rgba(13,13,26,0.4)',
                transition: 'all 0.2s',
              }}
            >
              <motion.button
                onClick={() => toggleChecklistItem(project.id, item.id)}
                animate={item.done ? { scale: [1, 1.15, 1] } : {}}
                transition={{ duration: 0.2 }}
                style={{
                  width: '20px', height: '20px', borderRadius: '6px', flexShrink: 0,
                  border: `2px solid ${item.done ? '#22c55e' : 'rgba(30,120,42,0.3)'}`,
                  background: item.done ? '#22c55e' : 'transparent',
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s',
                }}
              >
                {item.done && <Check size={11} color="white" strokeWidth={3} />}
              </motion.button>

              <span style={{
                flex: 1, fontSize: '13px',
                color: item.done ? '#475569' : '#cbd5e1',
                textDecoration: item.done ? 'line-through' : 'none',
                transition: 'all 0.2s',
              }}>
                {item.label}
              </span>

              <button
                onClick={() => deleteChecklistItem(project.id, item.id)}
                style={iconBtn('#334155')}
                title="Remover etapa"
              >
                <X size={13} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        {project.checklistItems.length === 0 && (
          <div style={{ textAlign: 'center', padding: '30px', color: '#334155', fontSize: '13px' }}>
            Nenhuma etapa cadastrada ainda
          </div>
        )}
      </div>
    </div>
  );
};

/* ─── Project Modal ─────────────────────────────────────────── */

const ProjectModal: React.FC<{ project: Project; onClose: () => void }> = ({ project: initialProject, onClose }) => {
  const { projects, updateProject } = useProjectsStore();
  const profiles = useProfilesStore((s) => s.profiles);
  const project = projects.find((p) => p.id === initialProject.id) || initialProject;
  const [activeTab, setActiveTab] = useState('briefing');
  const [editingHeader, setEditingHeader] = useState(false);
  const [headerDraft, setHeaderDraft] = useState({
    clientName: project.clientName,
    status: project.status,
    responsibleId: project.responsibleId,
    startDate: project.startDate,
  });

  const saveHeader = () => {
    const resp = profiles.find((u) => u.id === headerDraft.responsibleId);
    updateProject(project.id, {
      clientName: headerDraft.clientName,
      status: headerDraft.status as Project['status'],
      responsibleId: headerDraft.responsibleId,
      responsible: resp?.name || project.responsible,
      startDate: headerDraft.startDate,
    });
    setEditingHeader(false);
  };

  const doneCount = project.checklistItems.filter((c) => c.done).length;
  const progress = project.checklistItems.length > 0 ? (doneCount / project.checklistItems.length) * 100 : 0;

  return (
    <Modal isOpen={true} onClose={onClose} title="" size="xl">
      {/* Project header */}
      <div style={{
        padding: '20px 24px',
        margin: '-24px -24px 0',
        background: 'linear-gradient(135deg, rgba(30,120,42,0.08), rgba(38,15,63,0.12))',
        borderBottom: '1px solid rgba(30,120,42,0.15)',
        marginBottom: '24px',
      }}>
        {editingHeader ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <Input label="Nome do Cliente / Projeto" value={headerDraft.clientName}
                onChange={(e) => setHeaderDraft({ ...headerDraft, clientName: e.target.value })} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={labelStyle}>Status</label>
                <select value={headerDraft.status}
                  onChange={(e) => setHeaderDraft({ ...headerDraft, status: e.target.value as Project['status'] })}
                  style={{ ...fieldStyle, height: '42px' }}>
                  <option value="em-andamento">Em Andamento</option>
                  <option value="concluido">Concluído</option>
                  <option value="pausado">Pausado</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={labelStyle}>Responsável</label>
                <select value={headerDraft.responsibleId}
                  onChange={(e) => setHeaderDraft({ ...headerDraft, responsibleId: e.target.value })}
                  style={{ ...fieldStyle, height: '42px' }}>
                  {profiles.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
              <Input label="Data de Início" type="date" value={headerDraft.startDate}
                onChange={(e) => setHeaderDraft({ ...headerDraft, startDate: e.target.value })} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <Button variant="secondary" size="sm" onClick={() => setEditingHeader(false)}><X size={13} /> Cancelar</Button>
              <Button variant="primary" size="sm" onClick={saveHeader}><Save size={13} /> Salvar Informações</Button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <div style={{
                  width: '40px', height: '40px', borderRadius: '10px',
                  background: 'linear-gradient(135deg, #1E782A, #22c55e)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '16px', fontWeight: 800, color: 'white',
                }}>
                  {project.clientName.charAt(0)}
                </div>
                <div>
                  <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#e2e8f0', margin: 0 }}>{project.clientName}</h2>
                  <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                    Iniciado em {new Date(project.startDate).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <Badge variant={project.status} dot size="sm">{statusLabel[project.status]}</Badge>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#64748b' }}>
                  <User size={12} />
                  {project.responsible}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#64748b' }}>
                  <ClipboardList size={12} />
                  {doneCount}/{project.checklistItems.length} etapas
                </div>
              </div>
            </div>

            {/* Progress ring + edit */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '28px', fontWeight: 800, color: '#22c55e', fontFamily: "'JetBrains Mono', monospace", lineHeight: 1 }}>
                  {Math.round(progress)}%
                </div>
                <div style={{ fontSize: '11px', color: '#475569', marginTop: '3px' }}>progresso</div>
                <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '99px', height: '4px', width: '80px', marginTop: '6px', overflow: 'hidden' }}>
                  <div style={{ width: `${progress}%`, height: '4px', background: 'linear-gradient(90deg, #1E782A, #22c55e)', borderRadius: '99px' }} />
                </div>
              </div>
              <Button variant="secondary" size="sm" onClick={() => setEditingHeader(true)}>
                <Edit3 size={13} /> Editar
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '2px', marginBottom: '24px', borderBottom: '1px solid rgba(30,120,42,0.12)', paddingBottom: '0' }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '10px 14px', border: 'none', background: 'transparent',
              cursor: 'pointer', fontSize: '13px',
              fontWeight: activeTab === tab.id ? 600 : 400,
              color: activeTab === tab.id ? '#22c55e' : '#64748b',
              borderBottom: activeTab === tab.id ? '2px solid #22c55e' : '2px solid transparent',
              marginBottom: '-1px', transition: 'all 0.2s',
              fontFamily: "'Space Grotesk', sans-serif",
            }}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
          style={{ minHeight: '320px' }}
        >
          {activeTab === 'briefing' && <BriefingTab project={project} />}
          {activeTab === 'acessos' && <AcessosTab project={project} />}
          {activeTab === 'materiais' && <MateriaisTab project={project} />}
          {activeTab === 'contrato' && <ContratoTab project={project} />}
          {activeTab === 'andamento' && <AndamentoTab project={project} />}
        </motion.div>
      </AnimatePresence>
    </Modal>
  );
};

/* ─── New Project Modal ─────────────────────────────────────── */

const NewProjectModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { addProject } = useProjectsStore();
  const profiles = useProfilesStore((s) => s.profiles);
  const [form, setForm] = useState({
    clientName: '',
    responsibleId: 'u4',
    startDate: new Date().toISOString().split('T')[0],
    status: 'em-andamento' as Project['status'],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const resp = profiles.find((u) => u.id === form.responsibleId);
    await addProject({
      clientName: form.clientName,
      leadId: '',
      startDate: form.startDate,
      status: form.status,
      responsibleId: form.responsibleId,
      responsible: resp?.name || '',
      progress: 0,
      contractUrl: '',
    });
    onClose();
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Novo Projeto" size="md">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <Input label="Nome do Cliente / Projeto" value={form.clientName}
          onChange={(e) => setForm({ ...form, clientName: e.target.value })} required
          placeholder="Ex: Magazine Luiza, TechCorp Brasil..." />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Responsável</label>
            <select value={form.responsibleId}
              onChange={(e) => setForm({ ...form, responsibleId: e.target.value })}
              className="input-dark"
              style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', height: '42px' }}>
              {profiles.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <Input label="Data de Início" type="date" value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Status Inicial</label>
          <select value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as Project['status'] })}
            className="input-dark"
            style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', height: '42px' }}>
            <option value="em-andamento">Em Andamento</option>
            <option value="pausado">Pausado</option>
            <option value="concluido">Concluído</option>
          </select>
        </div>
        <div style={{
          padding: '12px 14px', borderRadius: '10px',
          background: 'rgba(34,197,94,0.04)', border: '1px solid rgba(34,197,94,0.15)',
          fontSize: '12px', color: '#64748b', display: 'flex', gap: '8px', alignItems: 'flex-start',
        }}>
          <AlertCircle size={14} color="#22c55e" style={{ flexShrink: 0, marginTop: '1px' }} />
          O projeto será criado com 5 etapas padrão no checklist de andamento. Você pode personalizar depois.
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
          <Button variant="secondary" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit"><Plus size={14} /> Criar Projeto</Button>
        </div>
      </form>
    </Modal>
  );
};

/* ─── Main Page ─────────────────────────────────────────────── */

export const ProjectsPage: React.FC = () => {
  const { projects, deleteProject } = useProjectsStore();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('todos');
  const [search, setSearch] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const filtered = projects.filter((p) => {
    const matchStatus = filterStatus === 'todos' || p.status === filterStatus;
    const matchSearch = p.clientName.toLowerCase().includes(search.toLowerCase()) ||
      p.responsible.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const stats = {
    total: projects.length,
    emAndamento: projects.filter((p) => p.status === 'em-andamento').length,
    concluido: projects.filter((p) => p.status === 'concluido').length,
    pausado: projects.filter((p) => p.status === 'pausado').length,
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#e2e8f0', margin: 0 }}>Projetos</h2>
          <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0' }}>
            Gestão completa de projetos e implantações
          </p>
        </div>
        <Button variant="primary" onClick={() => setNewModalOpen(true)}>
          <Plus size={16} /> Novo Projeto
        </Button>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '24px' }}>
        {[
          { label: 'Total', value: stats.total, color: '#60a5fa' },
          { label: 'Em Andamento', value: stats.emAndamento, color: '#22c55e' },
          { label: 'Concluídos', value: stats.concluido, color: '#60a5fa' },
          { label: 'Pausados', value: stats.pausado, color: '#fbbf24' },
        ].map((s) => (
          <div key={s.label} style={{
            padding: '14px 18px', borderRadius: '14px',
            background: 'rgba(13,13,26,0.8)', border: '1px solid rgba(30,120,42,0.1)',
          }}>
            <div style={{ fontSize: '24px', fontWeight: 800, color: s.color, fontFamily: "'JetBrains Mono', monospace" }}>{s.value}</div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar projetos..."
            style={{
              ...fieldStyle,
              paddingLeft: '36px',
            }}
          />
          <span style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: '#475569' }}>
            🔍
          </span>
        </div>
        {['todos', 'em-andamento', 'concluido', 'pausado'].map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            style={{
              padding: '9px 16px', borderRadius: '10px', border: 'none',
              background: filterStatus === s ? `${statusColors[s] || 'rgba(96,165,250,0.15)'}22` : 'rgba(255,255,255,0.04)',
              color: filterStatus === s ? (statusColors[s] || '#60a5fa') : '#64748b',
              borderWidth: '1px', borderStyle: 'solid',
              borderColor: filterStatus === s ? `${statusColors[s] || '#60a5fa'}40` : 'transparent',
              cursor: 'pointer', fontSize: '13px', fontWeight: filterStatus === s ? 600 : 400,
              fontFamily: "'Space Grotesk', sans-serif", whiteSpace: 'nowrap',
              transition: 'all 0.2s',
            }}
          >
            {s === 'todos' ? 'Todos' : statusLabel[s]}
          </button>
        ))}
      </div>

      {/* Projects grid */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#334155' }}>
          <Building2 size={48} style={{ margin: '0 auto 16px', display: 'block', opacity: 0.3 }} />
          <p style={{ fontSize: '14px', margin: 0 }}>Nenhum projeto encontrado</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
          {filtered.map((project, i) => {
            const doneCount = project.checklistItems.filter((c) => c.done).length;
            const progress = project.checklistItems.length > 0
              ? (doneCount / project.checklistItems.length) * 100
              : project.progress;

            return (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                style={{
                  background: 'rgba(18,18,31,0.9)',
                  border: '1px solid rgba(30,120,42,0.12)',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
                whileHover={{ y: -3, boxShadow: '0 8px 30px rgba(0,0,0,0.3), 0 0 20px rgba(34,197,94,0.06)' }}
              >
                {/* Top color bar */}
                <div style={{
                  height: '3px',
                  background: `linear-gradient(90deg, ${statusColors[project.status]}, transparent)`,
                }} />

                <div style={{ padding: '18px 20px' }} onClick={() => setSelectedProject(project)}>
                  {/* Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#e2e8f0', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {project.clientName}
                      </div>
                      <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={10} />
                        Desde {new Date(project.startDate).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginLeft: '8px' }}>
                      <Badge variant={project.status} dot size="sm">{statusLabel[project.status]}</Badge>
                      <button
                        onClick={(e) => { e.stopPropagation(); setConfirmDelete(project.id); }}
                        style={{ ...iconBtn('#475569'), padding: '4px', borderRadius: '6px' }}
                        title="Excluir projeto"
                      >
                        <MoreVertical size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Progress */}
                  <div style={{ marginBottom: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '12px', color: '#64748b' }}>Progresso</span>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#22c55e', fontFamily: "'JetBrains Mono', monospace" }}>
                        {Math.round(progress)}%
                      </span>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '99px', height: '5px', overflow: 'hidden' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 1.2, delay: i * 0.04 + 0.3, ease: 'easeOut' }}
                        style={{
                          height: '5px',
                          background: `linear-gradient(90deg, ${statusColors[project.status]}, ${statusColors[project.status]}aa)`,
                          borderRadius: '99px',
                        }}
                      />
                    </div>
                  </div>

                  {/* Info row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{
                        width: '26px', height: '26px', borderRadius: '50%',
                        background: 'linear-gradient(135deg, #1E782A, #22c55e)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '9px', fontWeight: 700, color: 'white',
                      }} title={project.responsible}>
                        {project.responsible.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                      </div>
                      <span style={{ fontSize: '12px', color: '#64748b' }}>{project.responsible.split(' ')[0]}</span>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', fontSize: '11px', color: '#475569' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Check size={11} color="#22c55e" />
                        {doneCount}/{project.checklistItems.length}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Lock size={10} />
                        {project.accesses.length}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Package size={10} />
                        {project.materials.length}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Open arrow */}
                <div style={{
                  padding: '10px 20px 14px',
                  borderTop: '1px solid rgba(30,120,42,0.06)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}
                  onClick={() => setSelectedProject(project)}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {project.briefing && Object.values(project.briefing).some(Boolean) && (
                      <span style={{ fontSize: '10px', padding: '2px 7px', borderRadius: '4px', background: 'rgba(192,132,252,0.12)', color: '#c084fc' }}>Briefing</span>
                    )}
                    {project.contractUrl && (
                      <span style={{ fontSize: '10px', padding: '2px 7px', borderRadius: '4px', background: 'rgba(34,197,94,0.1)', color: '#22c55e' }}>Contrato</span>
                    )}
                  </div>
                  <span style={{ fontSize: '12px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 500 }}>
                    Ver detalhes <ChevronRight size={13} />
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Delete confirm modal */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed', inset: 0, zIndex: 9999,
              background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
            onClick={() => setConfirmDelete(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: '#12121F', border: '1px solid rgba(248,113,113,0.2)',
                borderRadius: '16px', padding: '24px', maxWidth: '380px', width: '90%',
              }}
            >
              <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                <AlertCircle size={22} color="#f87171" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#e2e8f0', marginBottom: '6px' }}>Excluir projeto?</div>
                  <div style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.5' }}>
                    Esta ação não pode ser desfeita. Todos os dados do projeto (briefing, acessos, materiais) serão removidos permanentemente.
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <Button variant="secondary" size="sm" onClick={() => setConfirmDelete(null)}>Cancelar</Button>
                <button
                  onClick={() => { deleteProject(confirmDelete); setConfirmDelete(null); }}
                  style={{
                    padding: '8px 16px', borderRadius: '10px', border: 'none',
                    background: 'rgba(248,113,113,0.15)', color: '#f87171',
                    cursor: 'pointer', fontSize: '13px', fontWeight: 600,
                    fontFamily: "'Space Grotesk', sans-serif",
                    borderWidth: '1px', borderStyle: 'solid', borderColor: 'rgba(248,113,113,0.2)',
                  }}
                >
                  <Trash2 size={13} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                  Excluir Projeto
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {selectedProject && (
        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      )}

      {newModalOpen && (
        <NewProjectModal onClose={() => setNewModalOpen(false)} />
      )}
    </div>
  );
};

export default ProjectsPage;
