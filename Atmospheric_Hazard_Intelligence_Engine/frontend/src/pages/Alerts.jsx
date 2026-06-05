import { useState } from 'react';
import { alertsData } from '../data/dummyData';

const SEVERITY_LOGIC = {
  Hazardous: { color: 'var(--accent-red)', icon: '🛑' },
  'Very Unhealthy': { color: 'var(--accent-purple)', icon: '☣️' },
  Unhealthy: { color: 'var(--accent-orange)', icon: '⚠️' },
  Moderate: { color: 'var(--accent-yellow)', icon: '🕒' },
};

export default function Alerts() {
  const [filter, setFilter] = useState('All');
  const [readAlerts, setReadAlerts] = useState(new Set());
  const [dismissedAlerts, setDismissedAlerts] = useState(new Set());

  const toggleRead = (id) => {
    const next = new Set(readAlerts);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setReadAlerts(next);
  };

  const dismissAlert = (e, id) => {
    e.stopPropagation();
    const next = new Set(dismissedAlerts);
    next.add(id);
    setDismissedAlerts(next);
  };

  const filteredAlerts = (filter === 'All' 
    ? alertsData 
    : alertsData.filter(a => a.alert_level === filter)
  ).filter(a => !dismissedAlerts.has(a.alert_id));

  return (
    <div className="w-full max-w-full space-y-6 pb-10">
      {/* Summary Bar */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-4 flex flex-wrap gap-8 items-center justify-center">
        {Object.entries(SEVERITY_LOGIC).map(([level, meta]) => (
          <div key={level} className="flex items-center gap-3">
             <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: meta.color }}></div>
             <span className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest">{level}</span>
             <span className="text-sm font-black text-[var(--text-primary)]">
               {alertsData.filter(a => a.alert_level === level && !dismissedAlerts.has(a.alert_id)).length}
             </span>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-2 pt-2">
        {['All', ...Object.keys(SEVERITY_LOGIC)].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-6 py-2.5 rounded-xl border text-[11px] font-black uppercase tracking-widest transition-all
              ${filter === f 
                ? 'bg-[var(--bg-surface)] border-[var(--accent-green)] text-[var(--accent-green)] shadow-lg shadow-emerald-500/10' 
                : 'bg-[var(--bg-base)] border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]'}`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Alert Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {filteredAlerts.map(alert => {
          const isRead = readAlerts.has(alert.alert_id);
          const meta = SEVERITY_LOGIC[alert.alert_level];
          
          return (
            <div 
              key={alert.alert_id}
              onClick={() => toggleRead(alert.alert_id)}
              className={`group bg-[var(--bg-surface)] border rounded-3xl p-6 transition-all cursor-pointer relative overflow-hidden
                ${isRead ? 'opacity-40 grayscale border-[var(--border)]' : 'hover:shadow-2xl hover:shadow-black/60 border-[var(--border)] hover:border-[var(--border-hover)]'}`}
            >
              {/* Colored left strip & top gradient */}
              <div className="absolute top-0 left-0 w-1.5 h-full" style={{ backgroundColor: meta.color }}></div>
              <div className="absolute top-0 left-0 w-full h-12 opacity-5" style={{ background: `linear-gradient(to bottom, ${meta.color}, transparent)` }}></div>
              
              <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl bg-[var(--bg-base)] border border-[var(--border)] shadow-inner">
                     {meta.icon}
                   </div>
                   <div>
                      <span className="text-[10px] font-black uppercase tracking-[0.2em]" style={{ color: meta.color }}>{alert.alert_level}</span>
                      <p className="text-[10px] font-bold text-[var(--text-muted)] mt-1 uppercase">{alert.city} Tracking • {alert.triggered_at}</p>
                   </div>
                </div>
                <button 
                  onClick={(e) => dismissAlert(e, alert.alert_id)}
                  className="opacity-0 group-hover:opacity-100 text-[var(--text-muted)] hover:text-[var(--accent-red)] transition-all p-1"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" /></svg>
                </button>
              </div>

              <p className={`text-sm font-medium leading-relaxed mb-8 transition-colors ${isRead ? 'text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                {alert.message}
              </p>

              <div className="flex items-center justify-between pt-6 border-t border-[var(--border)] border-dashed relative z-10">
                 <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest">Protocol</span>
                    <span className="px-2 py-0.5 rounded-full bg-[var(--bg-base)] border border-[var(--border)] text-[9px] font-black text-[var(--text-primary)] uppercase">Standard AQI</span>
                 </div>
                 <div className="flex flex-col items-end">
                    <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase mb-0.5">Threshold</span>
                    <span className="text-xl font-black tabular-nums tracking-tighter text-[var(--text-primary)]">{alert.aqi_threshold}</span>
                 </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}