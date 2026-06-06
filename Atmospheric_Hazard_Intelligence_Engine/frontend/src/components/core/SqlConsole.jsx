import React, { useState, useEffect, useRef } from 'react';
import { intelligenceApi } from '../../services/api';
import { useThemeColors } from '../../utils/theme';

const SQL_KEYWORDS = ['SELECT', 'FROM', 'WHERE', 'JOIN', 'ON', 'GROUP BY', 'ORDER BY', 'LIMIT', 'INSERT', 'UPDATE', 'DELETE', 'AND', 'OR', 'DESC', 'ASC', 'IN', 'BETWEEN', 'LIKE'];
const TABLES = ['Location', 'AirQuality', 'WeatherFactors', 'Pollutants', 'DisasterEvent', 'Alerts', 'EmissionSources'];

export default function SqlConsole() {
  const t = useThemeColors();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [cursorPos, setCursorPos] = useState(0);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [biometricRequired, setBiometricRequired] = useState(false);
  const [biometricLoading, setBiometricLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleInput = () => {
      const pos = inputRef.current?.selectionStart || 0;
      setCursorPos(pos);
      const textBeforeCursor = query.substring(0, pos);
      const words = textBeforeCursor.split(/\s+/);
      const lastWord = words[words.length - 1].toUpperCase();
      if (lastWord.length > 0) {
        const matches = [...SQL_KEYWORDS, ...TABLES].filter(k =>
          k.toUpperCase().startsWith(lastWord) && k.toUpperCase() !== lastWord
        );
        setSuggestions(matches);
        setShowSuggestions(matches.length > 0);
      } else {
        setShowSuggestions(false);
      }
    };
    handleInput();
  }, [query]);

  const handleKeyDown = (e) => {
    if (showSuggestions) {
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        applySuggestion(suggestions[0]);
        return;
      }
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      setQuery(q => q.substring(0, start) + "  " + q.substring(end));
      setTimeout(() => {
        inputRef.current.selectionStart = inputRef.current.selectionEnd = start + 2;
      }, 0);
    }
  };

  const applySuggestion = (suggestion) => {
    const textBeforeCursor = query.substring(0, cursorPos);
    const textAfterCursor = query.substring(cursorPos);
    const words = textBeforeCursor.split(/\s+/);
    words[words.length - 1] = suggestion;
    const newText = words.join(' ') + ' ' + textAfterCursor;
    setQuery(newText);
    setShowSuggestions(false);
    setTimeout(() => {
      inputRef.current.focus();
      const newPos = words.join(' ').length + 1;
      inputRef.current.setSelectionRange(newPos, newPos);
    }, 0);
  };

  const runQuery = async () => {
    setIsScanning(true);
    const isHighRisk = query.toUpperCase().includes('DROP');
    if (isHighRisk) {
      setBiometricLoading(true);
      try {
        const challenge = new Uint8Array(32);
        window.crypto.getRandomValues(challenge);
        await navigator.credentials.get({ publicKey: { challenge, timeout: 60000, userVerification: "required" } });
        await intelligenceApi.addSecurityLog({
          email: 'admin@ahie.com', event: 'High-Risk Query Authorized', status: 'Success',
          location: 'Narowal, PK', device: navigator.userAgent
        });
      } catch (err) {
        console.error(err);
        setError('Verification failed. High-risk operation DROP blocked for security.');
        setBiometricLoading(false);
        setShowConfirm(false);
        return;
      }
      setBiometricLoading(false);
    }
    setShowConfirm(false);
    setLoading(true);
    setError(null);
    try {
      const res = await intelligenceApi.executeQuery(query);
      setResults(res);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
      setResults(null);
    } finally {
      setLoading(false);
      setIsScanning(false);
    }
  };

  const isHighRiskQuery = query.toUpperCase().includes('DROP');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ position: 'relative' }}>
        <div style={{
          background: t.bgSurface,
          border: `1px solid ${isScanning ? '#3b82f6' : (showConfirm ? '#f97316' : '#10b981')}`,
          borderRadius: '16px',
          padding: '20px',
          transition: 'all 0.3s ease',
          boxShadow: isScanning ? '0 0 20px rgba(59,130,246,0.15)' : `0 8px 32px rgba(0,0,0,${t.isDark ? '0.4' : '0.08'})`,
          position: 'relative',
          overflow: 'hidden',
        }}>
          {isScanning && (
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
              background: 'linear-gradient(90deg, transparent, #3b82f6, transparent)',
              animation: 'scan 2s linear infinite',
            }} />
          )}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '6px', padding: '4px 10px' }}>
                <span style={{ color: '#10b981', fontSize: '11px', fontWeight: 800 }}>SQL CONSOLE</span>
              </div>
              <div style={{ color: t.textDimmer, fontSize: '11px', fontFamily: 'monospace' }}>
                Connected to ahie_db · Production
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }} />
              <span style={{ color: '#10b981', fontSize: '10px', fontWeight: 700 }}>FIREWALL ACTIVE</span>
            </div>
          </div>

          <textarea
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your SQL query here... (Press Enter to Run)"
            style={{
              width: '100%', minHeight: '120px',
              background: t.bgCode,
              border: `1px solid ${t.borderLight}`,
              borderRadius: '10px',
              padding: '12px',
              outline: 'none',
              color: t.isDark ? '#10b981' : '#059669',
              fontSize: '14px', fontFamily: "'Fira Code', 'Courier New', monospace",
              fontWeight: 500, lineHeight: '1.6', resize: 'vertical',
            }}
          />

          <div style={{ borderTop: `1px solid ${t.border}`, paddingTop: '12px', marginTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '12px' }}>
              {['SELECT', 'INSERT', 'UPDATE', 'DELETE'].map(cmd => (
                <button key={cmd} onClick={() => setQuery(q => q + (q ? ' ' : '') + cmd + ' ')}
                  style={{ background: 'none', border: 'none', color: '#3b82f6', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}>
                  {cmd}
                </button>
              ))}
            </div>
            <button
              onClick={() => { setBiometricRequired(isHighRiskQuery); setShowConfirm(true); }}
              disabled={!query.trim() || loading}
              style={{
                background: isHighRiskQuery ? '#ef4444' : '#10b981',
                color: '#fff', border: 'none', borderRadius: '8px',
                padding: '6px 20px', fontSize: '12px', fontWeight: 700, cursor: 'pointer',
                opacity: query.trim() ? 1 : 0.5,
                boxShadow: isHighRiskQuery ? '0 0 15px rgba(239,68,68,0.4)' : 'none',
              }}
            >
              {loading ? 'Executing...' : (isHighRiskQuery ? '⚠️ Run Destructive Query' : 'Run Query')}
            </button>
          </div>
        </div>

        {/* IntelliSense Suggestions */}
        {showSuggestions && (
          <div style={{
            position: 'absolute', bottom: '100%', left: '20px', zIndex: 100,
            background: t.bgSurface, border: `1px solid ${t.border}`, borderRadius: '8px',
            boxShadow: '0 12px 48px rgba(0,0,0,0.3)', overflow: 'hidden',
          }}>
            {suggestions.map((s, i) => (
              <div key={s} onClick={() => applySuggestion(s)}
                style={{
                  padding: '8px 16px', color: '#10b981', fontSize: '12px', fontFamily: 'monospace',
                  cursor: 'pointer', background: i === 0 ? 'rgba(16,185,129,0.1)' : 'transparent',
                  borderBottom: `1px solid ${t.borderLight}`,
                }}>
                <span style={{ color: '#3b82f6', marginRight: '8px' }}>⌘</span>{s}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 200,
          background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
        }}>
          <div style={{
            background: t.bgSurface, border: '1px solid #f97316', borderRadius: '16px',
            padding: '32px', maxWidth: '500px', width: '100%', textAlign: 'center',
            boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>{biometricRequired ? '🛡️' : '⚠️'}</div>
            <h3 style={{ color: t.textWhite, fontSize: '20px', fontWeight: 800, marginBottom: '12px' }}>
              {biometricRequired ? 'Biometric Authorization Required' : 'Confirm SQL Execution'}
            </h3>
            <p style={{ color: t.textDim, fontSize: '14px', marginBottom: '24px', lineHeight: '1.6' }}>
              {biometricRequired
                ? 'A DROP command has been detected. This is a destructive operation. Please verify your identity using your hardware passkey to proceed.'
                : 'You are about to execute a direct query on the production database. This action may have permanent consequences. Are you sure you want to proceed?'
              }
            </p>
            <div style={{ background: t.bgCode, border: `1px solid ${t.border}`, padding: '12px', borderRadius: '8px', marginBottom: '24px', textAlign: 'left' }}>
              <code style={{ color: biometricRequired ? '#ef4444' : '#10b981', fontSize: '12px' }}>{query}</code>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setShowConfirm(false)}
                disabled={biometricLoading}
                style={{ flex: 1, background: t.bgCard, border: `1px solid ${t.border}`, color: t.textPrimary, borderRadius: '8px', padding: '12px', fontWeight: 700, cursor: 'pointer' }}
              >Cancel</button>
              <button
                onClick={runQuery}
                disabled={biometricLoading}
                style={{ flex: 1, background: biometricRequired ? '#ef4444' : '#f97316', border: 'none', color: '#fff', borderRadius: '8px', padding: '12px', fontWeight: 700, cursor: 'pointer' }}
              >
                {biometricLoading ? 'Verifying...' : (biometricRequired ? 'Verify & Drop' : 'Execute Now')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error View */}
      {error && (
        <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '12px', padding: '16px', color: '#ef4444' }}>
          <div style={{ fontWeight: 800, fontSize: '12px', marginBottom: '8px' }}>SQL ERROR</div>
          <div style={{ fontFamily: 'monospace', fontSize: '13px' }}>{error}</div>
        </div>
      )}

      {/* Results Table */}
      {results && (
        <div style={{ background: t.bgSurface, border: `1px solid ${t.border}`, borderRadius: '16px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 24px', borderBottom: `1px solid ${t.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ color: t.textWhite, fontWeight: 800, fontSize: '14px' }}>Result Set ({results.data.length} rows)</div>
            <button onClick={() => setResults(null)} style={{ background: 'none', border: 'none', color: t.textDimmest, cursor: 'pointer' }}>Clear</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead style={{ background: t.bgCard }}>
                <tr>
                  {results.fields.map(f => (
                    <th key={f} style={{ padding: '12px 16px', textAlign: 'left', color: t.textMuted, fontWeight: 700, borderBottom: `1px solid ${t.border}` }}>
                      {f.toUpperCase()}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {results.data.slice(0, 50).map((row, i) => (
                  <tr key={i} style={{ borderBottom: `1px solid ${t.borderLight}`, background: i % 2 === 0 ? 'transparent' : t.bgHover }}>
                    {results.fields.map(f => (
                      <td key={f} style={{ padding: '10px 16px', color: t.textSecondary, fontFamily: 'monospace' }}>
                        {row[f] === null ? <span style={{ color: t.textDimmest, fontStyle: 'italic' }}>NULL</span> : String(row[f])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {results.data.length > 50 && (
              <div style={{ padding: '12px', textAlign: 'center', color: t.textDimmest, fontSize: '11px' }}>
                Only the first 50 rows are displayed.
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes scan {
          0% { top: 0; opacity: 0; }
          50% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
}
