import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { intelligenceApi } from '../services/api';
import SqlConsole from '../components/core/SqlConsole';
import { useThemeColors } from '../utils/theme';

const SQL_SUGGESTIONS = [
  'SELECT * FROM AirQuality WHERE aqi_value > 200',
  'SELECT city_name, AVG(aqi_value) FROM Location JOIN AirQuality',
  'SELECT disaster_type, COUNT(*) FROM DisasterEvent GROUP BY disaster_type',
  'SELECT * FROM Alerts WHERE alert_level = "Hazardous"',
  'SELECT location_id, MAX(pm25_level) FROM Pollutants',
];

export default function Dashboard() {
  const t = useThemeColors();
  const [dismissedAlerts, setDismissed]  = useState([]);
  const [clock, setClock]                = useState(new Date());
  const [sessionDuration, setSessionDur] = useState(0);
  const [alertsData, setAlertsData]      = useState([]);
  const [pollutantsData, setPollutants]  = useState([]);

  useEffect(() => {
    const t = setInterval(() => {
      setClock(new Date());
      setSessionDur(s => s + 1);
    }, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [alertsRes, pollRes, aqiRes, disasterRes, emissionRes] = await Promise.allSettled([
          intelligenceApi.getAirQuality(),
          intelligenceApi.getPollutants(),
          intelligenceApi.getAQILatest(),
          intelligenceApi.getDisasters(),
          intelligenceApi.getEmissions(),
        ]);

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
        }

        if (pollRes.status === 'fulfilled') {
          setPollutants(pollRes.value.data);
        }
      } catch (err) {
        console.warn('Some dashboard feeds unavailable:', err.message);
      }
    };
    loadDashboard();
  }, []);

  const activeAlerts = alertsData.filter(a => !dismissedAlerts.includes(a.alert_id));
  const severityColor = { Hazardous: '#ef4444', 'Very Unhealthy': '#8b5cf6', Unhealthy: '#f97316', Moderate: '#eab308' };

  return (
    <div style={{ width: '100%', maxWidth: '100%', paddingBottom: '40px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* ── SESSION + ADMIN BAR ─────────────────────────────────── */}
      <div style={{
        background: t.bgSurface, border: `1px solid ${t.border}`,
        borderRadius: '16px', padding: '16px 24px',
        display: 'flex', alignItems: 'center', gap: '0', flexWrap: 'wrap',
        boxShadow: t.isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)',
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
            <div style={{ color: t.textWhite, fontWeight: 700, fontSize: '14px' }}>Binz Admin</div>
            <div style={{ color: t.textDimmer, fontSize: '11px' }}>admin@ahie.com · System Analyst</div>
          </div>
        </div>

        <div style={{ width: '1px', height: '36px', background: t.separator, margin: '0 24px', flexShrink: 0 }} />

        <div style={{ display: 'flex', gap: '28px', flexWrap: 'wrap' }}>
          {[
            { label: 'LAST LOGIN',   value: 'Today, 10:58 AM', color: t.textSecondary },
            { label: 'PREV SESSION', value: 'Jun 04, 2025 — 2h 14m', color: t.textDim },
            { label: 'ROLE',         value: 'Super Admin', color: '#3b82f6' },
          ].map(item => (
            <div key={item.label}>
              <div style={{ color: t.textDimmest, fontSize: '9px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '3px' }}>{item.label}</div>
              <div style={{ color: item.color, fontSize: '12px', fontWeight: 600 }}>{item.value}</div>
            </div>
          ))}
        </div>

        <div style={{ width: '1px', height: '36px', background: t.separator, margin: '0 24px', flexShrink: 0 }} />

        <div style={{ textAlign: 'right' }}>
          <div style={{ color: t.textWhite, fontSize: '20px', fontWeight: 800, fontVariantNumeric: 'tabular-nums', letterSpacing: '1px' }}>
            {clock.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          <div style={{ color: t.textDimmer, fontSize: '11px' }}>
            {clock.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
          </div>
        </div>
      </div>

      {/* ── SQL SEARCH ENGINE ────────────────────────────────────── */}
      <SqlConsole />

      {/* ── BOTTOM ROW: ALERTS ───────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{
          background: t.bgSurface, border: `1px solid ${t.border}`,
          borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column', minWidth: 0,
          boxShadow: t.isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)',
        }}>
          {/* Header */}
          <div style={{ padding: '24px', borderBottom: `1px solid ${t.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
            <div>
              <div style={{ color: t.textWhite, fontWeight: 800, fontSize: '18px', letterSpacing: '-0.5px' }}>Action Center / Critical Alerts</div>
              <div style={{ color: t.textDimmer, fontSize: '12px', marginTop: '4px' }}>System identified {activeAlerts.length} active hazardous records</div>
            </div>
            <button onClick={() => setDismissed(prev => [...prev, ...alertsData.map(a => a.alert_id)])}
              style={{
                background: 'none', border: `1px solid ${t.border}`, borderRadius: '8px', cursor: 'pointer',
                color: t.textDim, fontSize: '11px', fontWeight: 700, padding: '6px 14px', letterSpacing: '0.5px', transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#10b981'; e.currentTarget.style.color = '#10b981'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = t.border; e.currentTarget.style.color = t.textDim; }}
            >
              DISMISS ALL RECORDS
            </button>
          </div>

          {/* Alert count pills */}
          <div style={{ padding: '16px 24px', display: 'flex', gap: '12px', flexWrap: 'wrap', borderBottom: `1px solid ${t.border}`, background: t.bgCard, flexShrink: 0 }}>
            {Object.entries({ Hazardous: '#ef4444', 'Very Unhealthy': '#8b5cf6', Unhealthy: '#f97316', Moderate: '#eab308' }).map(([level, color]) => {
              const count = activeAlerts.filter(a => a.alert_level === level).length;
              return (
                <div key={level} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: `${color}10`, border: `1px solid ${color}25`, borderRadius: '24px', padding: '6px 16px' }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: color, boxShadow: `0 0 8px ${color}` }} />
                  <span style={{ color, fontSize: '12px', fontWeight: 800, letterSpacing: '0.5px' }}>{level.toUpperCase()}</span>
                  <span style={{ color: t.textWhite, fontSize: '12px', fontWeight: 900, background: t.pillBg, padding: '2px 8px', borderRadius: '10px' }}>{count}</span>
                </div>
              );
            })}
          </div>

          {/* Alert cards */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '16px', minHeight: '400px' }}>
            {activeAlerts.length === 0 ? (
              <div style={{ gridColumn: '1/-1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px', color: t.textDimmest, gap: '16px' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', border: `2px dashed ${t.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px' }}>✓</div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '18px', fontWeight: 700, color: t.textDim }}>Zero Active Hazards</div>
                  <p style={{ fontSize: '14px', marginTop: '4px', color: t.textDimmest }}>All system alerts have been cleared and acknowledged.</p>
                </div>
              </div>
            ) : activeAlerts.map(alert => (
              <div key={alert.alert_id} style={{
                background: t.bgCard, border: `1px solid ${t.border}`,
                borderLeft: `4px solid ${severityColor[alert.alert_level] || t.border}`,
                borderRadius: '12px', padding: '20px',
                position: 'relative', transition: 'all 0.2s',
              }}
                onMouseEnter={e => { e.currentTarget.style.background = t.bgHover; e.currentTarget.style.borderColor = 'rgba(16,185,129,0.2)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = t.bgCard; e.currentTarget.style.borderColor = t.border; }}
              >
                <button onClick={() => setDismissed(d => [...d, alert.alert_id])}
                  style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', color: t.textDimmest, padding: '4px', display: 'flex', transition: 'color 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                  onMouseLeave={e => e.currentTarget.style.color = t.textDimmest}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '10px', fontWeight: 900, padding: '3px 8px', borderRadius: '6px', background: `${severityColor[alert.alert_level]}15`, color: severityColor[alert.alert_level] || t.textPrimary, letterSpacing: '1px' }}>
                    {alert.alert_level.toUpperCase()}
                  </span>
                  <span style={{ color: t.textDim, fontSize: '12px', fontWeight: 700 }}>• {alert.city} Grid</span>
                </div>
                <p style={{ color: t.textSecondary, fontSize: '14px', lineHeight: '1.6', marginBottom: '16px', paddingRight: '20px', fontWeight: 500 }}>{alert.message}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `1px solid ${t.borderLight}`, paddingTop: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={t.textDimmest} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    <span style={{ color: t.textDimmest, fontSize: '11px', fontFamily: 'monospace' }}>{alert.triggered_at}</span>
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