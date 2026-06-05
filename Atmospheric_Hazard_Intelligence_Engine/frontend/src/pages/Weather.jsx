import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar, 
  ComposedChart, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Legend, ReferenceLine
} from 'recharts';
import { weatherData } from '../data/dummyData';

const WEATHER_KPI = [
  { label: 'Peak Temperature', value: '38', unit: '°C', month: 'June', icon: '🌡️', color: 'var(--accent-red)' },
  { label: 'Max Humidity', value: '80', unit: '%', month: 'August', icon: '💧', color: 'var(--accent-blue)' },
  { label: 'Max Rainfall', value: '90', unit: 'mm', month: 'August', icon: '🌨️', color: 'var(--accent-purple)' },
  { label: 'Peak Wind', value: '14', unit: 'km/h', month: 'May', icon: '💨', color: 'var(--accent-green)' },
];

export default function Weather() {
  return (
    <div className="w-full max-w-full space-y-6 pb-10">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {WEATHER_KPI.map(kpi => (
          <div key={kpi.label} className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-6 card-hover group shadow-sm">
            <div className="flex items-center justify-between mb-4">
               <div className="w-10 h-10 rounded-xl bg-[var(--bg-base)] border border-[var(--border)] flex items-center justify-center text-xl shadow-inner group-hover:scale-110 transition-transform">
                  {kpi.icon}
               </div>
               <span className="text-[9px] font-black text-[var(--accent-green)] border border-[var(--accent-green)]/20 px-2 py-0.5 rounded bg-[var(--accent-green)]/5 uppercase">Peak Detected</span>
            </div>
            <h4 className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">{kpi.label}</h4>
            <div className="flex items-baseline gap-1 mt-1">
               <span className="text-3xl font-black text-[var(--text-primary)]" style={{ color: kpi.color }}>{kpi.value}</span>
               <span className="text-xs font-bold text-[var(--text-muted)]">{kpi.unit}</span>
            </div>
            <p className="text-[10px] text-[var(--text-muted)] mt-4 font-bold uppercase">{kpi.month} Record</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Main Composed Chart: Temp vs Rainfall */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-3xl p-8 text-white">
           <div className="flex items-center justify-between mb-10">
              <div>
                <h3 className="text-lg font-black text-[var(--text-primary)] uppercase tracking-tight">Environmental Corelation</h3>
                <p className="text-xs text-[var(--text-muted)] font-bold mt-1">Thermal profile vs Precipitation levels (Lahore 2023)</p>
              </div>
              <div className="flex gap-4">
                 <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-[var(--accent-red)]"></div>
                    <span className="text-[10px] font-black text-[var(--text-muted)] uppercase">Temp</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-[var(--accent-blue)]"></div>
                    <span className="text-[10px] font-black text-[var(--text-muted)] uppercase">Rain</span>
                 </div>
              </div>
           </div>
           
           <div className="h-[300px] -ml-6">
              <div className="w-full overflow-hidden min-w-0 h-full">
                <ResponsiveContainer width="100%" height="100%">
                   <ComposedChart data={weatherData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} opacity={0.3} />
                      <XAxis 
                        dataKey="month" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 800 }} 
                      />
                      <YAxis 
                        yId="left" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: 'var(--text-muted)', fontSize: 10, fontWeight: 600 }} 
                      />
                      <YAxis 
                        yId="right" 
                        orientation="right" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: 'var(--text-muted)', fontSize: 10, fontWeight: 600 }} 
                      />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', borderRadius: '12px' }}
                      />
                      <Bar 
                        yId="right" 
                        dataKey="rainfall" 
                        barSize={40} 
                        fill="var(--accent-blue)" 
                        fillOpacity={0.2} 
                        stroke="var(--accent-blue)" 
                        strokeWidth={1} 
                        radius={[6, 6, 0, 0]}
                        animationDuration={1500}
                      />
                      <Line 
                        yId="left" 
                        type="monotone" 
                        dataKey="temperature" 
                        stroke="var(--accent-red)" 
                        strokeWidth={4} 
                        dot={{ r: 5, fill: 'var(--bg-card)', stroke: 'var(--accent-red)', strokeWidth: 3 }} 
                        activeDot={{ r: 8 }}
                        animationDuration={1500}
                      />
                   </ComposedChart>
                </ResponsiveContainer>
              </div>
           </div>
        </div>

        {/* Humidity Area Chart */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-3xl p-8">
           <h3 className="text-lg font-black text-[var(--text-primary)] uppercase tracking-tight mb-8">Atmospheric Saturation</h3>
           <div className="h-[300px] -ml-6">
              <div className="w-full overflow-hidden min-w-0 h-full">
                <ResponsiveContainer width="100%" height="100%">
                   <AreaChart data={weatherData}>
                      <defs>
                         <linearGradient id="humGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--accent-blue)" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="var(--accent-blue)" stopOpacity={0} />
                         </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} opacity={0.3} />
                      <XAxis 
                        dataKey="month" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: 'var(--text-muted)', fontSize: 10, fontWeight: 800 }} 
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: 'var(--text-muted)', fontSize: 10, fontWeight: 600 }} 
                      />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', borderRadius: '12px' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="humidity" 
                        stroke="var(--accent-blue)" 
                        strokeWidth={3} 
                        fill="url(#humGrad)"
                        animationDuration={1500}
                      />
                   </AreaChart>
                </ResponsiveContainer>
              </div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
         {/* Wind Speed Line Chart */}
         <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-3xl p-8">
            <h3 className="font-black text-[var(--text-primary)] text-sm uppercase tracking-widest mb-8">Velocity Vector Analysis</h3>
            <div className="h-[250px] -ml-6">
               <div className="w-full overflow-hidden min-w-0 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                     <LineChart data={weatherData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} opacity={0.3} />
                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 10, fontWeight: 800 }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 10, fontWeight: 600 }} />
                        <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }} />
                        <Line 
                           type="stepAfter" 
                           dataKey="wind_speed" 
                           stroke="var(--accent-green)" 
                           strokeWidth={3} 
                           dot={false}
                           animationDuration={1500}
                        />
                     </LineChart>
                  </ResponsiveContainer>
               </div>
            </div>
         </div>

         {/* Historical Data Table */}
         <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-3xl overflow-hidden shadow-sm">
            <div className="px-8 py-4 border-b border-[var(--border)] bg-[var(--bg-base)]/30">
               <h3 className="font-bold text-[var(--text-primary)] text-xs uppercase tracking-[0.2em]">Environmental Ledger</h3>
            </div>
            <div className="overflow-x-auto max-h-[300px]">
               <table className="w-full text-left border-collapse">
                  <thead>
                     <tr className="bg-[var(--bg-base)]/10">
                        <th className="px-6 py-4 text-[9px] font-black text-[var(--text-muted)] uppercase tracking-widest">Month</th>
                        <th className="px-6 py-4 text-[9px] font-black text-[var(--text-muted)] uppercase tracking-widest text-center">Temp(°C)</th>
                        <th className="px-6 py-4 text-[9px] font-black text-[var(--text-muted)] uppercase tracking-widest text-center">Hum(%)</th>
                        <th className="px-6 py-4 text-[9px] font-black text-[var(--text-muted)] uppercase tracking-widest text-center">Rain(mm)</th>
                        <th className="px-6 py-4 text-[9px] font-black text-[var(--text-muted)] uppercase tracking-widest text-center">Wind(km/h)</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                     {weatherData.map(row => (
                        <tr key={row.month} className="hover:bg-[var(--bg-hover)] transition-colors text-[var(--text-secondary)]">
                           <td className="px-6 py-3 font-black text-xs text-[var(--text-primary)]">{row.month}</td>
                           <td className="px-6 py-3 text-center text-xs font-bold font-mono">{row.temperature}</td>
                           <td className="px-6 py-3 text-center text-xs font-bold font-mono">{row.humidity}</td>
                           <td className="px-6 py-3 text-center text-xs font-bold font-mono">{row.rainfall}</td>
                           <td className="px-6 py-3 text-center text-xs font-bold font-mono">{row.wind_speed}</td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>
      </div>
    </div>
  );
}