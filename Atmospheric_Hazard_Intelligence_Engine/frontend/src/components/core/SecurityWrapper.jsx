import React, { useState, useEffect } from 'react';
import { intelligenceApi } from '../../services/api';

/**
 * SecurityWrapper: Protects children from right-click, copying, and 
 * high-risk keystrokes (screenshots/printing).
 */
export default function SecurityWrapper({ children, user, onLogout }) {
  const [violations, setViolations] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const [lastViolation, setLastViolation] = useState('');
  const [isBlurred, setIsBlurred] = useState(false);

  const MAX_VIOLATIONS = 5;

  const handleViolation = async (type) => {
    const nextViolations = violations + 1;
    setViolations(nextViolations);
    setLastViolation(type);
    setShowWarning(true);

    // Log violation to database
    try {
        await intelligenceApi.addSecurityLog({
            email: user.email,
            event: 'Security Policy Violation',
            status: `${type} Attempt (${nextViolations}/${MAX_VIOLATIONS})`,
            location: 'Narowal, PK',
            device: navigator.userAgent
        });
    } catch (err) { console.error('Logging failed:', err); }

    if (nextViolations >= MAX_VIOLATIONS) {
      alert('SECURITY PROTOCOL ACTIVATED: Excessive policy violations detected. Session terminated.');
      onLogout();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Print Attempt (Ctrl+P)
      if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
        e.preventDefault();
        handleViolation('Print Command');
      }
      // Copy Attempt (Ctrl+C)
      if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
        e.preventDefault();
        handleViolation('Copy Command');
      }
      // Screenshot Intention (PrintScreen - Note: not all browsers detect this)
      if (e.key === 'PrintScreen' || e.key === 'Snapshot') {
        handleViolation('Screenshot Attempt');
      }
    };

    const handleBlur = () => setIsBlurred(true);
    const handleFocus = () => setIsBlurred(false);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, [violations]);

  return (
    <div 
        onContextMenu={(e) => {
            e.preventDefault();
            handleViolation('Right-Click');
        }}
        onCopy={(e) => {
            e.preventDefault();
            handleViolation('Copy Content');
        }}
        style={{ 
            height: '100%', position: 'relative', userSelect: 'none',
            filter: isBlurred ? 'blur(20px)' : 'none',
            transition: 'filter 0.3s ease'
        }}
    >
      {isBlurred && (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.8)', color: '#fff', fontSize: '18px', fontWeight: 800
        }}>
          🛡️ PRIVACY SHIELD ACTIVE: Focus required to view data
        </div>
      )}
      {children}

      {showWarning && (
        <div style={{
            position: 'fixed', top: '24px', left: '50%', transform: 'translateX(-50%)',
            background: 'rgba(239,68,68,0.95)', color: '#fff', padding: '12px 24px',
            borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)',
            zIndex: 9999, display: 'flex', alignItems: 'center', gap: '12px',
            boxShadow: '0 12px 48px rgba(239,68,68,0.4)',
            animation: 'slideDown 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
        }}>
          <span style={{ fontSize: '20px' }}>🔐</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: '13px' }}>SECURITY WARNING: {lastViolation.toUpperCase()} BLOCKED</div>
            <div style={{ fontSize: '11px', opacity: 0.8 }}>Violation {violations} of {MAX_VIOLATIONS}. Continuous infractions will result in session termination.</div>
          </div>
          <button 
            onClick={() => setShowWarning(false)}
            style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer', marginLeft: '8px' }}
          >
            Acknowledge
          </button>
        </div>
      )}

      <style>{`
        @keyframes slideDown {
            from { transform: translate(-50%, -100%); opacity: 0; }
            to { transform: translate(-50%, 0); opacity: 1; }
        }
        @media print {
            body { display: none !important; }
        }
      `}</style>
    </div>
  );
}
