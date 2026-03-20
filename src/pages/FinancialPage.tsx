import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign,
  Clock,
  TrendingUp,
  AlertCircle,
  Search,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Badge } from '../components/ui/Badge';
import { useFinancialStore } from '../store/financialStore';

const statusLabel: Record<string, string> = {
  pago: 'Pago',
  pendente: 'Pendente',
  atrasado: 'Atrasado',
};

const typeLabel: Record<string, string> = {
  unico: 'Único',
  recorrente: 'Recorrente',
};

const cashflowData = [
  { day: '01', receita: 3500, despesas: 1200 },
  { day: '03', receita: 4200, despesas: 800 },
  { day: '05', receita: 2800, despesas: 1500 },
  { day: '07', receita: 4200, despesas: 900 },
  { day: '10', receita: 3500, despesas: 1100 },
  { day: '12', receita: 5500, despesas: 2000 },
  { day: '15', receita: 4200, despesas: 1300 },
  { day: '17', receita: 2800, despesas: 700 },
  { day: '18', receita: 3500, despesas: 1400 },
  { day: '20', receita: 8000, despesas: 2500 },
];

const customTooltipStyle = {
  background: '#12121F',
  border: '1px solid rgba(30,120,42,0.3)',
  borderRadius: '8px',
  color: '#e2e8f0',
  fontSize: '12px',
};

