import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  GitBranch,
  Users,
  FolderKanban,
  DollarSign,
  CalendarDays,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { useAuthStore } from '../../store/authStore';

interface NavItem {
  label: string;
  icon: React.ReactNode;
  path: string;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/dashboard' },
  { label: 'Funil de Vendas', icon: <GitBranch size={20} />, path: '/funil' },
  { label: 'Leads & Clientes', icon: <Users size={20} />, path: '/leads' },
  { label: 'Projetos', icon: <FolderKanban size={20} />, path: '/projetos' },
  { label: 'Financeiro', icon: <DollarSign size={20} />, path: '/financeiro' },
  { label: 'Agendamentos', icon: <CalendarDays size={20} />, path: '/agendamentos' },
  { label: 'Configurações', icon: <Settings size={20} />, path: '/configuracoes' },
];

const roleLabels: Record<string, string> = {
  admin: 'Administrador',
  vendedor: 'Vendedor',
  operacao: 'Operações',
};

export const Sidebar: React.FC = () => {
  const { sidebarCollapsed, toggleSidebar } = useAppStore();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const width = sidebarCollapsed ? 72 : 260;

  return (
    <motion.aside
      animate={{ width }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      style={{
        background: '#0D0D1A',
        borderRight: '1px solid rgba(30, 120, 42, 0.15)',
        height: '100vh',
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 100,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: '20px 16px',
          borderBottom: '1px solid rgba(30, 120, 42, 0.1)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          minHeight: '64px',
          flexShrink: 0,
        }}
      >
        {/* Logo image */}
        <img
          src="/logo.png"
          alt="Responsyva"
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            objectFit: 'contain',
            flexShrink: 0,
            filter: 'drop-shadow(0 0 8px rgba(34, 197, 94, 0.4))',
          }}
        />

        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}
            >
              <div
                style={{
                  fontSize: '16px',
                  fontWeight: 700,
                  color: '#e2e8f0',
                  letterSpacing: '-0.02em',
                  textShadow: '0 0 20px rgba(34, 197, 94, 0.2)',
                }}
              >
                RESPONSYVA
              </div>
              <div style={{ fontSize: '10px', color: '#475569', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                CRM
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, padding: '12px 8px', overflowY: 'auto', overflowX: 'hidden' }}>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;

          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              title={sidebarCollapsed ? item.label : undefined}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                width: '100%',
                padding: sidebarCollapsed ? '10px' : '10px 12px',
                marginBottom: '2px',
                borderRadius: '10px',
                border: 'none',
                cursor: 'pointer',
                background: isActive ? 'rgba(30, 120, 42, 0.15)' : 'transparent',
                color: isActive ? '#22c55e' : '#64748b',
                fontSize: '14px',
                fontWeight: isActive ? 600 : 400,
                textAlign: 'left',
                transition: 'all 0.2s ease',
                position: 'relative',
                justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                fontFamily: "'Space Grotesk', sans-serif",
                borderLeft: isActive ? '3px solid #22c55e' : '3px solid transparent',
                paddingLeft: sidebarCollapsed ? undefined : isActive ? '9px' : '12px',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)';
                  (e.currentTarget as HTMLElement).style.color = '#94a3b8';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.background = 'transparent';
                  (e.currentTarget as HTMLElement).style.color = '#64748b';
                }
              }}
            >
              <span style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>
                {item.icon}
              </span>

              <AnimatePresence>
                {!sidebarCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.2 }}
                    style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div
        style={{
          padding: '12px 8px',
          borderTop: '1px solid rgba(30, 120, 42, 0.1)',
          flexShrink: 0,
        }}
      >
        {/* User info */}
        {user && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px',
              borderRadius: '10px',
              marginBottom: '6px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #1E782A, #22c55e)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 700,
                color: 'white',
                flexShrink: 0,
              }}
            >
              {user.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
            </div>

            <AnimatePresence>
              {!sidebarCollapsed && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  style={{ overflow: 'hidden', flex: 1, minWidth: 0 }}
                >
                  <div
                    style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#e2e8f0',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {user.name.split(' ')[0]}
                  </div>
                  <div
                    style={{
                      fontSize: '11px',
                      color: '#475569',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {roleLabels[user.role] || user.role}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Logout */}
        <button
          onClick={logout}
          title={sidebarCollapsed ? 'Sair' : undefined}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            width: '100%',
            padding: '9px 10px',
            borderRadius: '9px',
            border: 'none',
            background: 'transparent',
            color: '#64748b',
            cursor: 'pointer',
            fontSize: '13px',
            transition: 'all 0.2s',
            fontFamily: "'Space Grotesk', sans-serif",
            justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.08)';
            (e.currentTarget as HTMLElement).style.color = '#f87171';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'transparent';
            (e.currentTarget as HTMLElement).style.color = '#64748b';
          }}
        >
          <LogOut size={16} style={{ flexShrink: 0 }} />
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}
              >
                Sair
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {/* Collapse toggle */}
        <button
          onClick={toggleSidebar}
          title={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            width: '100%',
            padding: '9px 10px',
            borderRadius: '9px',
            border: 'none',
            background: 'transparent',
            color: '#475569',
            cursor: 'pointer',
            fontSize: '13px',
            transition: 'all 0.2s',
            fontFamily: "'Space Grotesk', sans-serif",
            justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)';
            (e.currentTarget as HTMLElement).style.color = '#64748b';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'transparent';
            (e.currentTarget as HTMLElement).style.color = '#475569';
          }}
        >
          {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}
              >
                Recolher menu
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
