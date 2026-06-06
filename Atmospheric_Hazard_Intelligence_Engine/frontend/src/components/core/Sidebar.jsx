import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../App';

const NAV_LINKS = [
  {
    to: '/',
    label: 'Dashboard',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
        <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
      </svg>
    ),
  },
  {
    to: '/analysis',
    label: 'Analysis',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
      </svg>
    ),
  },
  {
    to: '/report',
    label: 'Report',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
        <polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
  },
  {
    to: '/security',
    label: 'Security',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        <path d="M12 8v4"/><path d="M12 16h.01"/>
      </svg>
    ),
  },
];

export default function Sidebar({ onCollapse }) {
  const [collapsed, setCollapsed] = useState(false);
  const { user, onLogout } = useAuth();

  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    if (onCollapse) onCollapse(next);
  };

  const W = collapsed ? 64 : 240;

  // Get initials from name or email
  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : (user?.email || 'U').slice(0, 2).toUpperCase();

  return (
    <aside style={{
      width: `${W}px`,
      minHeight: '100vh',
      position: 'fixed',
      left: 0,
      top: 0,
      zIndex: 50,
      background: 'var(--sidebar-bg)',
      borderRight: '1px solid var(--sidebar-border)',
      display: 'flex',
      flexDirection: 'column',
      transition: 'width 0.3s cubic-bezier(0.4,0,0.2,1)',
      overflow: 'hidden',
    }}>

      {/* Toggle Button */}
      <button
        onClick={toggle}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        style={{
          position: 'absolute',
          right: '-13px',
          top: '28px',
          width: '26px',
          height: '26px',
          borderRadius: '50%',
          background: 'var(--sidebar-bg)',
          border: '1px solid var(--sidebar-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          zIndex: 60,
          color: 'rgba(255,255,255,0.4)',
          fontSize: '14px',
          fontWeight: 700,
          transition: 'all 0.2s',
          boxShadow: '0 2px 8px rgba(0,0,0,0.5)',
        }}
        onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#374151'; }}
        onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.4)'; e.currentTarget.style.borderColor = 'var(--sidebar-border)'; }}
      >
        {collapsed ? '›' : '‹'}
      </button>

      {/* Logo */}
      <div style={{
        padding: collapsed ? '20px 14px' : '20px',
        borderBottom: '1px solid var(--sidebar-border)',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        minHeight: '72px',
      }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
          background: 'linear-gradient(135deg, #10b981, #059669)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontWeight: 800, fontSize: '15px',
          boxShadow: '0 4px 12px rgba(16,185,129,0.3)',
        }}>A</div>
        {!collapsed && (
          <div>
            <div style={{ color: '#fff', fontWeight: 800, fontSize: '15px', letterSpacing: '1px', whiteSpace: 'nowrap' }}>AHIE</div>
            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '9px', letterSpacing: '0.5px', marginTop: '1px', whiteSpace: 'nowrap' }}>Intelligence Engine</div>
          </div>
        )}
      </div>

      {/* Nav Section Label */}
      {!collapsed && (
        <div style={{
          padding: '20px 20px 8px',
          color: 'rgba(255,255,255,0.2)',
          fontSize: '9px', fontWeight: 700,
          letterSpacing: '2px', textTransform: 'uppercase',
          flexShrink: 0,
        }}>
          Navigation
        </div>
      )}

      {/* Nav Links */}
      <nav style={{
        flex: 1,
        padding: collapsed ? '12px 8px' : '4px 10px',
        display: 'flex',
        flexDirection: 'column',
        gap: '3px',
        overflowY: 'auto',
      }}>
        {NAV_LINKS.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            title={collapsed ? link.label : ''}
            style={{ textDecoration: 'none' }}
          >
            {({ isActive }) => (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: collapsed ? 0 : '10px',
                justifyContent: collapsed ? 'center' : 'flex-start',
                padding: collapsed ? '11px 0' : '10px 12px',
                borderRadius: '10px',
                background: isActive ? 'rgba(16,185,129,0.12)' : 'transparent',
                border: `1px solid ${isActive ? 'rgba(16,185,129,0.25)' : 'transparent'}`,
                color: isActive ? '#10b981' : 'rgba(255,255,255,0.45)',
                fontSize: '13px',
                fontWeight: isActive ? 600 : 500,
                cursor: 'pointer',
                transition: 'all 0.15s',
                position: 'relative',
              }}
                onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.color = '#fff'; } }}
                onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.45)'; } }}
              >
                {isActive && (
                  <div style={{
                    position: 'absolute', left: 0, top: '50%',
                    transform: 'translateY(-50%)',
                    width: '3px', height: '18px',
                    background: '#10b981', borderRadius: '0 3px 3px 0',
                  }} />
                )}
                <span style={{ flexShrink: 0, display: 'flex' }}>{link.icon}</span>
                {!collapsed && <span style={{ flex: 1, whiteSpace: 'nowrap' }}>{link.label}</span>}
                {!collapsed && !isActive && (
                  <span style={{ fontSize: '12px', opacity: 0.3 }}>›</span>
                )}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom: User Profile + Logout */}
      <div style={{
        borderTop: '1px solid var(--sidebar-border)',
        flexShrink: 0,
        padding: collapsed ? '12px 8px' : '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
      }}>
        {/* User row */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: collapsed ? 0 : '10px',
          justifyContent: collapsed ? 'center' : 'flex-start',
          padding: '8px',
          borderRadius: '10px',
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid var(--sidebar-border)',
        }}>
          {/* Avatar circle */}
          <div style={{
            width: '34px', height: '34px', borderRadius: '50%', flexShrink: 0,
            background: 'linear-gradient(135deg, #10b981, #3b82f6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 800, fontSize: '12px',
          }}>{initials}</div>
          {!collapsed && (
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{
                color: '#fff', fontSize: '13px', fontWeight: 600,
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}>{user?.name || 'Admin'}</div>
              <div style={{
                color: 'rgba(255,255,255,0.3)', fontSize: '10px',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}>{user?.role || 'Analyst'}</div>
            </div>
          )}
        </div>

        {/* Logout button */}
        <button
          onClick={onLogout}
          title="Logout"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: collapsed ? 0 : '8px',
            justifyContent: collapsed ? 'center' : 'flex-start',
            padding: collapsed ? '10px' : '9px 12px',
            borderRadius: '10px',
            background: 'transparent',
            border: '1px solid transparent',
            cursor: 'pointer',
            color: 'rgba(255,255,255,0.3)',
            fontSize: '13px',
            fontWeight: 500,
            width: '100%',
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(239,68,68,0.08)';
            e.currentTarget.style.borderColor = 'rgba(239,68,68,0.2)';
            e.currentTarget.style.color = '#ef4444';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.borderColor = 'transparent';
            e.currentTarget.style.color = 'rgba(255,255,255,0.3)';
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}