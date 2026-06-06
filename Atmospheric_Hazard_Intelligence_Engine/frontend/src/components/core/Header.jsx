import { useState, useEffect } from 'react';
import { useAuth, useTheme } from '../../App';

const DB_NAME = 'AHIE_DB';

function useSessionTimer(loginTimeISO) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!loginTimeISO) return;
    const loginMs = new Date(loginTimeISO).getTime();

    const tick = () => {
      const diff = Math.floor((Date.now() - loginMs) / 1000);
      setElapsed(diff > 0 ? diff : 0);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [loginTimeISO]);

  const h = Math.floor(elapsed / 3600);
  const m = Math.floor((elapsed % 3600) / 60);
  const s = elapsed % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/** Sun icon SVG */
function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5"/>
      <line x1="12" y1="1" x2="12" y2="3"/>
      <line x1="12" y1="21" x2="12" y2="23"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
      <line x1="1" y1="12" x2="3" y2="12"/>
      <line x1="21" y1="12" x2="23" y2="12"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>
  );
}

/** Moon icon SVG */
function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>
  );
}

export default function Header() {
  const { user, onLogout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const sessionTime = useSessionTimer(user?.loginTime);
  const isDark = theme === 'dark';

  return (
    <header style={{
      width: '100%',
      height: '56px',
      background: 'var(--header-bg)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--header-border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 28px',
      boxSizing: 'border-box',
    }}>

      {/* Left: DB Name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: 'rgba(16,185,129,0.08)',
          border: '1px solid rgba(16,185,129,0.2)',
          borderRadius: '8px',
          padding: '5px 12px',
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="12" cy="5" rx="9" ry="3"/>
            <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
            <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
          </svg>
          <span style={{ color: '#10b981', fontSize: '12px', fontWeight: 700, letterSpacing: '1px' }}>
            {DB_NAME}
          </span>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '5px',
          padding: '4px 10px',
          background: 'rgba(16,185,129,0.06)',
          border: '1px solid rgba(16,185,129,0.12)',
          borderRadius: '20px',
        }}>
          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
          <span style={{ color: 'var(--text-muted)', fontSize: '10px', fontWeight: 600, letterSpacing: '0.5px' }}>
            CONNECTED
          </span>
        </div>
      </div>

      {/* Right: Session Timer + Theme Toggle + Logout */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>

        {/* Session time */}
        <div style={{ textAlign: 'right' }}>
          <div style={{
            color: 'var(--text-dimmest)',
            fontSize: '9px', fontWeight: 700,
            letterSpacing: '1.5px', textTransform: 'uppercase',
            marginBottom: '2px',
          }}>Session Time</div>
          <div style={{
            color: 'var(--text-primary)',
            fontSize: '15px', fontWeight: 800,
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: '1px',
            fontFamily: "'Courier New', monospace",
          }}>{sessionTime}</div>
        </div>

        <div style={{ width: '1px', height: '28px', background: 'var(--separator)' }} />

        {/* User email pill */}
        {user?.email && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: 'rgba(59,130,246,0.08)',
            border: '1px solid rgba(59,130,246,0.15)',
            borderRadius: '8px', padding: '5px 12px',
          }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            <span style={{ color: 'var(--text-secondary)', fontSize: '11px', fontWeight: 500 }}>
              {user.email}
            </span>
          </div>
        )}

        <div style={{ width: '1px', height: '28px', background: 'var(--separator)' }} />

        {/* ── Theme Toggle ── */}
        <button
          onClick={toggleTheme}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: '34px', height: '34px',
            background: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(245,158,11,0.1)',
            border: `1px solid ${isDark ? 'rgba(148,163,184,0.2)' : 'rgba(245,158,11,0.3)'}`,
            borderRadius: '8px',
            cursor: 'pointer',
            color: 'var(--toggle-color)',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = isDark ? 'rgba(148,163,184,0.15)' : 'rgba(245,158,11,0.2)';
            e.currentTarget.style.transform = 'scale(1.05)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = isDark ? 'rgba(148,163,184,0.08)' : 'rgba(245,158,11,0.1)';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
        </button>

        {/* Logout */}
        <button
          onClick={onLogout}
          style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: 'rgba(239,68,68,0.08)',
            border: '1px solid rgba(239,68,68,0.2)',
            borderRadius: '8px', padding: '6px 14px',
            cursor: 'pointer', color: '#ef4444',
            fontSize: '12px', fontWeight: 700,
            letterSpacing: '0.5px',
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(239,68,68,0.15)';
            e.currentTarget.style.borderColor = 'rgba(239,68,68,0.4)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'rgba(239,68,68,0.08)';
            e.currentTarget.style.borderColor = 'rgba(239,68,68,0.2)';
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          LOGOUT
        </button>
      </div>
    </header>
  );
}