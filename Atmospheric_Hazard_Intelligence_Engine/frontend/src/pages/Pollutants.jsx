import { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Cell, ReferenceLine, LabelList 
} from 'recharts';
import { pollutantsData } from '../data/dummyData';

const POLLUTANTS_META = {
  pm25: { name: 'PM2.5', full: 'Fine Particulates', limit: 15, unit: 'µg/m³', color: 'var(--accent-red)' },
  pm10: { name: 'PM10', full: 'Coarse Particulates', limit: 45, unit: 'µg/m³', color: 'var(--accent-orange)' },
  no2: { name: 'NO₂', full: 'Nitrogen Dioxide', limit: 25, unit: 'ppb', color: 'var(--accent-purple)' },
  so2: { name: 'SO₂', full: 'Sulfur Dioxide', limit: 40, unit: 'ppb', color: 'var(--accent-yellow)' },
  co2: { name: 'CO₂', full: 'Carbon Dioxide', limit: 400, unit: 'ppm', color: 'var(--accent-blue)' },
  co: { name: 'CO', full: 'Carbon Monoxide', limit: 4, unit: 'mg/m³', color: 'var(--accent-green)' },
};

export default function Pollutants() {
  const [activePollutant, setActivePollutant] = useState('pm25');

  const selectedMeta = POLLUTANTS_META[activePollutant];
  const chartData = pollutantsData.map(p => ({
    city: p.city,
    val: p[activePollutant]
  }));

  const lahorePollutantData = pollutantsData.find(p => p.city === 'Lahore') || {};

  return (
    <div className="w-full max-w-full space-y-6 pb-10">
      {/* Pollutant Selector Pills */}
      <div className="flex flex-wrap gap-3">
        {Object.entries(POLLUTANTS_META).map(([key, meta]) => (
          <button
            key={key}
            onClick={() => setActivePollutant(key)}
            className={`flex items-center gap-3 px-5 py-2.5 rounded-xl border transition-all
              ${activePollutant === key 
                ? 'bg-[var(--bg-surface)] border-[var(--accent-green)] text-[var(--accent-green)] shadow-lg shadow-emerald-500/10' 
                : 'bg-[var(--bg-base)] border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:text-[var(--text-secondary)]'}`}
          >
            <div className={`w-2 h-2 rounded-full ${activePollutant === key ? 'bg-[var(--accent-green)]' : 'bg-[var(--text-muted)] opacity-30'}`}></div>
            <span className="font-bold text-sm tracking-tight">{meta.name}</span>
          </button>
        ))}
      </div>

      {/* Main Comparison Chart */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-8 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-8">
           <div className="text-right">
              <span className="text-[10px] font-black text-[var(--text-muted)] tracking-[0.3em] uppercase">WHO GLOBAL LIMIT</span>
              <p className="text-xl font-black text-[var(--accent-red)]">{selectedMeta.limit} {selectedMeta.unit}</p>
           </div>
        </div>
        
        <div className="mb-12">
          <h3 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">{selectedMeta.full} ({selectedMeta.name})</h3>
          <p className="text-xs text-[var(--text-muted)] font-medium mt-1">Cross-city concentration analysis vs. Safety Guidelines</p>
        </div>

        <div className="h-[400px] -ml-6">
          <div className="w-full overflow-hidden min-w-0 h-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} opacity={0.3} />
                <XAxis 
                  dataKey="city" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'var(--text-secondary)', fontSize: 12, fontWeight: 800 }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'var(--text-muted)', fontSize: 10, fontWeight: 600 }} 
                />
                <Tooltip 
                  cursor={{ fill: 'var(--bg-hover)', opacity: 0.3 }}
                  contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
                />
                <ReferenceLine 
                  y={selectedMeta.limit} 
                  stroke="var(--accent-red)" 
                  strokeDasharray="8 8" 
                  strokeWidth={2}
                  label={{ 
                    value: 'WHO SAFE', 
                    position: 'insideTopLeft', 
                    fill: 'var(--accent-red)', 
                    fontSize: 10, 
                    fontWeight: 900,
                    offset: 10 
                  }} 
                />
                <Bar 
                  dataKey="val" 
                  radius={[8, 8, 0, 0]} 
                  barSize={60} 
                  animationDuration={1500}
                >
                  {chartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.val > selectedMeta.limit ? 'var(--accent-red)' : 'var(--accent-green)'} 
                      fillOpacity={0.8}
                    />
                  ))}
                  <LabelList 
                    dataKey="val" 
                    position="top" 
                    style={{ fill: 'var(--text-primary)', fontSize: 12, fontWeight: 800 }} 
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Mini Cards Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {Object.entries(POLLUTANTS_META).map(([key, meta]) => {
          const val = lahorePollutantData[key];
          const isDanger = val > meta.limit;
          const progress = Math.min(100, (val / (meta.limit * 2)) * 100);
          
          return (
            <div key={key} className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-6 card-hover relative group">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h4 className="font-black text-[var(--text-primary)] text-lg leading-tight">{meta.name}</h4>
                  <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">{meta.full}</p>
                </div>
                <div className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${isDanger ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                  {isDanger ? 'Critical' : 'Stable'}
                </div>
              </div>

              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-3xl font-black text-[var(--text-primary)] tabular-nums">{val}</span>
                <span className="text-xs font-bold text-[var(--text-muted)] uppercase">{meta.unit}</span>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[9px] font-bold uppercase text-[var(--text-muted)]">
                  <span>Exposure Scale</span>
                  <span className={isDanger ? 'text-red-500' : 'text-emerald-500'}>Limit: {meta.limit}</span>
                </div>
                <div className="h-1.5 w-full bg-[var(--bg-base)] rounded-full overflow-hidden border border-[var(--border)]">
                  <div 
                    className={`h-full transition-all duration-1000 ${isDanger ? 'bg-[var(--accent-red)] shadow-[0_0_10px_rgba(239,68,68,0.4)]' : 'bg-[var(--accent-green)]'}`}
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Global Comparative Matrix */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-[var(--border)] bg-[var(--bg-base)]/30">
          <h3 className="font-bold text-sm text-[var(--text-primary)] tracking-wide">City-Pollutant Concentration Matrix</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[var(--bg-base)]/50 border-b border-[var(--border)]">
                <th className="px-6 py-4 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest sticky left-0 bg-[var(--bg-surface)]">Location</th>
                {Object.values(POLLUTANTS_META).map(m => (
                    <th key={m.name} className="px-6 py-4 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest text-center">{m.name} ({m.unit})</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {pollutantsData.map((row, i) => (
                <tr key={i} className="hover:bg-[var(--bg-hover)] transition-colors">
                  <td className="px-6 py-4 font-black text-sm text-[var(--text-primary)] sticky left-0 bg-[var(--bg-surface)] group-hover:bg-[var(--bg-hover)]">{row.city}</td>
                  {Object.entries(POLLUTANTS_META).map(([key, meta]) => {
                    const isOver = row[key] > meta.limit;
                    return (
                      <td key={key} className={`px-6 py-4 text-center font-mono text-sm font-bold ${isOver ? 'text-red-500' : 'text-[var(--text-secondary)]'}`}>
                        {row[key]}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
