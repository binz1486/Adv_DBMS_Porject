import { useState } from 'react';
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar, 
  ComposedChart, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Cell, ReferenceLine, LabelList 
} from 'recharts';
import { 
  airQualityTrend, alertsData, disasterEvents, 
  monthlyTrend, pollutantsData 
} from '../data/dummyData';

const KPI_DATA = [
  { 
    label: 'Lahore Avg AQI', 
    value: '187', 
    unit: 'AQI', 
    trend: '↑ 4.2%', 
    trendUp: true, 
    color: 'var(--accent-red)',
    icon: '🌫️',
    sparkData: [160, 145, 132, 120, 115, 128, 148, 187]
  },
  { 
    label: 'Active Disasters', 
    value: '2', 
    unit: 'Incidents', 
    trend: '↓ 12%', 
    trendUp: false, 
    color: 'var(--accent-orange)',
    icon: '🚨',
    sparkData: [1, 3, 2, 4, 3, 2, 1, 2]
  },
  { 
    label: 'Critical Alerts', 
    value: '12', 
    unit: 'High Severity', 
    trend: '↑ 2.1%', 
    trendUp: true, 
    color: 'var(--accent-yellow)',
    icon: '🔔',
    sparkData: [5, 8, 12, 9, 11, 14, 10, 12]
  },
  { 
    label: 'Global Emissions', 
    value: '17.4k', 
    unit: 'kt/yr', 
    trend: '↓ 0.8%', 
    trendUp: false, 
    color: 'var(--accent-green)',
    icon: '🏭',
    sparkData: [18.2, 18.0, 17.8, 17.7, 17.5, 17.6, 17.5, 17.4]
  }
];

