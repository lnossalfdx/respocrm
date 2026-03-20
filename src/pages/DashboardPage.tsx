import React from 'react';
import { motion } from 'framer-motion';
import {
  Users, TrendingUp, DollarSign, Target, FolderKanban,
  CheckSquare, Flame, Zap,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
} from 'recharts';
import { MetricCard } from '../components/dashboard/MetricCard';
import { ActivityFeed } from '../components/dashboard/ActivityFeed';
import { Badge, stageLabel } from '../components/ui/Badge';
import { useLeadsStore } from '../store/leadsStore';
import { useFinancialStore } from '../store/financialStore';
import { useActivitiesStore } from '../store/activitiesStore';
import { useProfilesStore } from '../store/profilesStore';

const funnelData = [
  { name: 'Prospecção', value: 5, color: '#64748b' },
  { name: 'Primeiro Contato', value: 6, color: '#60a5fa' },
  { name: 'Qualificação', value: 7, color: '#c084fc' },
  { name: 'Proposta', value: 6, color: '#fb923c' },
  { name: 'Negociação', value: 5, color: '#fbbf24' },
  { name: 'Fechado', value: 4, color: '#22c55e' },
];

const customTooltipStyle = {
  background: '#12121F',
  border: '1px solid rgba(30,120,42,0.3)',
  borderRadius: '8px',
  color: '#e2e8f0',
  fontSize: '12px',
  padding: '8px 12px',
};

