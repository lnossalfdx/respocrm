import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as XLSX from 'xlsx';
import {
  Search, LayoutGrid, List, Phone, Mail, Calendar, MessageCircle,
  FileText, Plus, ChevronUp, ChevronDown, Trash2, Upload,
  CheckCircle, FileSpreadsheet, AlertCircle, Users,
} from 'lucide-react';
import { useLeadsStore } from '../store/leadsStore';
import { useAuthStore } from '../store/authStore';
import { Badge, stageLabel } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Drawer } from '../components/ui/Drawer';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import type { Lead, FunnelStage } from '../types';
import { useProfilesStore } from '../store/profilesStore';

const interactionIcons = {
  call: <Phone size={13} />, email: <Mail size={13} />,
  meeting: <Calendar size={13} />, whatsapp: <MessageCircle size={13} />, note: <FileText size={13} />,
};
const interactionLabels = { call: 'Ligação', email: 'Email', meeting: 'Reunião', whatsapp: 'WhatsApp', note: 'Anotação' };
const stages: FunnelStage[] = ['prospeccao', 'primeiro-contato', 'qualificacao', 'proposta', 'negociacao', 'fechado', 'perdido'];

// ─── File Parser (XLSX + CSV) ─────────────────────────────────────────────────
function parseFile(buffer: ArrayBuffer): Record<string, string>[] {
  const wb = XLSX.read(buffer, { type: 'array' });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });
  return rows.map((r) => {
    const out: Record<string, string> = {};
    Object.entries(r).forEach(([k, v]) => { out[k.trim().toLowerCase()] = String(v ?? '').trim(); });
    return out;
  });
}

function mapRow(row: Record<string, string>): Partial<Lead> {
  const get = (...keys: string[]) => {
    for (const k of keys) {
      const found = Object.entries(row).find(([h]) =>
        h === k || h.replace(/[_\s]/g, '').includes(k.replace(/[_\s]/g, ''))
      );
      if (found && found[1]) return found[1];
    }
    return '';
  };
  return {
    name: get('nome', 'name', 'cliente', 'contato', 'responsavel'),
    company: get('empresa', 'company', 'razãosocial', 'razaosocial', 'negocio'),
    email: get('email', 'email', 'correio'),
    phone: get('telefone', 'phone', 'celular', 'whatsapp', 'fone', 'tel'),
    tags: get('tags', 'segmento', 'setor', 'categoria').split(',').map((t) => t.trim()).filter(Boolean),
    notes: get('observações', 'observacoes', 'notes', 'obs', 'anotações', 'descricao', 'descrição'),
  };
}

