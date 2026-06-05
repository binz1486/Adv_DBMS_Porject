import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, LabelList
} from 'recharts';
import { emissionSources } from '../data/dummyData';

const COLORS = [
  'var(--accent-blue)', 
  'var(--accent-green)', 
  'var(--accent-purple)', 
  'var(--accent-orange)', 
  'var(--accent-red)', 
  'var(--accent-yellow)'
];

export default function Emissions() {
  const totalEmissions = emissionSources.reduce((acc, curr) => acc + curr.emission_rate, 0);

  const citySummary = emissionSources.reduce((acc, curr) => {
    acc[curr.city] = (acc[curr.city] || 0) + curr.emission_rate;
    return acc;
  }, {});

  const cityChartData = Object.entries(citySummary).map(([city, val]) => ({
    city, val
  })).sort((a,b) => b.val - a.val);

  return (
    <div className="w-full max-w-full space-y-6 pb-10">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Source Share (Pie/Donut) */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-3xl p-8 flex flex-col items-center">
           <div className="w-full mb-8">
              <h3 className="text-lg font-black text-[var(--text-primary)] uppercase tracking-tight">System Share by Sector</h3>
              <p className="text-xs text-[var(--text-muted)] font-bold mt-1">Relative load distribution per emission source type</p>
           </div>
           
           <div className="w-full h-[320px] relative">
              <div className="w-full overflow-hidden min-w-0 h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', borderRadius: '12px' }}
                    />
                    <Pie
                      data={emissionSources}
                      cx="50%" cy="50%"
                      innerRadius={80}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="emission_rate"
                      nameKey="source_type"
                      animationDuration={1500}
                    >
                      {emissionSources.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-2">
                 <span className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.2em] mb-1">Total Output</span>
                 <span className="text-3xl font-black text-[var(--text-primary)] tabular-nums">{totalEmissions.toLocaleString()}</span>
                 <span className="text-[9px] font-bold text-[var(--accent-green)] border border-[var(--accent-green)]/30 px-2 py-0.5 rounded-full mt-2 bg-[var(--accent-green)]/5 uppercase">KT/YR</span>
              </div>
           </div>

           <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 w-full mt-8">
              {emissionSources.map((s, idx) => (
                <div key={s.source_type} className="flex items-center gap-2">
                   <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                   <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-tighter truncate">{s.source_type}</span>
                </div>
              ))}
           </div>
        </div>

        {/* City Comparison (Horizontal Bars) */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-3xl p-8 text-white">
           <div className="mb-10">
              <h3 className="text-lg font-black text-[var(--text-primary)] uppercase tracking-tight">Geographic Load Index</h3>
              <p className="text-xs text-[var(--text-muted)] font-bold mt-1">Cumulative atmospheric burden by monitored city</p>
           </div>
           
           <div className="h-[380px]">
              <div className="w-full overflow-hidden min-w-0 h-full">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={cityChartData} layout="vertical" margin={{ left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} opacity={0.3} />
                      <XAxis type="number" hide />
                      <YAxis 
                        dataKey="city" 
                        type="category" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: 'var(--text-primary)', fontSize: 13, fontWeight: 900 }} 
                      />
                      <Tooltip 
                        cursor={{ fill: 'var(--bg-hover)', opacity: 0.4 }}
                        contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                      />
                      <Bar dataKey="val" radius={[0, 6, 6, 0]} barSize={32} animationDuration={1500}>
                        {cityChartData.map((e, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} fillOpacity={0.9} />)}
                        <LabelList dataKey="val" position="right" style={{ fill: 'var(--text-secondary)', fontSize: 11, fontWeight: 800, fontFamily: 'monospace' }} />
                      </Bar>
                   </BarChart>
                </ResponsiveContainer>
              </div>
           </div>
        </div>
      </div>

      {/* Source Cards Grid */}
      <h3 className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.4em] mb-4 text-center">Active Component Asset Tracking</h3>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {emissionSources.map(source => (
          <div key={`${source.city}-${source.source_type}`} className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-6 card-hover relative group">
             <div className="flex justify-between items-start mb-8">
                <div>
                  <h4 className="text-lg font-black text-[var(--text-primary)] leading-tight">{source.source_type}</h4>
                  <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-tighter mt-0.5">{source.city} Grid</p>
                </div>
                <div className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${source.is_active ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                   {source.is_active ? 'Online' : 'Hibernated'}
                </div>
             </div>

             <div className="space-y-6">
                <div>
                   <div className="flex justify-between items-baseline mb-2">
                      <span className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest">Rate</span>
                      <span className="text-xl font-black text-[var(--text-primary)] tabular-nums">{source.emission_rate}<span className="text-[10px] font-normal text-[var(--text-muted)] ml-1">kt/yr</span></span>
                   </div>
                   <div className="h-1 w-full bg-[var(--bg-base)] rounded-full overflow-hidden border border-[var(--border)]">
                      <div 
                        className={`h-full transition-all duration-1000 ${source.is_active ? 'bg-[var(--accent-blue)]' : 'bg-[var(--accent-muted)]'}`}
                        style={{ width: `${(source.emission_rate / 6000) * 100}%` }}
                      ></div>
                   </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[var(--border)] border-dashed">
                   <div className="flex items-center gap-1.5 grayscale opacity-50">
                      <div className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)]"></div>
                      <span className="text-[9px] font-black text-[var(--text-muted)] uppercase">Node_ID: {source.city.substring(0,3).toUpperCase()}</span>
                   </div>
                   <button className="text-[10px] font-black text-[var(--accent-blue)] uppercase tracking-widest hover:underline decoration-2 underline-offset-4">Diagnostics ›</button>
                </div>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
}