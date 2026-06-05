import React, { useState, useEffect } from 'react';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, Tooltip, ResponsiveContainer, Cell, RadialBarChart, RadialBar, XAxis, YAxis, PieChart, Pie } from 'recharts';
import { intelligenceApi } from '../../services/api';
import { C, TT_STYLE, TICK, GRID, H, ChartBox } from '../core/AnalysisShared';

export function AirQualityPanel({ view }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await intelligenceApi.getAirQuality();
        setData(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch Air Quality data:', err);
        setError('Database connection active, but intelligence data is currently unavailable.');
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Transformation logic: SQL results to Recharts formats
  // airQualityTrend: { month: "Jan", city1: val, city2: val ... }
  const processTrendData = () => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const trend = months.map(m => ({ month: m }));
    
    data.forEach(row => {
      const date = new Date(row.recorded_at);
      const monthIdx = date.getMonth();
      const cityKey = row.city_name.toLowerCase().replace(/\s+/g, '');
      trend[monthIdx][cityKey] = parseFloat(row.aqi_value);
    });
    
    return trend.filter(m => Object.keys(m).length > 1); // Only show months with data
  };

  // monthlyAverage: { month: "Jan 23", avg_aqi: val, max_aqi: val }
  const processMonthlySummary = () => {
    const summary = {};
    data.forEach(row => {
      const date = new Date(row.recorded_at);
      const key = `${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear().toString().slice(-2)}`;
      if (!summary[key]) summary[key] = { month: key, total: 0, count: 0, max_aqi: 0 };
      
      const val = parseFloat(row.aqi_value);
      summary[key].total += val;
      summary[key].count += 1;
      summary[key].max_aqi = Math.max(summary[key].max_aqi, val);
    });

    return Object.values(summary).map(s => ({
      month: s.month,
      avg_aqi: Math.round(s.total / s.count),
      max_aqi: s.max_aqi
    }));
  };

  if (loading) return <div style={{ color: 'rgba(255,255,255,0.4)', padding: '40px', textAlign: 'center' }}>Synchronizing with Intelligence Database...</div>;
  if (error) return <div style={{ color: '#ef4444', padding: '40px', textAlign: 'center' }}>{error}</div>;
  if (data.length === 0) return <div style={{ color: 'rgba(255,255,255,0.4)', padding: '40px', textAlign: 'center' }}>No intelligence records found in database.</div>;

  const trendData = processTrendData();
  const summaryData = processMonthlySummary();
  const cities = [...new Set(data.map(d => d.city_name))];
  const latestMonthData = trendData[trendData.length - 1] || {};

  if (view === 'Graphs') return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="AQI Trend — Live Intelligence" style={{ gridColumn:'span 2' }}>
        <ResponsiveContainer width="100%" height={H}>
          <LineChart data={trendData}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            {cities.map((city, i) => (
              <Line key={city} type="monotone" dataKey={city.toLowerCase().replace(/\s+/g, '')} stroke={C[i % C.length]} strokeWidth={2} dot={false} name={city} animationDuration={1200}/>
            ))}
          </LineChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Monthly Average AQI (SQL Feed)">
        <ResponsiveContainer width="100%" height={H}>
          <AreaChart data={summaryData}>
            <defs><linearGradient id="aqig" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient></defs>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Area type="monotone" dataKey="avg_aqi" stroke="#10b981" strokeWidth={3} fill="url(#aqig)" animationDuration={1200}/>
          </AreaChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Max AQI Spikes">
        <ResponsiveContainer width="100%" height={H}>
          <AreaChart data={summaryData}>
            <defs><linearGradient id="aqig2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.25}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/></linearGradient></defs>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Area type="monotone" dataKey="max_aqi" stroke="#ef4444" strokeWidth={3} fill="url(#aqig2)" animationDuration={1200}/>
          </AreaChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  if (view === 'Histogram') return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="Regional AQI Comparison" style={{ gridColumn:'span 2' }}>
        <ResponsiveContainer width="100%" height={H + 40}>
          <BarChart data={trendData}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            {cities.map((city, i) => (
              <Bar key={city} dataKey={city.toLowerCase().replace(/\s+/g, '')} fill={C[i % C.length]} radius={[4,4,0,0]} name={city} animationDuration={1200} barSize={12}/>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Average vs Peak Density">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={summaryData}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="avg_aqi" fill="#10b981" radius={[4,4,0,0]} name="Avg AQI" animationDuration={1200} barSize={16}/>
            <Bar dataKey="max_aqi" fill="#ef4444" radius={[4,4,0,0]} name="Max AQI" animationDuration={1200} barSize={16}/>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Current Month Impact Level">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart layout="vertical" data={cities.map((city, i) => ({ name: city, value: latestMonthData[city.toLowerCase().replace(/\s+/g, '')] || 0, fill: C[i % C.length] }))}>
            {GRID}<XAxis type="number" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={TICK} width={70}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="value" radius={[0,6,6,0]} animationDuration={1200} barSize={20}>
              {cities.map((_, i) => <Cell key={i} fill={C[i % C.length]}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  const pieData = cities.map((city, i) => ({ 
    name: city, 
    value: latestMonthData[city.toLowerCase().replace(/\s+/g, '')] || 0, 
    fill: C[i % C.length] 
  }));

  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="Inland AQI Distribution">
        <ResponsiveContainer width="100%" height={H}>
          <PieChart>
            <Tooltip contentStyle={TT_STYLE}/>
            <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={4} dataKey="value" animationDuration={1200}>
              {pieData.map((d, i) => <Cell key={i} fill={d.fill} strokeWidth={0}/>)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div style={{ display:'flex', flexWrap:'wrap', gap:'10px', marginTop:'8px' }}>
          {pieData.map((d, i) => (
            <span key={d.name} style={{ display:'flex', alignItems:'center', gap:'5px', fontSize:'11px', color:'rgba(148,163,184,0.7)' }}>
              <span style={{ width:'8px', height:'8px', borderRadius:'50%', background:d.fill, display:'inline-block' }}/>
              {d.name}
            </span>
          ))}
        </div>
      </ChartBox>
      <ChartBox title="Geographic Intelligence Radial">
        <ResponsiveContainer width="100%" height={H}>
          <RadialBarChart cx="50%" cy="50%" innerRadius={20} outerRadius={110} data={pieData} startAngle={180} endAngle={0}>
            <Tooltip contentStyle={TT_STYLE}/>
            <RadialBar minAngle={15} dataKey="value" animationDuration={1200} cornerRadius={4}/>
          </RadialBarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );
}
