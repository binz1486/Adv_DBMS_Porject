import React, { useState, useEffect } from 'react';
import {
  LineChart, Line,
  XAxis, YAxis,
  ResponsiveContainer
} from 'recharts';
import { intelligenceApi } from '../services/api';

/* ─── KPI Defaults ─────────────────────────────────────────────── */
const KPI_DATA = [
  { label: 'Lahore Avg AQI',   value: '—',   unit: 'AQI',       trend: 'Loading…', trendUp: true,  color: '#ef4444', icon: '🌫️', sparkData: [0,0,0,0,0,0,0,0] },
  { label: 'Active Disasters', value: '—',   unit: 'Incidents', trend: 'Loading…', trendUp: false, color: '#f97316', icon: '🚨', sparkData: [0,0,0,0,0,0,0,0] },
  { label: 'Critical Alerts',  value: '—',   unit: 'High Sev.', trend: 'Loading…', trendUp: true,  color: '#eab308', icon: '🔔', sparkData: [0,0,0,0,0,0,0,0] },
  { label: 'Global Emissions', value: '—',   unit: 'kt/yr',     trend: 'Loading…', trendUp: false, color: '#10b981', icon: '🏭', sparkData: [0,0,0,0,0,0,0,0] },
];

/* ─── SQL Suggestions ──────────────────────────────────────────── */
const SQL_SUGGESTIONS = [
  'SELECT * FROM AirQuality WHERE aqi_value > 200',
  'SELECT city_name, AVG(aqi_value) FROM Location JOIN AirQuality',
  'SELECT disaster_type, COUNT(*) FROM DisasterEvent GROUP BY disaster_type',
  'SELECT * FROM Alerts WHERE alert_level = "Hazardous"',
  'SELECT location_id, MAX(pm25_level) FROM Pollutants',
];

