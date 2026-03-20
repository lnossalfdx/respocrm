import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Bell, ChevronDown, Settings, LogOut } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useAppStore } from '../../store/appStore';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/funil': 'Funil de Vendas',
  '/leads': 'Leads & Clientes',
  '/projetos': 'Projetos',
  '/financeiro': 'Financeiro',
  '/agendamentos': 'Agendamentos',
  '/configuracoes': 'Configurações',
};

export const Header: React.FC = () => {
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const { sidebarCollapsed } = useAppStore();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const pageTitle = pageTitles[location.pathname] || 'Dashboard';
  const sidebarWidth = sidebarCollapsed ? 72 : 260;

  const notifications = [
    { id: 1, text: 'João Silva avançou para Negociação', time: '5 min atrás', unread: true },
    { id: 2, text: 'Pagamento recebido: R$ 4.200', time: '1h atrás', unread: true },
    { id: 3, text: 'Novo lead: Fábio Ramos (Ramos Solar)', time: '3h atrás', unread: false },
    { id: 4, text: 'Reunião em 30 minutos: Kickoff Barbosa', time: '4h atrás', unread: false },
  ];

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <motion.header
      animate={{ left: sidebarWidth }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        height: '64px',
        background: 'rgba(13, 13, 26, 0.9)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(30, 120, 42, 0.12)',
        zIndex: 90,
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        gap: '16px',
      }}
    >
      {/* Page title + breadcrumb */}
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '10px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1px' }}>
          Responsyva CRM
        </div>
        <h1
          style={{
            fontSize: '16px',
            fontWeight: 600,
            color: '#e2e8f0',
            margin: 0,
          }}
        >
          {pageTitle}
        </h1>
      </div>

      {/* Search */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: '#12121F',
          border: '1px solid rgba(30, 120, 42, 0.15)',
          borderRadius: '10px',
          padding: '8px 14px',
          width: '240px',
        }}
      >
        <Search size={15} color="#475569" />
        <input
          placeholder="Buscar..."
          style={{
            background: 'none',
            border: 'none',
            outline: 'none',
            color: '#94a3b8',
            fontSize: '13px',
            width: '100%',
            fontFamily: "'Space Grotesk', sans-serif",
          }}
        />
      </div>

      {/* Notifications */}
      <div style={{ position: 'relative' }}>
        <button
          onClick={() => {
            setNotifOpen((v) => !v);
            setUserMenuOpen(false);
          }}
          style={{
            position: 'relative',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '10px',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: '#94a3b8',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.08)';
            (e.currentTarget as HTMLElement).style.color = '#e2e8f0';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)';
            (e.currentTarget as HTMLElement).style.color = '#94a3b8';
          }}
        >
          <Bell size={17} />
          {unreadCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: '6px',
                right: '6px',
                width: '8px',
                height: '8px',
                background: '#22c55e',
                borderRadius: '50%',
                border: '1.5px solid #0D0D1A',
                boxShadow: '0 0 6px rgba(34,197,94,0.5)',
              }}
            />
          )}
        </button>

        <AnimatePresence>
          {notifOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -8 }}
              transition={{ duration: 0.15 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: '320px',
                background: '#12121F',
                border: '1px solid rgba(30, 120, 42, 0.2)',
                borderRadius: '12px',
                boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                overflow: 'hidden',
                zIndex: 200,
              }}
            >
              <div
                style={{
                  padding: '14px 16px',
                  borderBottom: '1px solid rgba(30,120,42,0.1)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontSize: '14px', fontWeight: 600, color: '#e2e8f0' }}>Notificações</span>
                <span style={{ fontSize: '11px', color: '#22c55e' }}>{unreadCount} novas</span>
              </div>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                    background: n.unread ? 'rgba(34,197,94,0.04)' : 'transparent',
                    display: 'flex',
                    gap: '10px',
                    alignItems: 'flex-start',
                    cursor: 'pointer',
                    transition: 'background 0.2s',
                  }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.03)')}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = n.unread ? 'rgba(34,197,94,0.04)' : 'transparent')}
                >
                  {n.unread && (
                    <div
                      style={{
                        width: '7px',
                        height: '7px',
                        borderRadius: '50%',
                        background: '#22c55e',
                        marginTop: '5px',
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '13px', color: '#e2e8f0', marginBottom: '3px' }}>{n.text}</div>
                    <div style={{ fontSize: '11px', color: '#475569' }}>{n.time}</div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* User menu */}
      <div style={{ position: 'relative' }}>
        <button
          onClick={() => {
            setUserMenuOpen((v) => !v);
            setNotifOpen(false);
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '10px',
            padding: '6px 10px 6px 6px',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.07)')}
          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)')}
        >
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #1E782A, #22c55e)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '11px',
              fontWeight: 700,
              color: 'white',
              flexShrink: 0,
            }}
          >
            {user?.name.split(' ').map((n) => n[0]).slice(0, 2).join('') || 'U'}
          </div>
          <span style={{ fontSize: '13px', fontWeight: 500, color: '#e2e8f0' }}>
            {user?.name.split(' ')[0] || 'Usuário'}
          </span>
          <ChevronDown size={14} color="#64748b" />
        </button>

        <AnimatePresence>
          {userMenuOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -8 }}
              transition={{ duration: 0.15 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: '200px',
                background: '#12121F',
                border: '1px solid rgba(30, 120, 42, 0.2)',
                borderRadius: '12px',
                boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                overflow: 'hidden',
                zIndex: 200,
              }}
            >
              <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(30,120,42,0.1)' }}>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#e2e8f0' }}>{user?.name}</div>
                <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>{user?.email}</div>
              </div>
              {[
                { icon: <Settings size={14} />, label: 'Configurações', action: () => {} },
                { icon: <LogOut size={14} />, label: 'Sair', action: logout, danger: true },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => { item.action(); setUserMenuOpen(false); }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    width: '100%',
                    padding: '10px 16px',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: (item as { danger?: boolean }).danger ? '#f87171' : '#94a3b8',
                    fontSize: '13px',
                    fontFamily: "'Space Grotesk', sans-serif",
                    transition: 'all 0.2s',
                    textAlign: 'left',
                  }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)')}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = 'transparent')}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Click outside to close menus */}
      {(userMenuOpen || notifOpen) && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 150 }}
          onClick={() => { setUserMenuOpen(false); setNotifOpen(false); }}
        />
      )}
    </motion.header>
  );
};

export default Header;