const KPICard = ({ item }) => (
  <div 
    className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-5 card-hover shadow-lg hover:shadow-2xl transition-all relative overflow-hidden group"
    style={{ '--shadow-color': `${item.color}20` }}
  >
    {/* Subtle Glow */}
    <div className="absolute -top-12 -right-12 w-24 h-24 blur-[60px] opacity-20 transition-opacity group-hover:opacity-40" style={{ backgroundColor: item.color }}></div>
    
    <div className="flex items-start justify-between mb-4 relative z-10">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl bg-[var(--bg-base)] border border-[var(--border)]" style={{ color: item.color }}>
        {item.icon}
      </div>
      <div className={`px-2 py-1 rounded text-[10px] font-bold ${item.trendUp ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'}`}>
        {item.trend}
      </div>
    </div>
    
    <div className="relative z-10">
      <h3 className="text-[var(--text-muted)] text-[11px] font-bold uppercase tracking-widest">{item.label}</h3>
      <div className="flex items-baseline gap-1 mt-1">
        <span className="text-3xl font-black text-[var(--text-primary)]">{item.value}</span>
        <span className="text-xs font-bold text-[var(--text-muted)]">{item.unit}</span>
      </div>
    </div>

    {/* Sparkline */}
    <div className="h-10 mt-4 -mx-2 opacity-50 group-hover:opacity-100 transition-opacity">
      <div className="w-full overflow-hidden min-w-0 h-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={item.sparkData.map((v, i) => ({ v, i }))}>
            <Line 
              type="monotone" 
              dataKey="v" 
              stroke={item.color} 
              strokeWidth={2} 
              dot={false} 
              animationDuration={1500}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = monthlyTrend.find(m => m.month === label) || {};
    return (
      <div className="bg-[var(--bg-card)] border border-[var(--border)] p-3 rounded-xl shadow-2xl backdrop-blur-md">
        <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-2">City Stats: {label}</p>
        <div className="space-y-1.5">
          <div className="flex justify-between items-center gap-8">
            <span className="text-xs text-[var(--text-secondary)]">Avg AQI</span>
            <span className="text-xs font-bold text-[var(--accent-blue)]">{payload[0].value}</span>
          </div>
          <div className="flex justify-between items-center gap-8">
            <span className="text-xs text-[var(--text-secondary)]">Max AQI</span>
            <span className="text-xs font-bold text-[var(--accent-red)]">{payload[1].value}</span>
          </div>
          <div className="flex justify-between items-center gap-8">
            <span className="text-xs text-[var(--text-secondary)]">Pollutant</span>
            <span className="text-xs font-bold text-[var(--accent-purple)]">{data.dominant_pollutant || 'N/A'}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [expandedRow, setExpandedRow] = useState(null);

  const topEmittingCities = pollutantsData
    .map(p => ({ city: p.city, value: p.co2 + p.so2 + p.no2 }))
    .sort((a, b) => b.value - a.value);

  return (
    <div className="w-full max-w-full space-y-6 pb-10">
      {/* Row 1 — KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {KPI_DATA.map(item => <KPICard key={item.label} item={item} />)}
      </div>

      {/* Row 2 — Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* AQI Trend */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">City Performance Trend</h3>
              <p className="text-xs text-[var(--text-muted)] font-medium">Lahore AQI Monthly Analysis</p>
            </div>
            <div className="flex gap-2">
              <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[var(--bg-base)] border border-[var(--border)]">
                <div className="w-2 h-2 rounded-full bg-[var(--accent-blue)]"></div>
                <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase">Avg</span>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[var(--bg-base)] border border-[var(--border)]">
                <div className="w-2 h-2 rounded-full bg-[var(--accent-red)]"></div>
                <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase">Max</span>
              </div>
            </div>
          </div>
          
          <div className="h-[300px] -ml-6">
            <div className="w-full overflow-hidden min-w-0 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={monthlyTrend}>
                  <defs>
                    <linearGradient id="aqiGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--accent-blue)" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="var(--accent-blue)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} opacity={0.3} />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'var(--text-muted)', fontSize: 10, fontWeight: 600 }} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'var(--text-muted)', fontSize: 10, fontWeight: 600 }} 
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--border)', strokeWidth: 1 }} />
                  <Area 
                    type="monotone" 
                    dataKey="avg_aqi" 
                    fill="url(#aqiGrad)" 
                    stroke="var(--accent-blue)" 
                    strokeWidth={3} 
                    animationDuration={1500}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="max_aqi" 
                    stroke="var(--accent-red)" 
                    strokeWidth={2} 
                    strokeDasharray="5 5" 
                    dot={{ r: 4, fill: 'var(--bg-card)', stroke: 'var(--accent-red)', strokeWidth: 2 }} 
                    activeDot={{ r: 6 }}
                    animationDuration={1500}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Top Emitting Cities */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-6 text-white ">
          <div className="mb-8">
            <h3 className="text-lg font-bold text-[var(--text-primary)]">Top Emitting Locations</h3>
            <p className="text-xs text-[var(--text-muted)] font-medium">Carbon & Sulphur cumulative load</p>
          </div>
          
          <div className="h-[300px]">
            <div className="w-full overflow-hidden min-w-0 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topEmittingCities} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} opacity={0.3} />
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="city" 
                    type="category" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'var(--text-primary)', fontSize: 12, fontWeight: 700 }} 
                  />
                  <Tooltip 
                    cursor={{ fill: 'var(--bg-hover)', opacity: 0.4 }} 
                    contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} 
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={24} animationDuration={1500}>
                    {topEmittingCities.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={[
                          'var(--accent-red)', 
                          'var(--accent-orange)', 
                          'var(--accent-yellow)', 
                          'var(--accent-blue)', 
                          'var(--accent-green)'
                        ][index % 5]} 
                      />
                    ))}
                    <LabelList dataKey="value" position="right" style={{ fill: 'var(--text-secondary)', fontSize: 11, fontWeight: 600 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3 — Multi Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Left: Disaster Table */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-sm">
          <div className="p-6 border-b border-[var(--border)] flex justify-between items-center">
            <h3 className="font-bold text-[var(--text-primary)]">Critical Events Register</h3>
            <span className="text-[10px] font-bold text-[var(--accent-green)] bg-emerald-500/10 px-2 py-1 rounded">LIVE MONITORING</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--bg-base)]/50">
                  <th className="px-6 py-4 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Type</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Location</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest text-center">Status</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest text-right">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {disasterEvents.map((event, idx) => (
                  <React.Fragment key={event.disaster_id}>
                    <tr 
                      onClick={() => setExpandedRow(expandedRow === idx ? null : idx)}
                      className={`hover:bg-[var(--bg-hover)] cursor-pointer transition-colors border-l-4 
                        ${event.severity_level === 'Critical' ? 'border-[var(--accent-red)]' : 
                          event.severity_level === 'High' ? 'border-[var(--accent-orange)]' : 
                          'border-[var(--accent-yellow)]'}`}
                    >
                      <td className="px-6 py-4">
                        <div className="font-bold text-[var(--text-primary)] text-sm">{event.disaster_type}</div>
                        <div className="text-[10px] text-[var(--text-muted)] font-medium mt-0.5">{event.started_at}</div>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-[var(--text-secondary)]">{event.city}</td>
                      <td className="px-6 py-4 text-center">
                        {!event.ended_at ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/10 text-red-500 text-[10px] font-black uppercase">
                            <span className="w-1.5 h-1.5 bg-red-500 rounded-full pulse-dot"></span> Ongoing
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full bg-[var(--bg-base)] text-[var(--text-muted)] text-[10px] font-bold uppercase">Resolved</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-xs font-mono text-[var(--text-muted)]">#{event.disaster_id.toString().padStart(3, '0')}</span>
                      </td>
                    </tr>
                    {expandedRow === idx && (
                      <tr className="bg-[var(--bg-base)]/30">
                        <td colSpan="4" className="px-6 py-4 italic text-sm text-[var(--text-secondary)] leading-relaxed">
                          <div className="grid grid-cols-3 gap-6 py-2">
                            <div>
                              <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase mb-1">Impact Area</p>
                              <p className="font-bold">{event.affected_area_km2} km²</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase mb-1">Casualties</p>
                              <p className="font-bold text-[var(--accent-red)]">{event.casualties_count}</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase mb-1">AQI Impact</p>
                              <p className="font-bold">Significant Peak</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 40%: Alert Feed */}
        <div className="xl:col-span-4 flex flex-col gap-4">
          <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-6 flex-1 flex flex-col min-h-[400px]">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-[var(--text-primary)]">Action Center</h3>
              <button className="text-[10px] font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] uppercase tracking-widest transition-colors">Clear All</button>
            </div>
            <div className="space-y-3 overflow-y-auto max-h-[500px] pr-2">
              {alertsData.map(alert => (
                <div 
                  key={alert.alert_id} 
                  className="bg-[var(--bg-base)] border border-[var(--border)] rounded-xl p-4 flex gap-4 card-hover hover:border-[var(--border-hover)] group relative"
                >
                  <div className={`w-1 h-full absolute left-0 top-0 rounded-l-xl
                    ${alert.alert_level === 'Hazardous' ? 'bg-[var(--accent-red)]' : 
                      alert.alert_level === 'Very Unhealthy' ? 'bg-[var(--accent-purple)]' : 
                      alert.alert_level === 'Unhealthy' ? 'bg-[var(--accent-orange)]' : 
                      'bg-[var(--accent-yellow)]'}`}
                  ></div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded
                          ${alert.alert_level === 'Hazardous' ? 'bg-red-500/20 text-red-500' : 
                            alert.alert_level === 'Very Unhealthy' ? 'bg-purple-500/20 text-purple-500' : 
                            'bg-orange-500/20 text-orange-500'}`}
                        >
                          {alert.alert_level}
                        </span>
                        <span className="text-[10px] font-bold text-[var(--text-muted)]">{alert.city}</span>
                      </div>
                      <button className="opacity-0 group-hover:opacity-100 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-all">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" /></svg>
                      </button>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] font-medium leading-relaxed">{alert.message}</p>
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-[var(--border)] border-dashed">
                      <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-tighter">{alert.triggered_at}</span>
                      <div className="flex items-center gap-1">
                        <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase">Threshold</span>
                        <span className="text-[10px] font-black text-[var(--text-primary)]">{alert.aqi_threshold}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// React import fix for fragments
import React from 'react';