export const DashboardPage: React.FC = () => {
  const { leads } = useLeadsStore();
  const records = useFinancialStore((s) => s.records);
  const activities = useActivitiesStore((s) => s.activities);
  const profiles = useProfilesStore((s) => s.profiles);

  const currentYear = new Date().getFullYear().toString();
  const totalLeads = leads.filter((l) => !l.imported).length;
  const closedLeads = leads.filter((l) => l.stage === 'fechado').length;
  const totalRevenue = records
    .filter((f) => f.status === 'pago' && f.month.startsWith(currentYear))
    .reduce((sum, f) => sum + f.value, 0);
  const conversionRate = totalLeads > 0 ? (closedLeads / totalLeads) * 100 : 0;
  const hotLeads = leads.filter((l) => l.temperature === 'hot' && !l.imported).slice(0, 5);
  const activeProjects = leads.filter((l) => l.stage === 'fechado').length;
  const pendingTasks = leads.filter((l) => ['proposta', 'negociacao'].includes(l.stage)).length;
  const pendingImports = leads.filter((l) => l.imported).length;

  // Gamification: count accepted leads per user
  const leaderboard = profiles
    .filter((u) => u.role === 'vendedor' || u.role === 'admin')
    .map((u) => ({
      ...u,
      accepted: leads.filter((l) => l.acceptedFromImport && l.responsibleId === u.id).length,
      active: leads.filter((l) => !l.imported && l.responsibleId === u.id).length,
    }))
    .sort((a, b) => b.accepted - a.accepted);

  const maxAccepted = Math.max(...leaderboard.map((u) => u.accepted), 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Metrics grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <MetricCard label="Total de Leads" value={totalLeads} icon={<Users size={22} />} iconColor="#60a5fa" iconBg="rgba(59,130,246,0.12)" trend={12.5} delay={0} />
        <MetricCard label="Vendas Fechadas" value={closedLeads} icon={<TrendingUp size={22} />} iconColor="#22c55e" iconBg="rgba(34,197,94,0.12)" trend={8.2} delay={0.05} />
        <MetricCard label="Receita 2026" value={totalRevenue} format="currency" icon={<DollarSign size={22} />} iconColor="#fbbf24" iconBg="rgba(234,179,8,0.12)" trend={15.3} delay={0.1} />
        <MetricCard label="Taxa de Conversão" value={conversionRate} format="percent" icon={<Target size={22} />} iconColor="#c084fc" iconBg="rgba(168,85,247,0.12)" trend={-2.1} delay={0.15} />
        <MetricCard label="Projetos Ativos" value={activeProjects} icon={<FolderKanban size={22} />} iconColor="#fb923c" iconBg="rgba(249,115,22,0.12)" trend={40} delay={0.2} />
        <MetricCard label="Tarefas Pendentes" value={pendingTasks} icon={<CheckSquare size={22} />} iconColor="#94a3b8" iconBg="rgba(100,116,139,0.12)" delay={0.25} />
      </div>

      {/* Gamification */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        style={{
          position: 'relative', borderRadius: '20px', overflow: 'hidden',
          background: 'linear-gradient(145deg, #0d0d1e 0%, #0a0a18 100%)',
          border: '1px solid rgba(251,191,36,0.18)',
          boxShadow: '0 0 60px rgba(251,191,36,0.04), 0 20px 60px rgba(0,0,0,0.4)',
        }}
      >
        {/* Background glow orbs */}
        <div style={{ position: 'absolute', top: '-60px', left: '20%', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(251,191,36,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-40px', right: '10%', width: '200px', height: '200px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(34,197,94,0.05) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', padding: '28px 28px 0' }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <motion.div
                animate={{ rotate: [0, -8, 8, -8, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 4 }}
                style={{ fontSize: '32px', lineHeight: 1 }}
              >
                🏆
              </motion.div>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#e2e8f0', margin: 0, letterSpacing: '-0.02em' }}>
                  Ranking de Vendedores
                </h3>
                <p style={{ fontSize: '12px', color: '#64748b', margin: '3px 0 0', letterSpacing: '0.02em' }}>
                  Quem mais aceitou leads importados este mês
                </p>
              </div>
            </div>
            {pendingImports > 0 && (
              <motion.div
                animate={{ scale: [1, 1.03, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '20px', background: 'rgba(251,146,60,0.1)', border: '1px solid rgba(251,146,60,0.3)' }}
              >
                <motion.div animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 1.2, repeat: Infinity }}>
                  <Zap size={13} color="#fb923c" fill="#fb923c" />
                </motion.div>
                <span style={{ fontSize: '12px', color: '#fb923c', fontWeight: 700 }}>{pendingImports} aguardando</span>
              </motion.div>
            )}
          </div>

          {/* PODIUM */}
          {leaderboard.slice(0, 3).some((u) => u.accepted > 0) ? (
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '0', marginBottom: '32px', paddingTop: '16px' }}>
              {/* Reorder: 2nd | 1st | 3rd */}
              {[leaderboard[1], leaderboard[0], leaderboard[2]].map((u, visualIdx) => {
                if (!u) return null;
                const realIdx = visualIdx === 0 ? 1 : visualIdx === 1 ? 0 : 2;
                const configs = [
                  { color: '#fbbf24', glow: 'rgba(251,191,36,0.5)', height: 120, avatarSize: 64, fontSize: '36px', label: '1º', crown: true, gradient: 'linear-gradient(180deg, rgba(251,191,36,0.2) 0%, rgba(251,191,36,0.06) 100%)', border: 'rgba(251,191,36,0.35)' },
                  { color: '#94a3b8', glow: 'rgba(148,163,184,0.3)', height: 88, avatarSize: 52, fontSize: '28px', label: '2º', crown: false, gradient: 'linear-gradient(180deg, rgba(148,163,184,0.1) 0%, rgba(148,163,184,0.03) 100%)', border: 'rgba(148,163,184,0.2)' },
                  { color: '#fb923c', glow: 'rgba(251,146,60,0.3)', height: 70, avatarSize: 46, fontSize: '24px', label: '3º', crown: false, gradient: 'linear-gradient(180deg, rgba(251,146,60,0.1) 0%, rgba(251,146,60,0.03) 100%)', border: 'rgba(251,146,60,0.2)' },
                ];
                const cfg = configs[realIdx];

                return (
                  <motion.div
                    key={u.id}
                    initial={{ opacity: 0, y: realIdx === 0 ? 40 : 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: realIdx === 0 ? 0.5 : 0.6 + realIdx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: realIdx === 0 ? '0 0 200px' : '0 0 160px' }}
                  >
                    {/* Crown */}
                    {cfg.crown && (
                      <motion.div
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                        style={{ fontSize: '26px', marginBottom: '6px' }}
                      >
                        👑
                      </motion.div>
                    )}
                    {!cfg.crown && <div style={{ height: '38px' }} />}

                    {/* Avatar with glow ring */}
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      style={{
                        width: `${cfg.avatarSize}px`, height: `${cfg.avatarSize}px`,
                        borderRadius: '50%', position: 'relative',
                        marginBottom: '10px',
                      }}
                    >
                      <div style={{
                        position: 'absolute', inset: '-3px', borderRadius: '50%',
                        background: `conic-gradient(${cfg.color}, transparent, ${cfg.color})`,
                        opacity: 0.6,
                      }} />
                      <motion.div
                        animate={{ opacity: [0.4, 0.8, 0.4] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        style={{ position: 'absolute', inset: '-8px', borderRadius: '50%', background: `radial-gradient(circle, ${cfg.glow} 0%, transparent 70%)` }}
                      />
                      <div style={{
                        position: 'relative', width: '100%', height: '100%', borderRadius: '50%',
                        background: `linear-gradient(135deg, #1a2a1e, #1E782A)`,
                        border: `2px solid ${cfg.color}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: `${cfg.avatarSize * 0.28}px`, fontWeight: 800, color: 'white',
                        zIndex: 1,
                      }}>
                        {u.name.split(' ').map((n: string) => n[0]).slice(0, 2).join('')}
                      </div>
                    </motion.div>

                    {/* Name */}
                    <div style={{ fontSize: realIdx === 0 ? '14px' : '12px', fontWeight: 700, color: '#e2e8f0', marginBottom: '4px', textAlign: 'center' }}>
                      {u.name.split(' ')[0]}
                    </div>

                    {/* Score */}
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 300, delay: 0.7 + realIdx * 0.1 }}
                      style={{ fontSize: cfg.fontSize, fontWeight: 900, color: cfg.color, fontFamily: "'JetBrains Mono', monospace", lineHeight: 1, marginBottom: '4px', textShadow: `0 0 20px ${cfg.glow}` }}
                    >
                      {u.accepted}
                    </motion.div>
                    <div style={{ fontSize: '10px', color: '#475569', marginBottom: '10px' }}>leads</div>

                    {/* Podium block */}
                    <div style={{
                      width: '100%', height: `${cfg.height}px`,
                      background: cfg.gradient,
                      border: `1px solid ${cfg.border}`,
                      borderBottom: 'none',
                      borderRadius: '10px 10px 0 0',
                      display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
                      paddingTop: '12px',
                    }}>
                      <span style={{ fontSize: '11px', color: cfg.color, fontWeight: 700 }}>{cfg.label}</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 20px', marginBottom: '24px' }}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>🏁</div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Nenhum lead aceito ainda</div>
              <div style={{ fontSize: '12px', color: '#334155' }}>Importe leads em <strong style={{ color: '#64748b' }}>Leads & Clientes</strong> e distribua para o time</div>
            </div>
          )}
        </div>

        {/* Full leaderboard */}
        <div style={{ padding: '0 20px 20px' }}>
          <div style={{ height: '1px', background: 'linear-gradient(90deg, transparent, rgba(251,191,36,0.15), transparent)', marginBottom: '16px' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {leaderboard.map((u, i) => {
              const pct = maxAccepted > 0 ? (u.accepted / maxAccepted) * 100 : 0;
              const rankColors = ['#fbbf24', '#94a3b8', '#fb923c'];
              const rowColor = i < 3 && u.accepted > 0 ? rankColors[i] : '#22c55e';
              const isFirst = i === 0 && u.accepted > 0;

              return (
                <motion.div
                  key={u.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.4 + i * 0.07, ease: 'easeOut' }}
                  whileHover={{ x: 4, transition: { duration: 0.15 } }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '12px 14px', borderRadius: '12px',
                    background: isFirst ? 'rgba(251,191,36,0.05)' : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${isFirst ? 'rgba(251,191,36,0.18)' : 'rgba(255,255,255,0.04)'}`,
                    cursor: 'default',
                  }}
                >
                  {/* Rank badge */}
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '8px', flexShrink: 0,
                    background: i < 3 && u.accepted > 0 ? `${rowColor}18` : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${i < 3 && u.accepted > 0 ? `${rowColor}40` : 'rgba(255,255,255,0.06)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: i < 3 && u.accepted > 0 ? '16px' : '12px',
                    fontWeight: 700,
                    color: i < 3 && u.accepted > 0 ? rowColor : '#334155',
                  }}>
                    {i < 3 && u.accepted > 0 ? ['🥇', '🥈', '🥉'][i] : `${i + 1}`}
                  </div>

                  {/* Avatar */}
                  <div style={{
                    width: '38px', height: '38px', borderRadius: '50%', flexShrink: 0,
                    background: isFirst ? 'linear-gradient(135deg, #b45309, #fbbf24)' : 'linear-gradient(135deg, #1E782A, #22c55e)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '13px', fontWeight: 800, color: 'white',
                    boxShadow: isFirst ? '0 0 14px rgba(251,191,36,0.3)' : 'none',
                  }}>
                    {u.name.split(' ').map((n: string) => n[0]).slice(0, 2).join('')}
                  </div>

                  {/* Info + bar */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '7px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: isFirst ? '#fbbf24' : '#e2e8f0' }}>
                          {u.name.split(' ')[0]}
                        </span>
                        <span style={{ fontSize: '10px', color: '#334155', background: 'rgba(255,255,255,0.04)', padding: '2px 7px', borderRadius: '4px', fontWeight: 500 }}>
                          {u.active} no funil
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '3px' }}>
                        <span style={{ fontSize: '18px', fontWeight: 900, color: rowColor, fontFamily: "'JetBrains Mono', monospace", lineHeight: 1, textShadow: u.accepted > 0 ? `0 0 12px ${rowColor}60` : 'none' }}>
                          {u.accepted}
                        </span>
                        <span style={{ fontSize: '10px', color: '#475569' }}>pts</span>
                      </div>
                    </div>
                    {/* Bar */}
                    <div style={{ height: '5px', borderRadius: '3px', background: 'rgba(255,255,255,0.05)', overflow: 'hidden', position: 'relative' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 1, delay: 0.6 + i * 0.07, ease: [0.16, 1, 0.3, 1] }}
                        style={{
                          height: '100%', borderRadius: '3px', position: 'relative',
                          background: i === 0 && u.accepted > 0
                            ? 'linear-gradient(90deg, #b45309, #fbbf24, #fde68a)'
                            : i === 1 && u.accepted > 0
                            ? 'linear-gradient(90deg, #64748b, #94a3b8)'
                            : i === 2 && u.accepted > 0
                            ? 'linear-gradient(90deg, #c2410c, #fb923c)'
                            : 'linear-gradient(90deg, #1E782A, #22c55e)',
                        }}
                      >
                        {/* Shimmer */}
                        {u.accepted > 0 && (
                          <motion.div
                            animate={{ x: ['-100%', '200%'] }}
                            transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 2, ease: 'easeInOut' }}
                            style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)', borderRadius: '3px' }}
                          />
                        )}
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
        {/* Funnel donut */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          style={{
            background: 'rgba(18, 18, 31, 0.8)',
            border: '1px solid rgba(30, 120, 42, 0.12)',
            borderRadius: '16px',
            padding: '24px',
          }}
        >
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#e2e8f0', marginBottom: '16px' }}>
            Distribuição por Etapa
          </h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={funnelData}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={70}
                dataKey="value"
                stroke="none"
              >
                {funnelData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [value, name]}
                contentStyle={customTooltipStyle}
              />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '8px' }}>
            {funnelData.map((item) => (
              <div key={item.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: item.color }} />
                  <span style={{ fontSize: '11px', color: '#64748b' }}>{item.name}</span>
                </div>
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#94a3b8', fontFamily: "'JetBrains Mono', monospace" }}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Hot leads */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.45 }}
          style={{
            background: 'rgba(18, 18, 31, 0.8)',
            border: '1px solid rgba(30, 120, 42, 0.12)',
            borderRadius: '16px',
            padding: '24px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Flame size={16} color="#f87171" />
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#e2e8f0', margin: 0 }}>
              Leads Quentes
            </h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {hotLeads.map((lead, i) => (
              <motion.div
                key={lead.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.05 }}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.04)',
                }}
              >
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 500, color: '#cbd5e1' }}>{lead.name}</div>
                  <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>{lead.company}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#22c55e', fontFamily: "'JetBrains Mono', monospace" }}>
                    R${' '}{lead.value.toLocaleString('pt-BR')}
                  </div>
                  <Badge variant={lead.stage} size="sm">{stageLabel[lead.stage]}</Badge>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Activity feed */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
          style={{
            background: 'rgba(18, 18, 31, 0.8)',
            border: '1px solid rgba(30, 120, 42, 0.12)',
            borderRadius: '16px',
            padding: '24px',
          }}
        >
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#e2e8f0', marginBottom: '8px' }}>
            Atividade Recente
          </h3>
          <ActivityFeed activities={activities.slice(0, 6)} />
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardPage;
