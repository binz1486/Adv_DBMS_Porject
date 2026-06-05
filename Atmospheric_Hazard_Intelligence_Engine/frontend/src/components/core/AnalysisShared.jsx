import { CartesianGrid } from 'recharts';

export const C = ['#10b981','#3b82f6','#f59e0b','#ef4444','#8b5cf6','#06b6d4'];
export const TT_STYLE = { backgroundColor:'#0d1117', borderColor:'#1e2433', borderRadius:'10px', color:'#e2e8f0', fontSize:'12px' };
export const TICK = { fill:'rgba(148,163,184,0.6)', fontSize:10, fontWeight:700 };
export const GRID = <CartesianGrid strokeDasharray="3 3" stroke="#1e2433" opacity={0.5} />;
export const H = 260; // default chart height

export const ViewPills = ({ views, active, onSelect }) => (
  <div style={{ display:'flex', gap:'8px', marginBottom:'28px', flexWrap:'wrap' }}>
    {views.map(v => (
      <button key={v} onClick={() => onSelect(v)} style={{
        padding:'6px 18px', borderRadius:'20px', fontSize:'12px', fontWeight:700,
        border: active === v ? 'none' : '1px solid #1e2433',
        background: active === v ? '#10b981' : 'rgba(255,255,255,0.03)',
        color: active === v ? '#fff' : 'rgba(148,163,184,0.7)',
        cursor:'pointer', transition:'all 0.15s',
      }}>{v}</button>
    ))}
  </div>
);

export const ChartBox = ({ title, children, style }) => (
  <div style={{
    background:'rgba(255,255,255,0.03)', border:'1px solid #1e2433',
    borderRadius:'20px', padding:'28px', ...style,
  }}>
    {title && <div style={{ fontSize:'12px', fontWeight:700, color:'rgba(148,163,184,0.7)', marginBottom:'20px', textTransform:'uppercase', letterSpacing:'1px' }}>{title}</div>}
    {children}
  </div>
);