export const FinancialPage: React.FC = () => {
  const records = useFinancialStore((s) => s.records);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const currentMonth = new Date().toISOString().slice(0, 7);
  const [filterMonth, setFilterMonth] = useState(currentMonth);

  const allData = useMemo(() => {
    return records.filter((f) => {
      const q = search.toLowerCase();
      if (q && !f.clientName.toLowerCase().includes(q)) return false;
      if (filterStatus && f.status !== filterStatus) return false;
      if (filterType && f.type !== filterType) return false;
      if (filterMonth && f.month !== filterMonth) return false;
      return true;
    });
  }, [records, search, filterStatus, filterType, filterMonth]);

  const totalPaid = records.filter((f) => f.status === 'pago' && f.month === filterMonth).reduce((s, f) => s + f.value, 0);
  const totalPending = records.filter((f) => f.status === 'pendente' && f.month === filterMonth).reduce((s, f) => s + f.value, 0);
  const activeContracts = records.filter((f) => f.type === 'recorrente' && f.month === filterMonth).length;
  const mrr = records.filter((f) => f.type === 'recorrente' && f.month === filterMonth && f.status === 'pago').reduce((s, f) => s + f.value, 0);

  const months = ['2025-10', '2025-11', '2025-12', '2026-01', '2026-02', '2026-03'];
  const monthLabels: Record<string, string> = {
    '2025-10': 'Out/25',
    '2025-11': 'Nov/25',
    '2025-12': 'Dez/25',
    '2026-01': 'Jan/26',
    '2026-02': 'Fev/26',
    '2026-03': 'Mar/26',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#e2e8f0', margin: 0 }}>Financeiro</h2>
        <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0' }}>Controle de receitas e contratos</p>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        {[
          { label: 'Receita de Março', value: totalPaid, icon: <DollarSign size={20} />, color: '#22c55e', bg: 'rgba(34,197,94,0.12)', trend: 15.3 },
          { label: 'Pendente', value: totalPending, icon: <Clock size={20} />, color: '#fbbf24', bg: 'rgba(234,179,8,0.12)' },
          { label: 'Contratos Ativos', value: activeContracts, icon: <TrendingUp size={20} />, color: '#60a5fa', bg: 'rgba(59,130,246,0.12)', isCount: true },
          { label: 'MRR (Recorrente)', value: mrr, icon: <AlertCircle size={20} />, color: '#c084fc', bg: 'rgba(168,85,247,0.12)' },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            style={{
              background: 'rgba(18,18,31,0.8)',
              border: '1px solid rgba(30,120,42,0.12)',
              borderRadius: '16px',
              padding: '20px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color }}>
                {card.icon}
              </div>
              {card.trend && (
                <span style={{ fontSize: '12px', color: '#22c55e', background: 'rgba(34,197,94,0.1)', padding: '2px 8px', borderRadius: '6px', fontWeight: 600 }}>
                  +{card.trend}%
                </span>
              )}
            </div>
            <div style={{ fontSize: '22px', fontWeight: 700, color: '#e2e8f0', fontFamily: "'JetBrains Mono', monospace", marginBottom: '4px' }}>
              {card.isCount ? card.value : `R$ ${card.value.toLocaleString('pt-BR')}`}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>{card.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Chart + Table */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        {/* Cashflow chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={{
            background: 'rgba(18,18,31,0.8)',
            border: '1px solid rgba(30,120,42,0.12)',
            borderRadius: '16px',
            padding: '24px',
          }}
        >
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#e2e8f0', marginBottom: '20px' }}>
            Fluxo de Caixa — Março 2026
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={cashflowData}>
              <defs>
                <linearGradient id="receitaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="despesasGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f87171" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#f87171" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={customTooltipStyle}
                formatter={(value, name) => [`R$ ${Number(value).toLocaleString('pt-BR')}`, name as string]}
              />
              <Area type="monotone" dataKey="receita" name="Receita" stroke="#22c55e" strokeWidth={2} fill="url(#receitaGrad)" />
              <Area type="monotone" dataKey="despesas" name="Despesas" stroke="#f87171" strokeWidth={2} fill="url(#despesasGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Monthly totals */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          style={{
            background: 'rgba(18,18,31,0.8)',
            border: '1px solid rgba(30,120,42,0.12)',
            borderRadius: '16px',
            padding: '24px',
          }}
        >
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#e2e8f0', marginBottom: '16px' }}>
            Receita por Mês
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {months.reverse().map((month) => {
              const paid = records.filter((f) => f.month === month && f.status === 'pago').reduce((s, f) => s + f.value, 0);
              const maxPaid = 35000;
              const pct = (paid / maxPaid) * 100;
              return (
                <div key={month}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>{monthLabels[month]}</span>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#e2e8f0', fontFamily: "'JetBrains Mono', monospace" }}>
                      R$ {paid.toLocaleString('pt-BR')}
                    </span>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 1, delay: months.indexOf(month) * 0.1 }}
                      style={{ height: '100%', background: 'linear-gradient(90deg, #1E782A, #22c55e)', borderRadius: '3px' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Transactions table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        style={{
          background: 'rgba(18,18,31,0.8)',
          border: '1px solid rgba(30,120,42,0.12)',
          borderRadius: '16px',
          overflow: 'hidden',
        }}
      >
        {/* Filters */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(30,120,42,0.1)', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '180px' }}>
            <Search size={14} color="#475569" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar cliente..."
              className="input-dark"
              style={{ width: '100%', paddingLeft: '32px', paddingRight: '10px', paddingTop: '8px', paddingBottom: '8px', borderRadius: '9px', fontSize: '13px' }}
            />
          </div>
          <select value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} className="input-dark" style={{ borderRadius: '9px', padding: '8px 10px', fontSize: '13px' }}>
            <option value="">Todos os meses</option>
            {months.map((m) => <option key={m} value={m}>{monthLabels[m]}</option>)}
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input-dark" style={{ borderRadius: '9px', padding: '8px 10px', fontSize: '13px' }}>
            <option value="">Status</option>
            <option value="pago">Pago</option>
            <option value="pendente">Pendente</option>
            <option value="atrasado">Atrasado</option>
          </select>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="input-dark" style={{ borderRadius: '9px', padding: '8px 10px', fontSize: '13px' }}>
            <option value="">Tipo</option>
            <option value="unico">Único</option>
            <option value="recorrente">Recorrente</option>
          </select>
        </div>

        {/* Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(30,120,42,0.1)' }}>
              {['Cliente', 'Tipo', 'Valor', 'Vencimento', 'Status'].map((h) => (
                <th key={h} style={{ padding: '12px 20px', fontSize: '11px', fontWeight: 600, color: '#64748b', textAlign: 'left', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {allData.map((item, i) => (
              <motion.tr
                key={item.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.02)')}
                onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = 'transparent')}
              >
                <td style={{ padding: '14px 20px', fontSize: '13px', fontWeight: 500, color: '#e2e8f0' }}>{item.clientName}</td>
                <td style={{ padding: '14px 20px' }}>
                  <span style={{ fontSize: '12px', color: item.type === 'recorrente' ? '#60a5fa' : '#94a3b8', background: item.type === 'recorrente' ? 'rgba(59,130,246,0.1)' : 'rgba(255,255,255,0.04)', padding: '2px 8px', borderRadius: '5px' }}>
                    {typeLabel[item.type]}
                  </span>
                </td>
                <td style={{ padding: '14px 20px', fontSize: '14px', fontWeight: 700, color: '#22c55e', fontFamily: "'JetBrains Mono', monospace" }}>
                  R$ {item.value.toLocaleString('pt-BR')}
                </td>
                <td style={{ padding: '14px 20px', fontSize: '12px', color: '#64748b' }}>
                  {new Date(item.dueDate).toLocaleDateString('pt-BR')}
                </td>
                <td style={{ padding: '14px 20px' }}>
                  <Badge variant={item.status} dot size="sm">{statusLabel[item.status]}</Badge>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>

        {allData.length === 0 && (
          <div style={{ padding: '40px', textAlign: 'center', color: '#475569', fontSize: '13px' }}>
            Nenhum registro encontrado
          </div>
        )}

        {/* Total row */}
        <div style={{ padding: '14px 20px', borderTop: '1px solid rgba(30,120,42,0.1)', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '13px', color: '#64748b' }}>Total filtrado:</span>
          <span style={{ fontSize: '16px', fontWeight: 700, color: '#22c55e', fontFamily: "'JetBrains Mono', monospace" }}>
            R$ {allData.reduce((s, f) => s + f.value, 0).toLocaleString('pt-BR')}
          </span>
        </div>
      </motion.div>
    </div>
  );
};

export default FinancialPage;
