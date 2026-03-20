import React, { useState } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import {
  User,
  Users,
  GitBranch,
  Link2,
  Palette,
  Save,
  GripVertical,
  Check,
  Zap,
  MessageCircle,
  Code2,
  Moon,
} from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useAuthStore } from '../store/authStore';
import { useProfilesStore } from '../store/profilesStore';

const tabs = [
  { id: 'conta', label: 'Minha Conta', icon: <User size={15} /> },
  { id: 'equipe', label: 'Equipe', icon: <Users size={15} /> },
  { id: 'funil', label: 'Etapas do Funil', icon: <GitBranch size={15} /> },
  { id: 'integracoes', label: 'Integrações', icon: <Link2 size={15} /> },
  { id: 'aparencia', label: 'Aparência', icon: <Palette size={15} /> },
];

const roleLabels: Record<string, string> = {
  admin: 'Administrador',
  vendedor: 'Vendedor',
  operacao: 'Operações',
};

const initialFunnelStages = [
  { id: 'prospeccao', label: 'Prospecção', color: '#64748b' },
  { id: 'primeiro-contato', label: 'Primeiro Contato', color: '#60a5fa' },
  { id: 'qualificacao', label: 'Qualificação', color: '#c084fc' },
  { id: 'proposta', label: 'Proposta Enviada', color: '#fb923c' },
  { id: 'negociacao', label: 'Negociação', color: '#fbbf24' },
  { id: 'fechado', label: 'Fechado', color: '#22c55e' },
  { id: 'perdido', label: 'Perdido', color: '#f87171' },
];

const integrations = [
  {
    id: 'whatsapp',
    name: 'WhatsApp Business',
    description: 'Envio automático de mensagens e follow-ups via WhatsApp API',
    icon: <MessageCircle size={22} />,
    color: '#22c55e',
    bg: 'rgba(34,197,94,0.1)',
    connected: true,
  },
  {
    id: 'zapier',
    name: 'Zapier',
    description: 'Automatize fluxos de trabalho conectando 5.000+ apps',
    icon: <Zap size={22} />,
    color: '#fb923c',
    bg: 'rgba(249,115,22,0.1)',
    connected: false,
  },
  {
    id: 'api',
    name: 'API Responsyva',
    description: 'Integre seu CRM com sistemas internos via REST API',
    icon: <Code2 size={22} />,
    color: '#60a5fa',
    bg: 'rgba(59,130,246,0.1)',
    connected: true,
  },
];

