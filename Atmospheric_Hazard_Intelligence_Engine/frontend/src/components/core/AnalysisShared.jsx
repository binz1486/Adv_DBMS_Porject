import { CartesianGrid } from 'recharts';
import { useThemeColors } from '../../utils/theme';

export const C = ['#10b981','#3b82f6','#f59e0b','#ef4444','#8b5cf6','#06b6d4'];
export const H = 260; // default chart height

/**
 * Theme-aware shared Recharts config — returned as a hook so components
 * can call useChartConfig() and get TT_STYLE, TICK, GRID already themed.
 */
export function useChartConfig() {
  const t = useThemeColors();
  return {
    TT_STYLE: {
      backgroundColor: t.tooltipBg,
      borderColor: t.tooltipBorder,
      borderRadius: '10px',
      color: t.tooltipText,
      fontSize: '12px',
    },
    TICK: { fill: t.tickFill, fontSize: 10, fontWeight: 700 },
    GRID: <CartesianGrid strokeDasharray="3 3" stroke={t.chartGridStroke} opacity={0.5} />,
  };
}

// ── Legacy static exports kept for panels that haven't been updated yet ──
export const TT_STYLE = { backgroundColor:'#0d1117', borderColor:'#1e2433', borderRadius:'10px', color:'#e2e8f0', fontSize:'12px' };
export const TICK = { fill:'rgba(148,163,184,0.6)', fontSize:10, fontWeight:700 };
export const GRID = <CartesianGrid strokeDasharray="3 3" stroke="#1e2433" opacity={0.5} />;

export function ViewPills({ views, active, onSelect }) {
  const t = useThemeColors();
  return (
    <div style={{ display:'flex', gap:'8px', marginBottom:'28px', flexWrap:'wrap' }}>
      {views.map(v => (
        <button key={v} onClick={() => onSelect(v)} style={{
          padding:'6px 18px', borderRadius:'20px', fontSize:'12px', fontWeight:700,
          border: active === v ? 'none' : `1px solid ${t.borderLight}`,
          background: active === v ? '#10b981' : t.bgHover,
          color: active === v ? '#fff' : t.textMuted,
          cursor:'pointer', transition:'all 0.15s',
        }}>{v}</button>
      ))}
    </div>
  );
}

export function ChartBox({ title, children, style }) {
  const t = useThemeColors();
  return (
    <div style={{
      background: t.bgCard,
      border: `1px solid ${t.borderLight}`,
      borderRadius:'20px', padding:'28px', ...style,
    }}>
      {title && <div style={{ fontSize:'12px', fontWeight:700, color: t.textMuted, marginBottom:'20px', textTransform:'uppercase', letterSpacing:'1px' }}>{title}</div>}
      {children}
    </div>
  );
}
