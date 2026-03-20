import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowRight, TrendingUp, Users, DollarSign, Zap } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

/* ── floating orb helper ── */
interface Orb { id: number; x: string; y: string; size: number; color: string; duration: number; delay: number }
const makeOrbs = (): Orb[] =>
  Array.from({ length: 6 }, (_, i) => ({
    id: i,
    x: `${10 + i * 16}%`,
    y: `${15 + (i % 3) * 28}%`,
    size: 180 + i * 40,
    color: i % 2 === 0 ? 'rgba(34,197,94,0.06)' : 'rgba(99,102,241,0.05)',
    duration: 8 + i * 2,
    delay: i * 1.2,
  }));

/* ── stats shown on the left panel ── */
const stats = [
  { icon: <TrendingUp size={16} />, label: 'Taxa de conversão', value: '+34%', color: '#22c55e' },
  { icon: <Users size={16} />, label: 'Leads gerenciados', value: '12.4k', color: '#60a5fa' },
  { icon: <DollarSign size={16} />, label: 'Receita gerada', value: 'R$2.1M', color: '#fbbf24' },
  { icon: <Zap size={16} />, label: 'Automações ativas', value: '380+', color: '#c084fc' },
];

/* ── animated number counter ── */
const Counter: React.FC<{ value: string; color: string }> = ({ value, color }) => (
  <motion.span
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    style={{ color, fontWeight: 800, fontSize: '18px', fontFamily: "'JetBrains Mono', monospace" }}
  >
    {value}
  </motion.span>
);

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('admin@responsyva.com');
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [orbs] = useState(makeOrbs);
  const { login, isLoading, loginError, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useTransform(mouseY, [-300, 300], [4, -4]);
  const rotateY = useTransform(mouseX, [-300, 300], [-4, 4]);

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set(e.clientX - rect.left - rect.width / 2);
    mouseY.set(e.clientY - rect.top - rect.height / 2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await login(email, password);
    if (ok) navigate('/dashboard', { replace: true });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      style={{
        minHeight: '100vh',
        background: '#05050f',
        display: 'flex',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* ── aurora background ── */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute', top: '-20%', left: '-10%',
            width: '70%', height: '70%', borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(34,197,94,0.12) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
          style={{
            position: 'absolute', bottom: '-15%', right: '-5%',
            width: '60%', height: '60%', borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(99,102,241,0.1) 0%, transparent 70%)',
            filter: 'blur(80px)',
          }}
        />
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -20, 0], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 6 }}
          style={{
            position: 'absolute', top: '40%', left: '40%',
            width: '40%', height: '40%', borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(251,191,36,0.06) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />

        {/* grid */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `
            linear-gradient(rgba(34,197,94,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(34,197,94,0.03) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }} />

        {/* floating orbs */}
        {orbs.map((o) => (
          <motion.div
            key={o.id}
            animate={{ y: [0, -24, 0], opacity: [0.4, 0.7, 0.4] }}
            transition={{ duration: o.duration, repeat: Infinity, delay: o.delay, ease: 'easeInOut' }}
            style={{
              position: 'absolute', left: o.x, top: o.y,
              width: o.size, height: o.size, borderRadius: '50%',
              background: `radial-gradient(circle, ${o.color} 0%, transparent 70%)`,
              pointerEvents: 'none',
            }}
          />
        ))}
      </div>

      {/* ── LEFT PANEL ── */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '60px 64px',
          position: 'relative',
          zIndex: 10,
          borderRight: '1px solid rgba(255,255,255,0.04)',
        }}
        className="login-left-panel"
      >
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '64px' }}
        >
          <motion.div
            animate={{ boxShadow: ['0 0 20px rgba(34,197,94,0.3)', '0 0 40px rgba(34,197,94,0.6)', '0 0 20px rgba(34,197,94,0.3)'] }}
            transition={{ duration: 3, repeat: Infinity }}
            style={{ borderRadius: '14px' }}
          >
            <img
              src="/logo.png"
              alt="Responsyva"
              style={{ width: '44px', height: '44px', objectFit: 'contain', display: 'block', borderRadius: '12px' }}
            />
          </motion.div>
          <div>
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#f1f5f9', letterSpacing: '-0.03em' }}>
              RESPONSYVA
            </div>
            <div style={{ fontSize: '11px', color: '#475569', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 500 }}>
              CRM Platform
            </div>
          </div>
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          style={{ marginBottom: '48px' }}
        >
          <h1 style={{
            fontSize: '52px',
            fontWeight: 900,
            color: '#f1f5f9',
            lineHeight: 1.05,
            letterSpacing: '-0.04em',
            margin: '0 0 20px',
          }}>
            Transforme{' '}
            <span style={{
              background: 'linear-gradient(135deg, #22c55e, #4ade80)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              conversa
            </span>
            <br />
            em{' '}
            <span style={{
              background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              faturamento
            </span>
          </h1>
          <p style={{ fontSize: '16px', color: '#64748b', lineHeight: 1.6, margin: 0, maxWidth: '400px' }}>
            Gerencie seus leads, projetos e equipe em um só lugar.
            CRM completo para agências e times de alta performance.
          </p>
        </motion.div>

        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', maxWidth: '440px' }}>
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 + i * 0.08 }}
              whileHover={{ scale: 1.02, borderColor: `${s.color}40` }}
              style={{
                padding: '16px 18px',
                borderRadius: '14px',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.06)',
                backdropFilter: 'blur(10px)',
                cursor: 'default',
                transition: 'border-color 0.3s',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: s.color }}>
                {s.icon}
                <span style={{ fontSize: '11px', color: '#475569', fontWeight: 500 }}>{s.label}</span>
              </div>
              <Counter value={s.value} color={s.color} />
            </motion.div>
          ))}
        </div>

        {/* Bottom tag */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          style={{
            marginTop: '48px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <motion.div
            animate={{ opacity: [1, 0.4, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e' }}
          />
          <span style={{ fontSize: '12px', color: '#334155' }}>
            Sistema seguro com criptografia ponta a ponta
          </span>
        </motion.div>
      </motion.div>

      {/* ── RIGHT PANEL ── */}
      <div
        style={{
          width: '560px',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '48px 56px',
          position: 'relative',
          zIndex: 10,
        }}
        className="login-right-panel"
      >
        <motion.div
          style={{ rotateX, rotateY, width: '100%' }}
          transition={{ type: 'spring', stiffness: 200, damping: 30 }}
        >
          <motion.div
            initial={{ opacity: 0, x: 40, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
            style={{
              background: 'rgba(10,10,22,0.85)',
              backdropFilter: 'blur(40px)',
              WebkitBackdropFilter: 'blur(40px)',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '28px',
              padding: '52px 48px',
              boxShadow: '0 40px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(34,197,94,0.06), inset 0 1px 0 rgba(255,255,255,0.05)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Card inner glow top */}
            <div style={{
              position: 'absolute', top: 0, left: '20%', right: '20%', height: '1px',
              background: 'linear-gradient(90deg, transparent, rgba(34,197,94,0.4), transparent)',
            }} />

            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              style={{ marginBottom: '36px' }}
            >
              <h2 style={{
                fontSize: '26px',
                fontWeight: 800,
                color: '#f1f5f9',
                margin: '0 0 8px',
                letterSpacing: '-0.03em',
              }}>
                Bem-vindo de volta
              </h2>
              <p style={{ fontSize: '14px', color: '#475569', margin: 0 }}>
                Entre com suas credenciais para continuar
              </p>
            </motion.div>

            {/* Form */}
            <motion.form
              onSubmit={handleSubmit}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
            >
              {/* Email */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#64748b', letterSpacing: '0.02em' }}>
                  Endereço de Email
                </label>
                <motion.div
                  animate={focusedField === 'email' ? {
                    boxShadow: '0 0 0 3px rgba(34,197,94,0.15), 0 0 20px rgba(34,197,94,0.08)',
                  } : { boxShadow: '0 0 0 0px transparent' }}
                  style={{
                    position: 'relative',
                    borderRadius: '12px',
                    transition: 'box-shadow 0.3s',
                  }}
                >
                  <Mail
                    size={15}
                    color={focusedField === 'email' ? '#22c55e' : '#334155'}
                    style={{
                      position: 'absolute', left: '14px', top: '50%',
                      transform: 'translateY(-50%)', pointerEvents: 'none',
                      transition: 'color 0.2s',
                    }}
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="seu@email.com"
                    required
                    style={{
                      width: '100%',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      paddingTop: '13px',
                      paddingBottom: '13px',
                      borderRadius: '12px',
                      border: focusedField === 'email'
                        ? '1px solid rgba(34,197,94,0.5)'
                        : '1px solid rgba(255,255,255,0.07)',
                      background: 'rgba(255,255,255,0.03)',
                      color: '#e2e8f0',
                      fontSize: '14px',
                      outline: 'none',
                      boxSizing: 'border-box',
                      fontFamily: "'Space Grotesk', sans-serif",
                      transition: 'border-color 0.2s, background 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      if (focusedField !== 'email')
                        (e.currentTarget as HTMLInputElement).style.background = 'rgba(255,255,255,0.05)';
                    }}
                    onMouseLeave={(e) => {
                      if (focusedField !== 'email')
                        (e.currentTarget as HTMLInputElement).style.background = 'rgba(255,255,255,0.03)';
                    }}
                  />
                </motion.div>
              </div>

              {/* Password */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#64748b', letterSpacing: '0.02em' }}>
                  Senha
                </label>
                <motion.div
                  animate={focusedField === 'password' ? {
                    boxShadow: '0 0 0 3px rgba(34,197,94,0.15), 0 0 20px rgba(34,197,94,0.08)',
                  } : { boxShadow: '0 0 0 0px transparent' }}
                  style={{ position: 'relative', borderRadius: '12px' }}
                >
                  <Lock
                    size={15}
                    color={focusedField === 'password' ? '#22c55e' : '#334155'}
                    style={{
                      position: 'absolute', left: '14px', top: '50%',
                      transform: 'translateY(-50%)', pointerEvents: 'none',
                      transition: 'color 0.2s',
                    }}
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="••••••••"
                    required
                    style={{
                      width: '100%',
                      paddingLeft: '42px',
                      paddingRight: '48px',
                      paddingTop: '13px',
                      paddingBottom: '13px',
                      borderRadius: '12px',
                      border: focusedField === 'password'
                        ? '1px solid rgba(34,197,94,0.5)'
                        : '1px solid rgba(255,255,255,0.07)',
                      background: 'rgba(255,255,255,0.03)',
                      color: '#e2e8f0',
                      fontSize: '14px',
                      outline: 'none',
                      boxSizing: 'border-box',
                      fontFamily: "'Space Grotesk', sans-serif",
                      transition: 'border-color 0.2s, background 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      if (focusedField !== 'password')
                        (e.currentTarget as HTMLInputElement).style.background = 'rgba(255,255,255,0.05)';
                    }}
                    onMouseLeave={(e) => {
                      if (focusedField !== 'password')
                        (e.currentTarget as HTMLInputElement).style.background = 'rgba(255,255,255,0.03)';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    style={{
                      position: 'absolute', right: '14px', top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: '#334155', padding: '4px', display: 'flex',
                      alignItems: 'center', transition: 'color 0.2s',
                    }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = '#22c55e')}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = '#334155')}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </motion.div>
              </div>

              {/* Error */}
              <AnimatePresence>
                {loginError && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    style={{
                      padding: '12px 16px',
                      borderRadius: '10px',
                      background: 'rgba(239,68,68,0.08)',
                      border: '1px solid rgba(239,68,68,0.25)',
                      color: '#f87171',
                      fontSize: '13px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#f87171', flexShrink: 0 }} />
                    {loginError}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit */}
              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={!isLoading ? {
                  scale: 1.01,
                  boxShadow: '0 0 30px rgba(34,197,94,0.4), 0 8px 30px rgba(0,0,0,0.3)',
                } : {}}
                whileTap={!isLoading ? { scale: 0.98 } : {}}
                style={{
                  width: '100%',
                  padding: '15px',
                  marginTop: '4px',
                  borderRadius: '14px',
                  background: isLoading
                    ? 'rgba(30,120,42,0.5)'
                    : 'linear-gradient(135deg, #1a6b28 0%, #22c55e 50%, #4ade80 100%)',
                  color: 'white',
                  border: 'none',
                  fontSize: '15px',
                  fontWeight: 700,
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  fontFamily: "'Space Grotesk', sans-serif",
                  letterSpacing: '0.01em',
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'background 0.3s',
                  boxShadow: isLoading ? 'none' : '0 4px 20px rgba(34,197,94,0.2)',
                }}
              >
                {/* shimmer on button */}
                {!isLoading && (
                  <motion.div
                    animate={{ x: ['-150%', '200%'] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1 }}
                    style={{
                      position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                      background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)',
                      width: '60%',
                      pointerEvents: 'none',
                    }}
                  />
                )}
                {isLoading ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                      style={{
                        width: '18px', height: '18px', borderRadius: '50%',
                        border: '2px solid rgba(255,255,255,0.3)',
                        borderTop: '2px solid white',
                      }}
                    />
                    Entrando...
                  </>
                ) : (
                  <>
                    Entrar na plataforma
                    <ArrowRight size={16} />
                  </>
                )}
              </motion.button>
            </motion.form>

            {/* Footer */}
            <p style={{
              textAlign: 'center', fontSize: '11px',
              color: '#1e293b', marginTop: '32px', marginBottom: 0,
            }}>
              © 2026 Responsyva · Todos os direitos reservados
            </p>
          </motion.div>
        </motion.div>
      </div>

      {/* ── responsive: hide left panel on small screens ── */}
      <style>{`
        @media (max-width: 900px) {
          .login-left-panel { display: none !important; }
          .login-right-panel { width: 100% !important; padding: 24px 20px !important; }
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
