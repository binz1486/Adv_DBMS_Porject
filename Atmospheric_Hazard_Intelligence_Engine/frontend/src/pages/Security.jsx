import React, { useState, useEffect } from 'react';
import { intelligenceApi } from '../services/api';
import { useAuth } from '../App';

export default function Security() {
  const { user } = useAuth();
  const [isBiometricActive, setIsBiometricActive] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPass, setIsChangingPass] = useState(false);
  const [securityLogs, setSecurityLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [passUpdateLoading, setPassUpdateLoading] = useState(false);

  useEffect(() => {
    fetchSecurityData();
  }, []);

  const fetchSecurityData = async () => {
    try {
      const [logs, status] = await Promise.all([
        intelligenceApi.getSecurityLogs(user.email),
        intelligenceApi.checkPasskeyStatus(user.email)
      ]);
      setSecurityLogs(logs);
      setIsBiometricActive(status.enrolled);
      localStorage.setItem('ahie_biometric_active', status.enrolled ? 'true' : 'false');
    } catch (err) {
      console.error('Security fetch failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const enrollBiometric = async () => {
    setLoading(true);
    try {
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);
      
      const createOptions = {
        publicKey: {
          challenge,
          rp: { name: "BreathePrint AHIE" },
          user: {
            id: Uint8Array.from(user.email, c => c.charCodeAt(0)),
            name: user.email,
            displayName: user.name || "Admin User"
          },
          pubKeyCredParams: [{ alg: -7, type: "public-key" }],
          authenticatorSelection: { 
            residentKey: "preferred",
            requireResidentKey: false,
            userVerification: "preferred"
          },
          timeout: 60000
        }
      };

      const credential = await navigator.credentials.create(createOptions);
      const credentialId = btoa(String.fromCharCode(...new Uint8Array(credential.rawId)));
      
      await intelligenceApi.enrollPasskey(user.email, credentialId);
      await intelligenceApi.addSecurityLog({
        email: user.email,
        event: 'Biometric Enrollment',
        status: 'Success',
        location: 'Narowal, PK',
        device: navigator.userAgent
      });

      fetchSecurityData();
      alert('Biometric Passkey registered! Your mobile is now securely bound to this account.');
    } catch (err) {
      console.error(err);
      alert('Registration failed. Ensure Bluetooth is ON.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert('Passwords do not match!');
      return;
    }
    setPassUpdateLoading(true);
    try {
      await intelligenceApi.changePassword(user.email, password);
      await intelligenceApi.addSecurityLog({
        email: user.email,
        event: 'Password Change',
        status: 'Success',
        location: 'Narowal, PK',
        device: navigator.userAgent
      });
      alert('Password updated successfully!');
      setPassword('');
      setConfirmPassword('');
      setIsChangingPass(false);
      fetchSecurityData();
    } catch (err) {
      console.error(err);
      alert('Failed to update password.');
    } finally {
      setPassUpdateLoading(false);
    }
  };

  const handleRemovePasskey = async () => {
    if (window.confirm('Are you sure you want to remove the hardware passkey from this device?')) {
      try {
        await intelligenceApi.revokePasskey(user.email);
        await intelligenceApi.addSecurityLog({
          email: user.email,
          event: 'Biometric Removal',
          status: 'Success',
          location: 'Narowal, PK',
          device: navigator.userAgent
        });
        localStorage.removeItem('ahie_biometric_active');
        setIsBiometricActive(false);
        fetchSecurityData();
        alert('Passkey revoked and removed from database.');
      } catch (err) {
        console.error(err);
        alert('Failed to revoke passkey from database.');
      }
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>Security & Access Control</h1>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px' }}>Manage your hardware passkeys, passwords, and security architecture settings.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
        
        {/* Passkey Management */}
        <div style={{ background: '#0d1117', border: '1px solid #1f2937', borderRadius: '16px', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.77 7.77 5.5 5.5 0 0 1 7.77-7.77zm0 0L15.5 7.5m0 0l3 3m-3-3l-2.5-2.5"/></svg>
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#fff' }}>Biometric Passkey</h3>
              <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)' }}>Hardware-bound FIDO2/WebAuthn Protection</p>
            </div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid #1f2937', borderRadius: '12px', padding: '16px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#fff' }}>Device Enrollment</div>
                <div style={{ fontSize: '11px', color: isBiometricActive ? '#10b981' : '#f97316', fontWeight: 700, marginTop: '2px' }}>
                  {isBiometricActive ? 'ENROLLED & ACTIVE' : 'PENDING ENROLLMENT'}
                </div>
              </div>
              <button 
                onClick={isBiometricActive ? handleRemovePasskey : enrollBiometric}
                disabled={loading}
                style={{ 
                  background: isBiometricActive ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)', 
                  border: `1px solid ${isBiometricActive ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)'}`,
                  color: isBiometricActive ? '#ef4444' : '#10b981',
                  padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer',
                  opacity: loading ? 0.5 : 1
                }}
              >
                {loading ? 'Processing...' : (isBiometricActive ? 'Remove' : 'Setup Now')}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.2)', fontWeight: 700, letterSpacing: '1px' }}>STORAGE SETTINGS</div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
              <input type="radio" name="storage" defaultChecked style={{ accentColor: '#10b981' }} />
              <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>Mobile/Laptop (Cross-Device Hybrid)</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
              <input type="radio" name="storage" style={{ accentColor: '#10b981' }} />
              <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>Physical Security Key (USB/NFC)</span>
            </label>
          </div>
        </div>

        {/* Password Management */}
        <div style={{ background: '#0d1117', border: '1px solid #1f2937', borderRadius: '16px', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#fff' }}>Change Password</h3>
              <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)' }}>Update account access credentials</p>
            </div>
          </div>

          <form onSubmit={handleUpdatePassword} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '6px', fontWeight: 600 }}>NEW PASSWORD</label>
              <input 
                type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{ width: '100%', background: 'rgba(255,255,255,0.02)', border: '1px solid #1f2937', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '13px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '6px', fontWeight: 600 }}>CONFIRM PASSWORD</label>
              <input 
                type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                style={{ width: '100%', background: 'rgba(255,255,255,0.02)', border: '1px solid #1f2937', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '13px' }}
              />
            </div>
            <button 
              type="submit" disabled={passUpdateLoading}
              style={{
                width: '100%', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '8px', padding: '12px', fontWeight: 700, cursor: 'pointer',
                opacity: passUpdateLoading ? 0.6 : 1, transition: 'all 0.2s', marginTop: '4px'
              }}
            >
              {passUpdateLoading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>

      {/* Security Logs Area */}
      <div style={{ background: '#0d1117', border: '1px solid #1f2937', borderRadius: '16px', overflow: 'hidden' }}>
        <div style={{ padding: '16px 24px', borderBottom: '1px solid #1f2937' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#fff' }}>Security Activity Logs</h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
            <thead style={{ background: 'rgba(255,255,255,0.02)' }}>
              <tr>
                <th style={{ padding: '12px 24px', textAlign: 'left', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>EVENT</th>
                <th style={{ padding: '12px 24px', textAlign: 'left', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>DATE/TIME</th>
                <th style={{ padding: '12px 24px', textAlign: 'left', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>STATUS</th>
                <th style={{ padding: '12px 24px', textAlign: 'left', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>LOCATION</th>
              </tr>
            </thead>
            <tbody>
              {securityLogs.map((log, i) => (
                <tr key={log.id || i} style={{ borderBottom: i === securityLogs.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.02)' }}>
                  <td style={{ padding: '12px 24px', color: '#fff', fontWeight: 600 }}>{log.event_type}</td>
                  <td style={{ padding: '12px 24px', color: 'rgba(255,255,255,0.5)', fontFamily: 'monospace' }}>{new Date(log.recorded_at).toLocaleString()}</td>
                  <td style={{ padding: '12px 24px' }}>
                    <span style={{ 
                      padding: '2px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 800,
                      background: log.status === 'Success' || log.status === 'Authorized' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                      color: log.status === 'Success' || log.status === 'Authorized' ? '#10b981' : '#ef4444'
                    }}>
                      {log.status.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '12px 24px', color: 'rgba(255,255,255,0.5)' }}>{log.location}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