export const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('conta');
  const { user } = useAuthStore();
  const profiles = useProfilesStore((s) => s.profiles);
  const [accountForm, setAccountForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    cargo: user?.cargo || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [saved, setSaved] = useState(false);
  const [funnelStages, setFunnelStages] = useState(initialFunnelStages);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#e2e8f0', margin: 0 }}>Configurações</h2>
        <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0' }}>Gerencie sua conta, equipe e integrações</p>
      </div>

      <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
        {/* Tab sidebar */}
        <div
          style={{
            width: '220px',
            flexShrink: 0,
            background: 'rgba(18,18,31,0.8)',
            border: '1px solid rgba(30,120,42,0.12)',
            borderRadius: '14px',
            padding: '8px',
          }}
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                width: '100%',
                padding: '10px 12px',
                borderRadius: '9px',
                border: 'none',
                background: activeTab === tab.id ? 'rgba(34,197,94,0.12)' : 'transparent',
                color: activeTab === tab.id ? '#22c55e' : '#64748b',
                fontSize: '13px',
                fontWeight: activeTab === tab.id ? 600 : 400,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.2s',
                fontFamily: "'Space Grotesk', sans-serif",
                marginBottom: '2px',
              }}
              onMouseEnter={(e) => { if (activeTab !== tab.id) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)'; }}
              onMouseLeave={(e) => { if (activeTab !== tab.id) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              style={{
                background: 'rgba(18,18,31,0.8)',
                border: '1px solid rgba(30,120,42,0.12)',
                borderRadius: '14px',
                padding: '28px',
              }}
            >
              {/* MINHA CONTA */}
              {activeTab === 'conta' && (
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#e2e8f0', margin: '0 0 24px' }}>Informações da Conta</h3>

                  {/* Avatar */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                    <div
                      style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #1E782A, #22c55e)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '22px',
                        fontWeight: 700,
                        color: 'white',
                        boxShadow: '0 0 20px rgba(34,197,94,0.3)',
                      }}
                    >
                      {accountForm.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                    </div>
                    <div>
                      <div style={{ fontSize: '15px', fontWeight: 600, color: '#e2e8f0' }}>{accountForm.name}</div>
                      <div style={{ fontSize: '13px', color: '#64748b', margin: '2px 0 8px' }}>{accountForm.cargo}</div>
                      <Badge variant={user?.role || 'admin'}>{roleLabels[user?.role || 'admin']}</Badge>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                      <Input
                        label="Nome completo"
                        value={accountForm.name}
                        onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })}
                      />
                      <Input
                        label="Email"
                        type="email"
                        value={accountForm.email}
                        onChange={(e) => setAccountForm({ ...accountForm, email: e.target.value })}
                      />
                    </div>
                    <Input
                      label="Cargo"
                      value={accountForm.cargo}
                      onChange={(e) => setAccountForm({ ...accountForm, cargo: e.target.value })}
                    />

                    <div style={{ borderTop: '1px solid rgba(30,120,42,0.12)', paddingTop: '20px', marginTop: '4px' }}>
                      <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#94a3b8', margin: '0 0 14px' }}>Alterar Senha</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
                        <Input label="Senha atual" type="password" value={accountForm.currentPassword} onChange={(e) => setAccountForm({ ...accountForm, currentPassword: e.target.value })} />
                        <Input label="Nova senha" type="password" value={accountForm.newPassword} onChange={(e) => setAccountForm({ ...accountForm, newPassword: e.target.value })} />
                        <Input label="Confirmar senha" type="password" value={accountForm.confirmPassword} onChange={(e) => setAccountForm({ ...accountForm, confirmPassword: e.target.value })} />
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <Button variant="primary" onClick={handleSave} loading={false}>
                        {saved ? <><Check size={15} /> Salvo!</> : <><Save size={15} /> Salvar Alterações</>}
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* EQUIPE */}
              {activeTab === 'equipe' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#e2e8f0', margin: 0 }}>Membros da Equipe</h3>
                    <Button variant="primary" size="sm">
                      <Users size={14} />
                      Convidar membro
                    </Button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                    {profiles.map((u, i) => (
                      <motion.div
                        key={u.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.06 }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '14px',
                          padding: '14px 16px',
                          borderRadius: '10px',
                          marginBottom: '4px',
                          border: '1px solid rgba(30,120,42,0.08)',
                          transition: 'background 0.2s',
                        }}
                        whileHover={{ backgroundColor: 'rgba(255,255,255,0.02)' }}
                      >
                        <div
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #1E782A, #22c55e)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '13px',
                            fontWeight: 700,
                            color: 'white',
                            flexShrink: 0,
                          }}
                        >
                          {u.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '14px', fontWeight: 600, color: '#e2e8f0' }}>{u.name}</div>
                          <div style={{ fontSize: '12px', color: '#475569' }}>{u.email}</div>
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>{u.cargo}</div>
                        <Badge variant={u.role as 'admin' | 'vendedor' | 'operacao'}>{roleLabels[u.role]}</Badge>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <div
                            style={{
                              width: '7px',
                              height: '7px',
                              borderRadius: '50%',
                              background: '#22c55e',
                              boxShadow: '0 0 5px rgba(34,197,94,0.5)',
                            }}
                          />
                          <span style={{ fontSize: '11px', color: '#22c55e' }}>Online</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* FUNIL */}
              {activeTab === 'funil' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <div>
                      <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#e2e8f0', margin: 0 }}>Etapas do Funil</h3>
                      <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 0' }}>Arraste para reordenar as etapas</p>
                    </div>
                    <Button variant="primary" size="sm"><Save size={14} /> Salvar Ordem</Button>
                  </div>

                  <Reorder.Group
                    axis="y"
                    values={funnelStages}
                    onReorder={setFunnelStages}
                    style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}
                  >
                    {funnelStages.map((stage) => (
                      <Reorder.Item
                        key={stage.id}
                        value={stage}
                        style={{
                          background: 'rgba(255,255,255,0.02)',
                          border: '1px solid rgba(30,120,42,0.1)',
                          borderRadius: '10px',
                          padding: '12px 16px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          cursor: 'grab',
                          userSelect: 'none',
                        }}
                        whileDrag={{
                          background: 'rgba(34,197,94,0.08)',
                          borderColor: 'rgba(34,197,94,0.3)',
                          scale: 1.02,
                          boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
                        }}
                      >
                        <GripVertical size={16} color="#475569" />
                        <div
                          style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            background: stage.color,
                            flexShrink: 0,
                          }}
                        />
                        <span style={{ fontSize: '14px', fontWeight: 500, color: '#cbd5e1', flex: 1 }}>
                          {stage.label}
                        </span>
                        <span style={{ fontSize: '12px', color: '#475569', fontFamily: "'JetBrains Mono', monospace" }}>
                          {stage.id}
                        </span>
                      </Reorder.Item>
                    ))}
                  </Reorder.Group>
                </div>
              )}

              {/* INTEGRAÇÕES */}
              {activeTab === 'integracoes' && (
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#e2e8f0', margin: '0 0 24px' }}>Integrações</h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {integrations.map((integration, i) => (
                      <motion.div
                        key={integration.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '16px',
                          padding: '18px 20px',
                          borderRadius: '14px',
                          border: `1px solid ${integration.connected ? 'rgba(34,197,94,0.2)' : 'rgba(30,120,42,0.1)'}`,
                          background: integration.connected ? 'rgba(34,197,94,0.04)' : 'rgba(255,255,255,0.02)',
                        }}
                      >
                        <div
                          style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '12px',
                            background: integration.bg,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: integration.color,
                            flexShrink: 0,
                          }}
                        >
                          {integration.icon}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '14px', fontWeight: 600, color: '#e2e8f0', marginBottom: '4px' }}>
                            {integration.name}
                          </div>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>{integration.description}</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <div
                              style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                background: integration.connected ? '#22c55e' : '#475569',
                                boxShadow: integration.connected ? '0 0 6px rgba(34,197,94,0.5)' : 'none',
                              }}
                            />
                            <span style={{ fontSize: '12px', color: integration.connected ? '#22c55e' : '#475569' }}>
                              {integration.connected ? 'Conectado' : 'Desconectado'}
                            </span>
                          </div>
                          <Button
                            variant={integration.connected ? 'secondary' : 'primary'}
                            size="sm"
                          >
                            {integration.connected ? 'Configurar' : 'Conectar'}
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* API Key */}
                  <div
                    style={{
                      marginTop: '20px',
                      padding: '20px',
                      borderRadius: '12px',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid rgba(30,120,42,0.1)',
                    }}
                  >
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#e2e8f0', marginBottom: '10px' }}>
                      Chave de API
                    </div>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <input
                        readOnly
                        value="rspv_live_sk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                        className="input-dark"
                        style={{ flex: 1, borderRadius: '10px', padding: '9px 12px', fontSize: '13px', fontFamily: "'JetBrains Mono', monospace" }}
                      />
                      <Button variant="secondary" size="sm">Copiar</Button>
                      <Button variant="secondary" size="sm">Regenerar</Button>
                    </div>
                  </div>
                </div>
              )}

              {/* APARÊNCIA */}
              {activeTab === 'aparencia' && (
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#e2e8f0', margin: '0 0 24px' }}>Aparência</h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {/* Theme selector */}
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 500, color: '#94a3b8', marginBottom: '12px' }}>Tema</div>
                      <div style={{ display: 'flex', gap: '12px' }}>
                        <div
                          style={{
                            padding: '16px',
                            borderRadius: '12px',
                            border: '2px solid rgba(34,197,94,0.5)',
                            background: '#080810',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '8px',
                            width: '100px',
                          }}
                        >
                          <Moon size={22} color="#22c55e" />
                          <span style={{ fontSize: '12px', color: '#22c55e', fontWeight: 600 }}>Escuro</span>
                          <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 8px rgba(34,197,94,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Check size={10} color="white" strokeWidth={3} />
                          </div>
                        </div>
                        <div
                          style={{
                            padding: '16px',
                            borderRadius: '12px',
                            border: '1px solid rgba(255,255,255,0.08)',
                            background: 'rgba(255,255,255,0.03)',
                            cursor: 'not-allowed',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '8px',
                            width: '100px',
                            opacity: 0.4,
                          }}
                        >
                          <Palette size={22} color="#94a3b8" />
                          <span style={{ fontSize: '12px', color: '#94a3b8' }}>Claro</span>
                          <span style={{ fontSize: '10px', color: '#475569' }}>Em breve</span>
                        </div>
                      </div>
                    </div>

                    {/* Color accent */}
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 500, color: '#94a3b8', marginBottom: '12px' }}>Cor de Destaque</div>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        {['#22c55e', '#60a5fa', '#c084fc', '#fb923c', '#f87171'].map((color) => (
                          <div
                            key={color}
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              background: color,
                              cursor: 'pointer',
                              border: color === '#22c55e' ? '3px solid white' : '3px solid transparent',
                              boxShadow: color === '#22c55e' ? `0 0 12px ${color}60` : 'none',
                              transition: 'all 0.2s',
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Density */}
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 500, color: '#94a3b8', marginBottom: '12px' }}>Densidade da Interface</div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {['Compacto', 'Normal', 'Confortável'].map((d, i) => (
                          <button
                            key={d}
                            style={{
                              padding: '8px 16px',
                              borderRadius: '8px',
                              border: i === 1 ? '1px solid rgba(34,197,94,0.4)' : '1px solid rgba(255,255,255,0.08)',
                              background: i === 1 ? 'rgba(34,197,94,0.1)' : 'transparent',
                              color: i === 1 ? '#22c55e' : '#64748b',
                              fontSize: '13px',
                              cursor: 'pointer',
                              fontFamily: "'Space Grotesk', sans-serif",
                              transition: 'all 0.2s',
                            }}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <Button variant="primary" onClick={handleSave}>
                        {saved ? <><Check size={15} /> Salvo!</> : <><Save size={15} /> Salvar Preferências</>}
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
