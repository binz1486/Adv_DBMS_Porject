import { useState } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, RadialBarChart, RadialBar, Legend,
  ReferenceLine
} from 'recharts';
import { airQualityTrend, locations, monthlyTrend } from '../data/dummyData';

const AQI_RANGES = [
  { label: 'Good', min: 0, max: 50, color: '#10b981', desc: 'Air quality is satisfactory.' },
  { label: 'Moderate', min: 51, max: 100, color: '#eab308', desc: 'Acceptable but potential risk.' },
  { label: 'Unhealthy-S', min: 101, max: 150, color: '#f97316', desc: 'Health effects for sensitive groups.' },
  { label: 'Unhealthy', min: 151, max: 200, color: '#ef4444', desc: 'Everyone may experience effects.' },
  { label: 'Very Unhealthy', min: 201, max: 300, color: '#8b5cf6', desc: 'Health alert: serious risk.' },
  { label: 'Hazardous', min: 301, max: 500, color: '#7f1d1d', desc: 'Emergency conditions, health warning.' },
];

export default function AirQuality() {
  const [selectedCity, setSelectedCity] = useState('Lahore');
  const [sortConfig, setSortConfig] = useState({ key: 'month', direction: 'asc' });

  const getCityKey = (name) => name.replace(' ', '').charAt(0).toLowerCase() + name.replace(' ', '').slice(1);
  
  const cityData = airQualityTrend.map(item => ({
    month: item.month,
    aqi: item[getCityKey(selectedCity)]
  }));

  const currentAQI = cityData[cityData.length - 1].aqi;
  const currentCategory = AQI_RANGES.find(r => currentAQI >= r.min && currentAQI <= r.max) || AQI_RANGES[AQI_RANGES.length - 1];

  const sortedData = [...monthlyTrend].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
    if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const gaugeData = [
    { name: 'AQI', value: currentAQI, fill: currentCategory.color }
  ];

  return (
    <div className="w-full max-w-full space-y-6 pb-10">
      {/* City Selector Tabs */}
      <div className="flex flex-wrap gap-2 bg-[var(--bg-surface)] p-1 rounded-xl border border-[var(--border)] w-fit">
        {locations.map(city => (
          <button
            key={city.city_name}
            onClick={() => setSelectedCity(city.city_name)}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all
              ${selectedCity === city.city_name 
                ? 'bg-[var(--accent-green)] text-[var(--bg-base)] shadow-lg shadow-emerald-500/20' 
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'}`}
          >
            {city.city_name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Gauge Card */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-8 flex flex-col items-center justify-center relative overflow-hidden group shadow-lg">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r" style={{ backgroundImage: `linear-gradient(to right, transparent, ${currentCategory.color}, transparent)` }}></div>
          <h3 className="text-[10px] font-black tracking-widest text-[var(--text-muted)] uppercase mb-6">Current Live Index</h3>
          
          <div className="relative w-full h-[280px]">
            <div className="w-full overflow-hidden min-w-0 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart 
                  cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" 
                  barSize={20} data={[{ value: currentAQI }]}
                  startAngle={225} endAngle={-45}
                >
                  <RadialBar
                    minAngle={15}
                    background={{ fill: 'var(--bg-base)' }}
                    clockWise
                    dataKey="value"
                    cornerRadius={10}
                    fill={currentCategory.color}
                    animationDuration={1500}
                  />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center pt-4">
              <span className="text-5xl font-black tabular-nums tracking-tighter" style={{ color: currentCategory.color }}>{currentAQI}</span>
              <span className="text-xs font-bold text-[var(--text-muted)] uppercase mt-1 tracking-widest">AQI Value</span>
            </div>
          </div>

          <div className="text-center mt-6">
            <span className="px-4 py-1.5 rounded-full text-xs font-black uppercase shadow-lg" 
              style={{ backgroundColor: `${currentCategory.color}15`, color: currentCategory.color }}>
              {currentCategory.label}
            </span>
            <p className="text-[11px] text-[var(--text-muted)] mt-4 font-medium max-w-[200px] leading-relaxed">
              {currentCategory.desc}
            </p>
          </div>
        </div>

        {/* Legend & Summary Card */}
        <div className="space-y-6">
          <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-6">
            <h3 className="font-bold mb-4 text-sm text-[var(--text-primary)]">AQI Spectrum Guide</h3>
            <div className="flex h-4 w-full rounded-full overflow-hidden border border-[var(--border)] bg-[var(--bg-base)]">
              {AQI_RANGES.map(r => (
                <div key={r.label} className="h-full flex-1" style={{ backgroundColor: r.color }}></div>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-3 gap-3 mt-4">
              {AQI_RANGES.map(r => (
                <div key={r.label} className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: r.color }}></div>
                    <span className="text-[10px] font-bold text-[var(--text-primary)]">{r.min}–{r.max}</span>
                  </div>
                  <p className="text-[9px] font-medium text-[var(--text-muted)] uppercase truncate">{r.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-6 flex-1">
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-bold text-[var(--text-primary)]">Monthly Trend: {selectedCity}</h3>
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-1 bg-[var(--accent-green)]"></div>
                  <span className="text-[10px] font-bold text-[var(--text-muted)]">AIR QUALITY</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-[1px] bg-red-500 border-t border-dashed border-red-500"></div>
                  <span className="text-[10px] font-bold text-[var(--text-muted)]">THRESHOLD</span>
                </div>
              </div>
            </div>
            <div className="h-[200px] -ml-6">
              <div className="w-full overflow-hidden min-w-0 h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={cityData}>
                    <defs>
                      <linearGradient id="cityGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--accent-green)" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="var(--accent-green)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} opacity={0.3} />
                    <XAxis 
                      dataKey="month" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: 'var(--text-muted)', fontSize: 10, fontWeight: 700 }} 
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: 'var(--text-muted)', fontSize: 10, fontWeight: 700 }} 
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} 
                    />
                    <ReferenceLine y={100} stroke="var(--accent-red)" strokeDasharray="6 6" label={{ value: 'UNHEALTHY', position: 'top', fill: 'var(--accent-red)', fontSize: 9, fontWeight: 900 }} />
                    <Area 
                      type="monotone" 
                      dataKey="aqi" 
                      stroke="var(--accent-green)" 
                      strokeWidth={4} 
                      fill="url(#cityGrad)" 
                      animationDuration={1500}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sortable Summary Table */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-[var(--border)]">
          <h3 className="font-bold text-[var(--text-primary)]">Monthly Analytics Ledger</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[var(--bg-base)]/50">
                {['month', 'avg_aqi', 'max_aqi', 'dominant_pollutant'].map(key => (
                  <th 
                    key={key}
                    onClick={() => requestSort(key)}
                    className="px-6 py-4 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest cursor-pointer hover:text-[var(--text-primary)] transition-colors group"
                  >
                    <div className="flex items-center gap-2">
                      {key.replace('_', ' ')}
                      <span className="opacity-0 group-hover:opacity-100">{sortConfig.key === key && sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {sortedData.map((row, i) => (
                <tr key={i} className="hover:bg-[var(--bg-hover)] transition-colors group">
                  <td className="px-6 py-4 text-sm font-bold text-[var(--text-secondary)]">{row.month}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-black ${row.avg_aqi > 150 ? 'text-red-500 bg-red-500/10' : 'text-emerald-500 bg-emerald-500/10'}`}>
                      {row.avg_aqi}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-[var(--text-primary)]">{row.max_aqi}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-[var(--bg-base)] border border-[var(--border)] rounded-lg text-[10px] font-bold text-[var(--text-muted)] uppercase group-hover:border-[var(--border-hover)] transition-colors">
                      {row.dominant_pollutant}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}