/* ─── Sparkline Card ───────────────────────────────────────────── */
const KPICard = ({ item }) => (
  <div style={{
    background: '#0d1117', border: '1px solid #1f2937',
    borderRadius: '16px', padding: '20px',
    position: 'relative', overflow: 'hidden',
    transition: 'all 0.2s', cursor: 'default',
  }}
    onMouseEnter={e => { e.currentTarget.style.borderColor = item.color + '60'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 8px 32px ${item.color}15`; }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = '#1f2937'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
  >
    <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '80px', height: '80px', borderRadius: '50%', background: item.color, opacity: 0.06, filter: 'blur(20px)' }} />
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
      <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#060810', border: '1px solid #1f2937', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>
        {item.icon}
      </div>
      <span style={{ fontSize: '10px', fontWeight: 700, padding: '3px 8px', borderRadius: '6px', background: item.trendUp ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)', color: item.trendUp ? '#ef4444' : '#10b981' }}>
        {item.trend}
      </span>
    </div>
    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '4px' }}>{item.label}</div>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
      <span style={{ fontSize: '28px', fontWeight: 900, color: '#fff' }}>{item.value}</span>
      <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>{item.unit}</span>
    </div>
    <div style={{ height: '36px', marginTop: '12px', opacity: 0.6 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={item.sparkData.map((v, i) => ({ v, i }))}>
          <Line type="monotone" dataKey="v" stroke={item.color} strokeWidth={2} dot={false} animationDuration={1200} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  </div>
);



/* ═══════════════════════════════════════════════════════════════ */
export default function Dashboard() {
  const [sqlQuery, setSqlQuery]          = useState('');
  const [sqlFocused, setSqlFocused]      = useState(false);
  const [dismissedAlerts, setDismissed]  = useState([]);
  const [clock, setClock]                = useState(new Date());
  const [sessionDuration, setSessionDur] = useState(0);
  const [alertsData, setAlertsData]      = useState([]);
  const [pollutantsData, setPollutants]  = useState([]);
  const [kpiData, setKpiData]            = useState(KPI_DATA);

  /* Live clock + session timer */
  useEffect(() => {
    const t = setInterval(() => {
      setClock(new Date());
      setSessionDur(s => s + 1);
    }, 1000);
    return () => clearInterval(t);
  }, []);

  /* Fetch live intelligence data */
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [alertsRes, pollRes, aqiRes, disasterRes, emissionRes] = await Promise.allSettled([
          intelligenceApi.getAirQuality(),    // re-use for latest alerts
          intelligenceApi.getPollutants(),
          intelligenceApi.getAQILatest(),
          intelligenceApi.getDisasters(),
          intelligenceApi.getEmissions(),
        ]);

        // Alerts — derive from AQI records with high values
        if (aqiRes.status === 'fulfilled') {
          const raw = aqiRes.value.data;
          const derived = raw
            .filter(r => parseFloat(r.aqi_value) > 100)
            .map((r, i) => ({
              alert_id: i + 1,
              city: r.city_name,
              alert_level: parseFloat(r.aqi_value) > 300 ? 'Hazardous'
                         : parseFloat(r.aqi_value) > 200 ? 'Very Unhealthy'
                         : parseFloat(r.aqi_value) > 150 ? 'Unhealthy' : 'Moderate',
              aqi_threshold: Math.round(parseFloat(r.aqi_value) / 50) * 50,
              triggered_at: r.recorded_at || new Date().toISOString(),
              message: `AQI reading of ${Math.round(parseFloat(r.aqi_value))} detected — ${r.aqi_category || 'elevated pollution levels'}. Monitor outdoor activity.`,
            }));
          setAlertsData(derived);

          // Update KPI AQI card
          const avgAQI = Math.round(raw.reduce((s, r) => s + parseFloat(r.aqi_value), 0) / raw.length);
          setKpiData(prev => prev.map(k => k.label === 'Lahore Avg AQI' ? { ...k, value: String(avgAQI) } : k));
        }

        // Pollutants
        if (pollRes.status === 'fulfilled') {
          setPollutants(pollRes.value.data);
        }

        // Active disasters KPI
        if (disasterRes.status === 'fulfilled') {
          const active = disasterRes.value.data.filter(d => !d.ended_at).length;
          setKpiData(prev => prev.map(k => k.label === 'Active Disasters' ? { ...k, value: String(active) } : k));
        }

        // Emissions KPI
        if (emissionRes.status === 'fulfilled') {
          const total = emissionRes.value.data.reduce((s, r) => s + parseFloat(r.co2_level || 0), 0);
          const label = total >= 1000 ? `${(total / 1000).toFixed(1)}k` : String(Math.round(total));
          setKpiData(prev => prev.map(k => k.label === 'Global Emissions' ? { ...k, value: label } : k));
        }
      } catch (err) {
        console.warn('Some dashboard feeds unavailable:', err.message);
      }
    };
    loadDashboard();
  }, []);

  const activeAlerts = alertsData.filter(a => !dismissedAlerts.includes(a.alert_id));

  const severityColor = { Hazardous: '#ef4444', 'Very Unhealthy': '#8b5cf6', Unhealthy: '#f97316', Moderate: '#eab308' };

  /* ── RENDER ── */
  return (
    <div style={{ width: '100%', maxWidth: '100%', paddingBottom: '40px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* ── SESSION + ADMIN BAR ─────────────────────────────────── */}
      <div style={{
        background: '#0d1117', border: '1px solid #1f2937',
        borderRadius: '16px', padding: '16px 24px',
        display: 'flex', alignItems: 'center', gap: '0',
        flexWrap: 'wrap',
      }}>
        {/* Admin profile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: '200px' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #10b981, #059669)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '14px', fontWeight: 800, color: '#fff', flexShrink: 0,
          }}>BZ</div>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>Binz Admin</div>
            <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11px' }}>admin@ahie.com · System Analyst</div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ width: '1px', height: '36px', background: '#1f2937', margin: '0 24px', flexShrink: 0 }} />

        {/* Session info */}
        <div style={{ display: 'flex', gap: '28px', flexWrap: 'wrap' }}>
          {[
            { label: 'LAST LOGIN',        value: 'Today, 10:58 AM',          color: 'rgba(255,255,255,0.6)' },
            { label: 'PREV SESSION',      value: 'Jun 04, 2025 — 2h 14m',    color: 'rgba(255,255,255,0.4)' },
            { label: 'ROLE',              value: 'Super Admin',               color: '#3b82f6' },
          ].map(item => (
            <div key={item.label}>
              <div style={{ color: 'rgba(255,255,255,0.25)', fontSize: '9px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '3px' }}>{item.label}</div>
              <div style={{ color: item.color, fontSize: '12px', fontWeight: 600 }}>{item.value}</div>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div style={{ width: '1px', height: '36px', background: '#1f2937', margin: '0 24px', flexShrink: 0 }} />

        {/* Live clock */}
        <div style={{ textAlign: 'right' }}>
          <div style={{ color: '#fff', fontSize: '20px', fontWeight: 800, fontVariantNumeric: 'tabular-nums', letterSpacing: '1px' }}>
            {clock.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px' }}>
            {clock.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
          </div>
        </div>
      </div>

      {/* ── KPI GRID ────────────────────────────────────────────── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '20px'
      }}>
        {kpiData.map((item, idx) => (
          <KPICard key={idx} item={item} />
        ))}
      </div>

      {/* ── SQL SEARCH ENGINE ────────────────────────────────────── */}
      <div style={{ position: 'relative' }}>
        <div style={{
          background: '#0d1117',
          border: `1px solid ${sqlFocused ? '#10b981' : '#1f2937'}`,
          borderRadius: sqlFocused && sqlQuery === '' ? '16px 16px 0 0' : '16px',
          padding: '0',
          transition: 'border-color 0.2s',
          boxShadow: sqlFocused ? '0 0 0 3px rgba(16,185,129,0.08)' : 'none',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', padding: '14px 20px', gap: '12px' }}>
            {/* SQL badge */}
            <div style={{
              background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)',
              borderRadius: '8px', padding: '4px 10px', flexShrink: 0,
            }}>
              <span style={{ color: '#10b981', fontSize: '11px', fontWeight: 800, letterSpacing: '1px' }}>SQL</span>
            </div>
            {/* Input */}
            <input
              value={sqlQuery}
              onChange={e => setSqlQuery(e.target.value)}
              onFocus={() => setSqlFocused(true)}
              onBlur={() => setTimeout(() => setSqlFocused(false), 150)}
              placeholder="SELECT * FROM AirQuality WHERE aqi_value > 200 — connect DB to run queries..."
              style={{
                flex: 1, background: 'transparent', border: 'none', outline: 'none',
                color: '#10b981', fontSize: '13px', fontFamily: "'Courier New', monospace",
                fontWeight: 600,
              }}
              onKeyDown={e => e.key === 'Enter' && alert('Connect backend to execute: ' + sqlQuery)}
            />
            {/* Right controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
              {sqlQuery && (
                <button onClick={() => setSqlQuery('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', display: 'flex', padding: '4px' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              )}
              <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid #1f2937', borderRadius: '6px', padding: '3px 8px' }}>
                <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '11px', fontFamily: 'monospace' }}>⏎ Run</span>
              </div>
              <div style={{
                background: 'rgba(255,165,0,0.1)', border: '1px solid rgba(255,165,0,0.2)',
                borderRadius: '6px', padding: '3px 10px', display: 'flex', alignItems: 'center', gap: '5px',
              }}>
                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#f97316' }} />
                <span style={{ color: '#f97316', fontSize: '10px', fontWeight: 700 }}>DB Offline</span>
              </div>
            </div>
          </div>

          {/* Syntax hint bar */}
          <div style={{ borderTop: '1px solid #1f2937', padding: '8px 20px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            {['SELECT', 'FROM', 'WHERE', 'JOIN', 'GROUP BY', 'ORDER BY', 'LIMIT'].map(kw => (
              <button key={kw} onClick={() => setSqlQuery(q => q + (q ? ' ' : '') + kw + ' ')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#3b82f6', fontSize: '11px', fontFamily: 'monospace', fontWeight: 700, padding: '0' }}>
                {kw}
              </button>
            ))}
            <div style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.15)', fontSize: '11px' }}>Tables: Location · AirQuality · Pollutants · WeatherFactors · DisasterEvent · Alerts · EmissionSources</div>
          </div>
        </div>

        {/* Suggestions dropdown */}
        {sqlFocused && sqlQuery === '' && (
          <div style={{
            position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 50,
            background: '#0d1117', border: '1px solid #1f2937', borderTop: 'none',
            borderRadius: '0 0 16px 16px',
          }}>
            <div style={{ padding: '8px 20px 4px', color: 'rgba(255,255,255,0.2)', fontSize: '10px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Quick Queries</div>
            {SQL_SUGGESTIONS.map((s, i) => (
              <button key={i} onClick={() => { setSqlQuery(s); setSqlFocused(false); }}
                style={{
                  display: 'block', width: '100%', textAlign: 'left',
                  background: 'none', border: 'none', cursor: 'pointer',
                  padding: '10px 20px', color: '#10b981', fontSize: '12px',
                  fontFamily: 'monospace', fontWeight: 500,
                  borderTop: i === 0 ? 'none' : '1px solid rgba(31,41,55,0.5)',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(16,185,129,0.05)'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <span style={{ color: '#3b82f6', marginRight: '6px' }}>›</span>{s}
              </button>
            ))}
            <div style={{ height: '8px' }} />
          </div>
        )}
      </div>

      {/* ── BOTTOM ROW: ALERTS ONLY ───────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Alert Feed */}
        <div style={{ background: '#0d1117', border: '1px solid #1f2937', borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div style={{ padding: '24px', borderBottom: '1px solid #1f2937', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
            <div>
              <div style={{ color: '#fff', fontWeight: 800, fontSize: '18px', letterSpacing: '-0.5px' }}>Action Center / Critical Alerts</div>
              <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px', marginTop: '4px' }}>System identified {activeAlerts.length} active hazardous records</div>
            </div>
            <button onClick={() => setDismissed(prev => [...prev, ...alertsData.map(a => a.alert_id)])}
              style={{ background: 'none', border: '1px solid #1f2937', borderRadius: '8px', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: '11px', fontWeight: 700, padding: '6px 14px', letterSpacing: '0.5px', transition: 'all 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#10b981'; e.currentTarget.style.color = '#10b981'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#1f2937'; e.currentTarget.style.color = 'rgba(255,255,255,0.4)'; }}
            >
              DISMISS ALL RECORDS
            </button>
          </div>

          {/* Alert count summary */}
          <div style={{ padding: '16px 24px', display: 'flex', gap: '12px', flexWrap: 'wrap', borderBottom: '1px solid #1f2937', background: 'rgba(6,8,16,0.2)', flexShrink: 0 }}>
            {Object.entries({ Hazardous: '#ef4444', 'Very Unhealthy': '#8b5cf6', Unhealthy: '#f97316', Moderate: '#eab308' }).map(([level, color]) => {
              const count = activeAlerts.filter(a => a.alert_level === level).length;
              return (
                <div key={level} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: `${color}08`, border: `1px solid ${color}20`, borderRadius: '24px', padding: '6px 16px' }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: color, boxShadow: `0 0 8px ${color}` }} />
                  <span style={{ color, fontSize: '12px', fontWeight: 800, letterSpacing: '0.5px' }}>{level.toUpperCase()}</span>
                  <span style={{ color: '#fff', fontSize: '12px', fontWeight: 900, background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: '10px' }}>{count}</span>
                </div>
              );
            })}
          </div>

          {/* Alert list */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '16px', minHeight: '400px' }}>
            {activeAlerts.length === 0 ? (
              <div style={{ gridColumn: '1/-1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px', color: 'rgba(255,255,255,0.15)', gap: '16px' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', border: '2px dashed rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px' }}>✓</div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '18px', fontWeight: 700, color: 'rgba(255,255,255,0.3)' }}>Zero Active Hazards</div>
                  <p style={{ fontSize: '14px', marginTop: '4px' }}>All system alerts have been cleared and acknowledged.</p>
                </div>
              </div>
            ) : activeAlerts.map(alert => (
              <div key={alert.alert_id} style={{
                background: 'rgba(255,255,255,0.02)', border: '1px solid #1f2937',
                borderLeft: `4px solid ${severityColor[alert.alert_level] || '#374151'}`,
                borderRadius: '12px', padding: '20px',
                position: 'relative', transition: 'all 0.2s',
              }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(16,185,129,0.2)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.borderColor = '#1f2937'; }}
              >
                {/* Dismiss */}
                <button onClick={() => setDismissed(d => [...d, alert.alert_id])}
                  style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.15)', padding: '4px', display: 'flex', transition: 'color 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                  onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.15)'}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '10px', fontWeight: 900, padding: '3px 8px', borderRadius: '6px', background: `${severityColor[alert.alert_level]}15`, color: severityColor[alert.alert_level] || '#fff', letterSpacing: '1px' }}>
                    {alert.alert_level.toUpperCase()}
                  </span>
                  <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px', fontWeight: 700 }}>• {alert.city} Grid</span>
                </div>
                <p style={{ color: '#e5e7eb', fontSize: '14px', lineHeight: '1.6', marginBottom: '16px', paddingRight: '20px', fontWeight: 500 }}>{alert.message}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '11px', fontFamily: 'monospace' }}>{alert.triggered_at}</span>
                  </div>
                  <span style={{ color: severityColor[alert.alert_level], fontSize: '11px', fontWeight: 800, background: `${severityColor[alert.alert_level]}10`, padding: '2px 10px', borderRadius: '20px', border: `1px solid ${severityColor[alert.alert_level]}20` }}>AQI ≥ {alert.aqi_threshold}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}