// ─── Import Modal ─────────────────────────────────────────────────────────────
const ImportModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { addLead } = useLeadsStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<Partial<Lead>[]>([]);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [importing, setImporting] = useState(false);
  const [done, setDone] = useState(false);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file: File) => {
    setError(''); setPreview([]); setDone(false);
    if (!file.name.match(/\.(xlsx|xls|csv|txt)$/i)) {
      setError('Formato não suportado. Use .xlsx (Excel) ou .csv.');
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const buffer = e.target?.result as ArrayBuffer;
        const rows = parseFile(buffer);
        if (rows.length === 0) { setError('Planilha vazia ou sem dados.'); return; }
        const mapped = rows.map(mapRow).filter((r) => r.name && r.name.trim());
        if (mapped.length === 0) {
          setError('Nenhum lead encontrado. Verifique se existe uma coluna "Nome" ou "Cliente" na planilha.');
          return;
        }
        setPreview(mapped);
      } catch {
        setError('Erro ao ler o arquivo. Verifique se está corrompido.');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleImport = async () => {
    setImporting(true);
    for (const p of preview) {
      await addLead({
        name: p.name || 'Sem nome',
        company: p.company || '',
        email: p.email || '',
        phone: p.phone || '',
        stage: 'prospeccao',
        responsible: '',
        responsibleId: '',
        temperature: 'cold',
        value: 0, valueSetup: 0, valueMonthly: 0,
        lastContact: new Date().toISOString().split('T')[0],
        tags: (p.tags as string[]) || [],
        notes: p.notes || '',
        imported: true,
      });
    }
    setImporting(false);
    setDone(true);
  };

  const handleClose = () => {
    setPreview([]); setError(''); setDone(false); setFileName('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Importar Leads via Planilha" size="lg">
      {done ? (
        <div style={{ textAlign: 'center', padding: '32px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(34,197,94,0.15)', border: '2px solid rgba(34,197,94,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckCircle size={32} color="#22c55e" />
          </div>
          <div>
            <div style={{ fontSize: '18px', fontWeight: 700, color: '#e2e8f0', marginBottom: '6px' }}>
              {preview.length} leads importados!
            </div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>
              Acesse a aba <strong style={{ color: '#fb923c' }}>Leads Importados</strong> para distribuir aos vendedores.
            </div>
          </div>
          <Button variant="primary" onClick={handleClose}>Fechar</Button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Instructions */}
          <div style={{ background: 'rgba(34,197,94,0.04)', border: '1px solid rgba(34,197,94,0.15)', borderRadius: '10px', padding: '14px', fontSize: '13px', color: '#94a3b8', lineHeight: '1.7' }}>
            <div style={{ fontWeight: 600, color: '#22c55e', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <FileSpreadsheet size={14} /> Formatos suportados
            </div>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              <div>
                <div style={{ color: '#e2e8f0', fontWeight: 600, marginBottom: '2px' }}>.xlsx / .xls (Excel)</div>
                <div>Abra o arquivo direto — sem precisar converter</div>
              </div>
              <div>
                <div style={{ color: '#e2e8f0', fontWeight: 600, marginBottom: '2px' }}>.csv</div>
                <div>Excel → Arquivo → Salvar como → CSV</div>
              </div>
            </div>
            <div style={{ marginTop: '10px', padding: '8px 12px', background: 'rgba(255,255,255,0.04)', borderRadius: '8px', fontSize: '12px' }}>
              Colunas reconhecidas automaticamente: <span style={{ color: '#e2e8f0' }}>Nome · Empresa · Email · Telefone · Tags · Observações</span>
            </div>
          </div>

          {/* Drop zone */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onClick={() => fileRef.current?.click()}
            style={{
              border: `2px dashed ${dragging ? 'rgba(34,197,94,0.6)' : 'rgba(34,197,94,0.25)'}`,
              borderRadius: '14px', padding: '44px 24px',
              textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s',
              background: dragging ? 'rgba(34,197,94,0.08)' : 'rgba(34,197,94,0.02)',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Upload size={24} color="#22c55e" />
              </div>
              {fileName ? (
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#22c55e' }}>{fileName}</div>
                  <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>Clique para trocar o arquivo</div>
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#94a3b8' }}>
                    {dragging ? 'Solte o arquivo aqui' : 'Arraste o arquivo ou clique para selecionar'}
                  </div>
                  <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                    .xlsx · .xls · .csv
                  </div>
                </div>
              )}
            </div>
            <input
              ref={fileRef} type="file" accept=".xlsx,.xls,.csv,.txt"
              style={{ display: 'none' }}
              onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); e.target.value = ''; }}
            />
          </div>

          {error && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '12px 14px', borderRadius: '10px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', fontSize: '13px' }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '1px' }} /> {error}
            </div>
          )}

          {/* Preview */}
          {preview.length > 0 && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#94a3b8' }}>
                  Prévia — <span style={{ color: '#22c55e' }}>{preview.length} leads</span> encontrados
                </div>
                <button onClick={() => { setPreview([]); setFileName(''); }} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: '12px' }}>
                  Trocar arquivo
                </button>
              </div>
              <div style={{ maxHeight: '240px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px', paddingRight: '4px' }}>
                {preview.map((p, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', fontSize: '13px' }}>
                    <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'linear-gradient(135deg, #1E782A, #22c55e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, color: 'white', flexShrink: 0 }}>
                      {(p.name || '?')[0].toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, color: '#e2e8f0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
                      <div style={{ color: '#64748b', fontSize: '11px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {[p.company, p.email, p.phone].filter(Boolean).join(' · ')}
                      </div>
                    </div>
                    {(p.tags as string[])?.length > 0 && (
                      <span className="tag" style={{ fontSize: '10px', flexShrink: 0 }}>{(p.tags as string[])[0]}</span>
                    )}
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px', gap: '10px' }}>
                <Button variant="secondary" onClick={() => { setPreview([]); setFileName(''); }}>Cancelar</Button>
                <Button variant="primary" onClick={handleImport} disabled={importing}>
                  <Upload size={14} /> Importar {preview.length} leads
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
};

// ─── Lead Drawer ──────────────────────────────────────────────────────────────
const LeadDrawer: React.FC<{ lead: Lead; onClose: () => void }> = ({ lead, onClose }) => (
  <Drawer isOpen={true} onClose={onClose} title="Perfil do Lead" width="540px">
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
        <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: 'linear-gradient(135deg, #1E782A, #22c55e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 700, color: 'white', flexShrink: 0 }}>
          {lead.name[0]}
        </div>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#e2e8f0', margin: '0 0 4px' }}>{lead.name}</h3>
          <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 10px' }}>{lead.company}</p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Badge variant={lead.stage}>{stageLabel[lead.stage]}</Badge>
            <Badge variant={lead.temperature} dot>{lead.temperature === 'hot' ? 'Quente' : lead.temperature === 'warm' ? 'Morno' : 'Frio'}</Badge>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          {(lead.valueSetup ?? 0) > 0 && <div style={{ fontSize: '12px', color: '#22c55e', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>Setup R$ {(lead.valueSetup ?? 0).toLocaleString('pt-BR')}</div>}
          {(lead.valueMonthly ?? 0) > 0 && <div style={{ fontSize: '12px', color: '#60a5fa', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>Mensal R$ {(lead.valueMonthly ?? 0).toLocaleString('pt-BR')}</div>}
        </div>
      </div>
      <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(30,120,42,0.1)', borderRadius: '12px', padding: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        {[['Email', lead.email], ['Telefone', lead.phone], ['Responsável', lead.responsible], ['Último Contato', new Date(lead.lastContact + 'T12:00:00').toLocaleDateString('pt-BR')]].map(([label, val]) => (
          <div key={label}><div style={{ fontSize: '11px', color: '#475569', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div><div style={{ fontSize: '13px', color: '#cbd5e1' }}>{val}</div></div>
        ))}
      </div>
      {lead.tags.length > 0 && (
        <div>
          <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px', fontWeight: 500 }}>Tags</div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>{lead.tags.map((tag) => <span key={tag} className="tag">{tag}</span>)}</div>
        </div>
      )}
      {lead.notes && (
        <div>
          <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px', fontWeight: 500 }}>Anotações</div>
          <div style={{ fontSize: '13px', color: '#94a3b8', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px', lineHeight: '1.5' }}>{lead.notes}</div>
        </div>
      )}
      <div>
        <div style={{ fontSize: '14px', fontWeight: 600, color: '#e2e8f0', marginBottom: '12px' }}>Histórico de Interações</div>
        {lead.interactions.length === 0 ? (
          <div style={{ fontSize: '13px', color: '#475569', textAlign: 'center', padding: '20px' }}>Nenhuma interação registrada</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
            {lead.interactions.map((interaction, i) => (
              <div key={interaction.id} style={{ display: 'flex', gap: '12px', paddingBottom: i < lead.interactions.length - 1 ? '16px' : '0' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(34,197,94,0.1)', border: '2px solid rgba(34,197,94,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#22c55e', flexShrink: 0 }}>{interactionIcons[interaction.type]}</div>
                  {i < lead.interactions.length - 1 && <div style={{ width: '1px', flex: 1, background: 'rgba(30,120,42,0.15)', marginTop: '4px' }} />}
                </div>
                <div style={{ flex: 1, paddingTop: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#22c55e' }}>{interactionLabels[interaction.type]}</span>
                    <span style={{ fontSize: '11px', color: '#475569' }}>{new Date(interaction.date + 'T12:00:00').toLocaleDateString('pt-BR')}</span>
                  </div>
                  <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0, lineHeight: '1.5' }}>{interaction.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  </Drawer>
);

// ─── Main Page ────────────────────────────────────────────────────────────────
export const LeadsPage: React.FC = () => {
  const { leads, deleteLead, addLead, updateLead } = useLeadsStore();
  const { user } = useAuthStore();
  const profiles = useProfilesStore((s) => s.profiles);
  const [view, setView] = useState<'table' | 'card'>('table');
  const [search, setSearch] = useState('');
  const [filterStage, setFilterStage] = useState<string>('');
  const [filterTemp, setFilterTemp] = useState<string>('');
  const [filterResp, setFilterResp] = useState<string>('');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [sortBy, setSortBy] = useState<keyof Lead>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'ativos' | 'importados'>('ativos');

  const importedLeads = leads.filter((l) => l.imported);
  const activeLeads = leads.filter((l) => !l.imported);

  const filteredLeads = useMemo(() => {
    let result = activeLeads.filter((l) => {
      const q = search.toLowerCase();
      if (q && !l.name.toLowerCase().includes(q) && !l.company.toLowerCase().includes(q) && !l.email.toLowerCase().includes(q)) return false;
      if (filterStage && l.stage !== filterStage) return false;
      if (filterTemp && l.temperature !== filterTemp) return false;
      if (filterResp && l.responsibleId !== filterResp) return false;
      return true;
    });
    result.sort((a, b) => {
      const av = a[sortBy]; const bv = b[sortBy];
      if (av === undefined || bv === undefined) return 0;
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [activeLeads, search, filterStage, filterTemp, filterResp, sortBy, sortDir]);

  const handleSort = (field: keyof Lead) => {
    if (sortBy === field) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortBy(field); setSortDir('asc'); }
  };

  const handleAcceptLead = (lead: Lead) => {
    if (!user) return;
    updateLead(lead.id, {
      imported: false,
      acceptedFromImport: true,
      responsible: user.name,
      responsibleId: user.id,
      stage: 'prospeccao',
      lastContact: new Date().toISOString().split('T')[0],
    });
  };

  const SortIcon = ({ field }: { field: keyof Lead }) => (
    sortBy === field
      ? sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />
      : <ChevronDown size={12} style={{ opacity: 0.3 }} />
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#e2e8f0', margin: 0 }}>Leads & Clientes</h2>
          <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0' }}>
            {activeLeads.length} ativos
            {importedLeads.length > 0 && <span style={{ color: '#fb923c' }}> · {importedLeads.length} aguardando aceitação</span>}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Button variant="secondary" onClick={() => setImportModalOpen(true)}>
            <FileSpreadsheet size={15} /> Importar CSV
          </Button>
          <Button variant="primary" onClick={() => setAddModalOpen(true)}>
            <Plus size={16} /> Novo Lead
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '4px', width: 'fit-content' }}>
        <button
          onClick={() => setActiveTab('ativos')}
          style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 600, fontFamily: "'Space Grotesk', sans-serif", background: activeTab === 'ativos' ? 'rgba(34,197,94,0.15)' : 'transparent', color: activeTab === 'ativos' ? '#22c55e' : '#64748b', transition: 'all 0.2s' }}
        >
          Leads Ativos ({activeLeads.length})
        </button>
        <button
          onClick={() => setActiveTab('importados')}
          style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 600, fontFamily: "'Space Grotesk', sans-serif", background: activeTab === 'importados' ? 'rgba(251,146,60,0.15)' : 'transparent', color: activeTab === 'importados' ? '#fb923c' : '#64748b', transition: 'all 0.2s', position: 'relative' }}
        >
          Leads Importados ({importedLeads.length})
          {importedLeads.length > 0 && (
            <span style={{ position: 'absolute', top: '6px', right: '6px', width: '7px', height: '7px', borderRadius: '50%', background: '#fb923c' }} />
          )}
        </button>
      </div>

      {/* ── IMPORTADOS TAB ── */}
      {activeTab === 'importados' && (
        <div>
          {importedLeads.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px', gap: '16px', background: 'rgba(18,18,31,0.6)', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: '14px' }}>
              <FileSpreadsheet size={40} color="#334155" />
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '15px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Nenhum lead importado</div>
                <div style={{ fontSize: '13px', color: '#334155' }}>Clique em "Importar CSV" para carregar uma lista do Excel</div>
              </div>
              <Button variant="secondary" onClick={() => setImportModalOpen(true)}>
                <FileSpreadsheet size={14} /> Importar CSV
              </Button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {/* Info banner */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', background: 'rgba(251,146,60,0.06)', border: '1px solid rgba(251,146,60,0.2)', borderRadius: '10px', fontSize: '13px', color: '#fb923c' }}>
                <Users size={16} />
                Clique em <strong>Aceitar Lead</strong> para assumir o contato e ele irá direto para o seu funil de vendas.
              </div>

              {importedLeads.map((lead, i) => (
                <motion.div
                  key={lead.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '14px',
                    background: 'rgba(18,18,31,0.8)', border: '1px solid rgba(251,146,60,0.12)',
                    borderRadius: '12px', padding: '14px 16px',
                  }}
                >
                  {/* Avatar */}
                  <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(251,146,60,0.15)', border: '1px solid rgba(251,146,60,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 700, color: '#fb923c', flexShrink: 0 }}>
                    {lead.name[0].toUpperCase()}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#e2e8f0', marginBottom: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{lead.name}</div>
                    <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                      {lead.company && <span>{lead.company}</span>}
                      {lead.email && <span>{lead.email}</span>}
                      {lead.phone && <span>{lead.phone}</span>}
                    </div>
                  </div>

                  {/* Tags */}
                  {lead.tags.length > 0 && (
                    <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                      {lead.tags.slice(0, 2).map((tag) => <span key={tag} className="tag" style={{ fontSize: '10px' }}>{tag}</span>)}
                    </div>
                  )}

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                    <button
                      onClick={() => handleAcceptLead(lead)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '6px',
                        padding: '8px 16px', borderRadius: '8px', border: '1px solid rgba(34,197,94,0.35)',
                        background: 'rgba(34,197,94,0.1)', color: '#22c55e', cursor: 'pointer',
                        fontSize: '13px', fontWeight: 600, fontFamily: "'Space Grotesk', sans-serif",
                        transition: 'all 0.2s',
                      }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(34,197,94,0.2)'; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(34,197,94,0.1)'; }}
                    >
                      <CheckCircle size={14} /> Aceitar Lead
                    </button>
                    <button
                      onClick={() => deleteLead(lead.id)}
                      style={{ display: 'flex', alignItems: 'center', padding: '8px', borderRadius: '8px', border: 'none', background: 'transparent', color: '#334155', cursor: 'pointer', transition: 'all 0.2s' }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = '#f87171'; (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.08)'; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = '#334155'; (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── ATIVOS TAB ── */}
      {activeTab === 'ativos' && (
        <>
          {/* Filters */}
          <div style={{ background: 'rgba(18,18,31,0.8)', border: '1px solid rgba(30,120,42,0.12)', borderRadius: '14px', padding: '16px', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
              <Search size={15} color="#475569" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nome, empresa, email..." className="input-dark" style={{ width: '100%', paddingLeft: '36px', paddingRight: '12px', paddingTop: '9px', paddingBottom: '9px', borderRadius: '10px', fontSize: '13px' }} />
            </div>
            <select value={filterStage} onChange={(e) => setFilterStage(e.target.value)} className="input-dark" style={{ borderRadius: '10px', padding: '9px 12px', fontSize: '13px', minWidth: '160px' }}>
              <option value="">Todas as etapas</option>
              {stages.map((s) => <option key={s} value={s}>{stageLabel[s]}</option>)}
            </select>
            <select value={filterTemp} onChange={(e) => setFilterTemp(e.target.value)} className="input-dark" style={{ borderRadius: '10px', padding: '9px 12px', fontSize: '13px', minWidth: '140px' }}>
              <option value="">Temperatura</option>
              <option value="hot">Quente</option>
              <option value="warm">Morno</option>
              <option value="cold">Frio</option>
            </select>
            <select value={filterResp} onChange={(e) => setFilterResp(e.target.value)} className="input-dark" style={{ borderRadius: '10px', padding: '9px 12px', fontSize: '13px', minWidth: '170px' }}>
              <option value="">Responsável</option>
              {profiles.map((u) => <option key={u.id} value={u.id}>{u.name.split(' ')[0]}</option>)}
            </select>
            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: '10px', padding: '3px', border: '1px solid rgba(255,255,255,0.08)' }}>
              {(['table', 'card'] as const).map((v) => (
                <button key={v} onClick={() => setView(v)} style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', cursor: 'pointer', background: view === v ? 'rgba(34,197,94,0.15)' : 'transparent', color: view === v ? '#22c55e' : '#64748b', transition: 'all 0.2s', display: 'flex', alignItems: 'center' }}>
                  {v === 'table' ? <List size={16} /> : <LayoutGrid size={16} />}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <AnimatePresence mode="wait">
            {view === 'table' ? (
              <motion.div key="table" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} style={{ background: 'rgba(18,18,31,0.8)', border: '1px solid rgba(30,120,42,0.12)', borderRadius: '14px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(30,120,42,0.12)' }}>
                      {[
                        { label: 'Nome / Empresa', field: 'name' as keyof Lead },
                        { label: 'Etapa', field: 'stage' as keyof Lead },
                        { label: 'Temperatura', field: 'temperature' as keyof Lead },
                        { label: 'Responsável', field: 'responsible' as keyof Lead },
                        { label: 'Último Contato', field: 'lastContact' as keyof Lead },
                        { label: '', field: null },
                      ].map((col) => (
                        <th key={col.label} onClick={col.field ? () => handleSort(col.field!) : undefined} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', cursor: col.field ? 'pointer' : 'default', userSelect: 'none', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>{col.label}{col.field && <SortIcon field={col.field} />}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLeads.map((lead, i) => (
                      <motion.tr key={lead.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }} onClick={() => setSelectedLead(lead)} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', cursor: 'pointer', transition: 'background 0.15s' }}
                        onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = 'rgba(34,197,94,0.04)')}
                        onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = 'transparent')}
                      >
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ fontSize: '13px', fontWeight: 600, color: '#e2e8f0' }}>{lead.name}</div>
                          <div style={{ fontSize: '11px', color: '#475569', marginTop: '1px' }}>{lead.company}</div>
                        </td>
                        <td style={{ padding: '12px 16px' }}><Badge variant={lead.stage} size="sm">{stageLabel[lead.stage]}</Badge></td>
                        <td style={{ padding: '12px 16px' }}><Badge variant={lead.temperature} dot size="sm">{lead.temperature === 'hot' ? 'Quente' : lead.temperature === 'warm' ? 'Morno' : 'Frio'}</Badge></td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '26px', height: '26px', borderRadius: '50%', background: 'linear-gradient(135deg, #1E782A, #22c55e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', fontWeight: 700, color: 'white', flexShrink: 0 }}>
                              {lead.responsible.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                            </div>
                            <span style={{ fontSize: '12px', color: '#94a3b8' }}>{lead.responsible.split(' ')[0]}</span>
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: '12px', color: '#64748b' }}>{new Date(lead.lastContact + 'T12:00:00').toLocaleDateString('pt-BR')}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <button onClick={(e) => { e.stopPropagation(); deleteLead(lead.id); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#334155', padding: '4px', borderRadius: '6px', transition: 'all 0.2s' }}
                            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = '#f87171'; (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.1)'; }}
                            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = '#334155'; (e.currentTarget as HTMLElement).style.background = 'none'; }}
                          ><Trash2 size={14} /></button>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
                {filteredLeads.length === 0 && <div style={{ padding: '60px', textAlign: 'center', color: '#475569' }}>Nenhum lead encontrado com os filtros aplicados.</div>}
              </motion.div>
            ) : (
              <motion.div key="cards" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '14px' }}>
                {filteredLeads.map((lead, i) => (
                  <motion.div key={lead.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} onClick={() => setSelectedLead(lead)} whileHover={{ y: -3 }} style={{ background: 'rgba(18,18,31,0.8)', border: '1px solid rgba(30,120,42,0.12)', borderRadius: '14px', padding: '18px', cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: '#e2e8f0', marginBottom: '3px' }}>{lead.name}</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>{lead.company}</div>
                      </div>
                      <Badge variant={lead.temperature} dot size="sm">{lead.temperature === 'hot' ? 'Quente' : lead.temperature === 'warm' ? 'Morno' : 'Frio'}</Badge>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Badge variant={lead.stage} size="sm">{stageLabel[lead.stage]}</Badge>
                      <span style={{ fontSize: '11px', color: '#475569' }}>{new Date(lead.lastContact + 'T12:00:00').toLocaleDateString('pt-BR')}</span>
                    </div>
                    {lead.tags.length > 0 && <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '10px' }}>{lead.tags.slice(0, 3).map((tag) => <span key={tag} className="tag" style={{ fontSize: '10px' }}>{tag}</span>)}</div>}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {/* Drawers & Modals */}
      {selectedLead && <LeadDrawer lead={selectedLead} onClose={() => setSelectedLead(null)} />}
      <ImportModal isOpen={importModalOpen} onClose={() => setImportModalOpen(false)} />

      {/* Add lead modal */}
      <Modal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} title="Novo Lead" size="md">
        <form onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.target as HTMLFormElement);
          const resp = profiles.find((u) => u.id === fd.get('responsibleId'));
          addLead({ name: fd.get('name') as string, company: fd.get('company') as string, email: fd.get('email') as string, phone: fd.get('phone') as string, stage: (fd.get('stage') as FunnelStage) || 'prospeccao', responsible: resp?.name || '', responsibleId: fd.get('responsibleId') as string, temperature: (fd.get('temperature') as Lead['temperature']) || 'cold', value: 0, valueSetup: 0, valueMonthly: 0, lastContact: new Date().toISOString().split('T')[0], tags: (fd.get('tags') as string).split(',').map((t) => t.trim()).filter(Boolean), notes: fd.get('notes') as string });
          setAddModalOpen(false);
        }} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <Input label="Nome" name="name" required />
            <Input label="Empresa" name="company" required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <Input label="Email" name="email" type="email" />
            <Input label="Telefone" name="phone" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Etapa</label>
              <select name="stage" className="input-dark" style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', height: '42px' }}>
                {stages.map((s) => <option key={s} value={s}>{stageLabel[s]}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Temperatura</label>
              <select name="temperature" className="input-dark" style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', height: '42px' }}>
                <option value="cold">Frio</option>
                <option value="warm">Morno</option>
                <option value="hot">Quente</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Responsável</label>
              <select name="responsibleId" className="input-dark" style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', height: '42px' }}>
                {profiles.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
            <Input label="Tags (vírgula)" name="tags" placeholder="tag1, tag2" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Anotações</label>
            <textarea name="notes" className="input-dark" rows={3} style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', resize: 'vertical', minHeight: '80px' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <Button variant="secondary" type="button" onClick={() => setAddModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" type="submit">Criar Lead</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default LeadsPage;
