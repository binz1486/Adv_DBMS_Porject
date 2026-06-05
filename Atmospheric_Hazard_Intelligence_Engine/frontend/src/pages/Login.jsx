import React, { useState, useEffect } from 'react';
import { intelligenceApi } from '../services/api';

export default function Login({ onLogin }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [mounted, setMounted]   = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isBiometricEnrolled, setIsBiometricEnrolled] = useState(localStorage.getItem('ahie_biometric_active') === 'true');
  const [isBiometricPromptOpen, setIsBiometricPromptOpen] = useState(false);
  const [biometricLoading, setBiometricLoading] = useState(false);

  useEffect(() => {
    setTimeout(() => setMounted(true), 50);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    
    if (failedAttempts >= 3) {
      setError('Biometric Verification Required. Please use your fingerprint.');
      return;
    }

    setLoading(true);
    setTimeout(async () => {
      try {
        const response = await intelligenceApi.login(email, password);
        
        if (response.success) {
          try {
            await intelligenceApi.addSecurityLog({
              email, event: 'Standard Login', status: 'Success', location: 'Narowal, PK', device: navigator.userAgent
            });
          } catch (logErr) { console.error('Logging failed:', logErr); }
          
          onLogin({ 
            email: response.user.email, 
            name: response.user.name,
            role: response.user.role 
          });
        }
      } catch (err) {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        setError(`Invalid credentials. Attempt ${nextAttempts} of 3.`);
        
        try {
          await intelligenceApi.addSecurityLog({
            email, event: 'Login Attempt', status: `Failed (${nextAttempts}/3)`, location: 'Narowal, PK', device: navigator.userAgent
          });
        } catch (logErr) { console.error('Logging failed:', logErr); }

        if (nextAttempts >= 3) {
          setError('Security Lockout: Fingerprint verification required on this device.');
        }
        setLoading(false);
      }
    }, 1500);
  };

  const verifyBiometric = async () => {
    setBiometricLoading(true);
    try {
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);
      
      const getOptions = {
        publicKey: {
          challenge,
          timeout: 60000,
          userVerification: "required",
        }
      };

      await navigator.credentials.get(getOptions);
      
      try {
        await intelligenceApi.addSecurityLog({
          email: email || 'admin@ahie.com', event: 'Biometric Login', status: 'Success', location: 'Narowal, PK', device: navigator.userAgent
        });
      } catch (logErr) { console.error('Logging failed:', logErr); }

      onLogin({ email: email || 'admin@ahie.com', name: 'Binz Admin (Secured)' });
    } catch (err) {
      console.error(err);
      setError('Verification cancelled or Bluetooth connection failed.');
    } finally {
      setBiometricLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '90vh',
      width: '100%',
      background: '#060810',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      position: 'relative',
      overflow: 'hidden',
    }}>

      {/* Background grid pattern */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 0,
        backgroundImage: `linear-gradient(rgba(16,185,129,0.03) 1px, transparent 1px),
                          linear-gradient(90deg, rgba(16,185,129,0.03) 1px, transparent 1px)`,
        backgroundSize: '40px 40px',
      }} />

      {/* Background glow blobs */}
      <div style={{
        position: 'absolute', top: '-20%', left: '-10%',
        width: '600px', height: '600px',
        background: 'radial-gradient(circle, rgba(16,185,129,0.06) 0%, transparent 70%)',
        zIndex: 0, pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '-20%', right: '-10%',
        width: '500px', height: '500px',
        background: 'radial-gradient(circle, rgba(59,130,246,0.05) 0%, transparent 70%)',
        zIndex: 0, pointerEvents: 'none',
      }} />

      {/* CARD */}
      <div style={{
        position: 'relative', zIndex: 1,
        width: '100%', maxWidth: '960px',
        display: 'flex', flexDirection: 'row',
        borderRadius: '20px',
        border: '1px solid rgba(255,255,255,0.07)',
        overflow: 'hidden',
        boxShadow: '0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(16,185,129,0.05)',
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateY(0)' : 'translateY(16px)',
        transition: 'opacity 0.5s ease, transform 0.5s ease',
        minHeight: '600px',
      }}>

        {/* ── LEFT PANEL ── */}
        <div style={{
          width: '55%',
          flexShrink: 0,
          background: 'linear-gradient(145deg, #0a1a13 0%, #0d1f18 40%, #070d10 100%)',
          padding: '52px 48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
          borderRight: '1px solid rgba(16,185,129,0.1)',
        }}>
          {/* Decorative top-right orb */}
          <div style={{
            position: 'absolute', top: '-60px', right: '-60px',
            width: '280px', height: '280px',
            background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} />
          {/* Decorative bottom-left orb */}
          <div style={{
            position: 'absolute', bottom: '-40px', left: '-40px',
            width: '200px', height: '200px',
            background: 'radial-gradient(circle, rgba(16,185,129,0.07) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} />

          {/* Top content */}
          <div style={{ position: 'relative', zIndex: 1 }}>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px' }}>
              <div style={{
                width: '44px', height: '44px', borderRadius: '12px',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 16px rgba(16,185,129,0.35)',
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                  <path d="M2 17l10 5 10-5"/>
                  <path d="M2 12l10 5 10-5"/>
                </svg>
              </div>
              <div>
                <div style={{ color: '#10b981', fontWeight: 800, fontSize: '18px', letterSpacing: '2px' }}>AHIE</div>
                <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10px', letterSpacing: '1px', marginTop: '-1px' }}>v2.0 SYSTEM</div>
              </div>
            </div>

            {/* Headline */}
            <h1 style={{
              color: '#ffffff', fontWeight: 800,
              fontSize: '30px', lineHeight: '1.25',
              marginBottom: '12px', letterSpacing: '-0.5px',
            }}>
              Atmospheric Hazard<br />
              <span style={{ color: '#10b981' }}>Intelligence Engine</span>
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', lineHeight: '1.6', marginBottom: '40px' }}>
              Real-time climate monitoring &amp; predictive hazard analytics platform for critical infrastructure.
            </p>

            {/* Feature list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {[
                {
                  icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
                  title: 'Real-time Monitoring',
                  desc: 'Live atmospheric sensor data across 5 global cities',
                },
                {
                  icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>,
                  title: 'Predictive Analytics',
                  desc: 'AI-driven forecasting for extreme weather events',
                },
                {
                  icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
                  title: 'Hazard Alerts',
                  desc: 'Instant critical notifications with severity grading',
                },
              ].map((f) => (
                <div key={f.title} style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                  <div style={{
                    width: '34px', height: '34px', borderRadius: '10px', flexShrink: 0,
                    background: 'rgba(16,185,129,0.12)',
                    border: '1px solid rgba(16,185,129,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#10b981',
                  }}>
                    {f.icon}
                  </div>
                  <div>
                    <div style={{ color: '#fff', fontWeight: 600, fontSize: '13px', marginBottom: '2px' }}>{f.title}</div>
                    <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '12px', lineHeight: '1.5' }}>{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div style={{
          flex: 1,
          background: '#0d1117',
          padding: '52px 44px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}>
          {/* Header */}
          <div style={{ marginBottom: '36px' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)',
              borderRadius: '20px', padding: '4px 12px', marginBottom: '20px',
            }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
              <span style={{ color: '#10b981', fontSize: '11px', fontWeight: 500, letterSpacing: '0.5px' }}>SECURE ACCESS</span>
            </div>
            <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '14px' }}>Sign in to access the intelligence dashboard</p>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px',
              background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: '10px', padding: '12px 14px',
              color: '#f87171', fontSize: '13px',
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

            {/* Email field */}
            <div>
              <label style={{ display: 'block', color: 'rgba(255,255,255,0.5)', fontSize: '12px', fontWeight: 600, letterSpacing: '0.8px', marginBottom: '8px', textTransform: 'uppercase' }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <span style={{
                  position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
                  color: 'rgba(255,255,255,0.2)', display: 'flex',
                }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 7L2 7"/>
                  </svg>
                </span>
                <input
                  type="email" required value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@ahie.com"
                  style={{
                    width: '100%', boxSizing: 'border-box',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '10px', color: '#ffffff',
                    fontSize: '14px', padding: '12px 14px 12px 40px',
                    outline: 'none', transition: 'border-color 0.2s',
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#10b981'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                />
              </div>
            </div>

            {/* Password field */}
            <div>
              <label style={{ display: 'block', color: 'rgba(255,255,255,0.5)', fontSize: '12px', fontWeight: 600, letterSpacing: '0.8px', marginBottom: '8px', textTransform: 'uppercase' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <span style={{
                  position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
                  color: 'rgba(255,255,255,0.2)', display: 'flex',
                }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
                <input
                  type={showPw ? 'text' : 'password'} required value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    width: '100%', boxSizing: 'border-box',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '10px', color: '#ffffff',
                    fontSize: '14px', padding: '12px 42px 12px 40px',
                    outline: 'none', transition: 'border-color 0.2s',
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#10b981'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{
                  position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'rgba(255,255,255,0.25)', display: 'flex', padding: '4px',
                }}>
                  {showPw
                    ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/></svg>
                    : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
            </div>

            {/* Remember + Forgot */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)}
                  style={{ width: '15px', height: '15px', accentColor: '#10b981', cursor: 'pointer' }} />
                <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '13px' }}>Remember me</span>
              </label>
              <button 
                type="button" 
                onClick={verifyBiometric}
                style={{ 
                  background: 'none', border: 'none', color: '#10b981', fontSize: '13px', 
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' 
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.77 7.77 5.5 5.5 0 0 1 7.77-7.77zm0 0L15.5 7.5m0 0l3 3m-3-3l-2.5-2.5"/>
                </svg>
                Passkey Access
              </button>
            </div>

            {/* Biometric Multi-Factor Auth */}
            {failedAttempts >= 3 && (
              <div style={{
                marginTop: '10px', padding: '24px', borderRadius: '16px',
                background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.2)',
                textAlign: 'center', animation: 'pulse 2s infinite'
              }}>
                <div style={{ fontSize: '32px', marginBottom: '12px' }}>☝️</div>
                <div style={{ color: '#fff', fontWeight: 800, fontSize: '15px', marginBottom: '8px' }}>Security Verification</div>
                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px', marginBottom: '20px' }}>
                  Please place your finger on the sensor or use FaceID to unlock your session.
                </p>
                <button 
                  type="button" 
                  onClick={verifyBiometric}
                  disabled={biometricLoading}
                  style={{
                    width: '100%', background: '#10b981', color: '#fff', border: 'none',
                    borderRadius: '10px', padding: '12px', fontWeight: 700, cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(16,185,129,0.2)'
                  }}
                >
                  {biometricLoading ? 'Verifying...' : 'Verify Biometric'}
                </button>
              </div>
            )}

            {/* Submit button */}
            <button type="submit" disabled={loading} style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              background: loading ? 'rgba(16,185,129,0.5)' : 'linear-gradient(135deg, #10b981, #059669)',
              border: 'none', borderRadius: '10px', color: '#ffffff',
              fontWeight: 700, fontSize: '14px', padding: '13px',
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: loading ? 'none' : '0 4px 20px rgba(16,185,129,0.3)',
              transition: 'all 0.2s', letterSpacing: '0.3px',
            }}>
              {loading ? (
                <>
                  <svg style={{ animation: 'spin 1s linear infinite' }} width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3"/>
                    <path fill="white" d="M12 2a10 10 0 0 1 10 10h-3a7 7 0 0 0-7-7V2z"/>
                  </svg>
                  Authenticating…
                </>
              ) : (
                <>
                  Access Dashboard
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                  </svg>
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <p style={{
            textAlign: 'center', color: 'rgba(255,255,255,0.15)',
            fontSize: '11px', marginTop: '36px', letterSpacing: '0.3px',
          }}>
            University of Narowal · Advanced DBMS Project · 2025
          </p>
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
        input::placeholder { color: rgba(255,255,255,0.2); }
        input:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 100px #0d1117 inset !important;
          -webkit-text-fill-color: #fff !important;
        }
      `}</style>
    </div>
  );
}