import React, { useState, useEffect } from 'react';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, Tooltip, ResponsiveContainer, Cell, RadialBarChart, RadialBar, XAxis, YAxis, PieChart, Pie } from 'recharts';
import { intelligenceApi } from '../../services/api';
import { C, useChartConfig, H, ChartBox } from '../core/AnalysisShared';

export function AQIPanel({ view }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { TT_STYLE, TICK, GRID } = useChartConfig();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await intelligenceApi.getAQILatest();
        setData(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch AQI data:', err);
        setError('AQI intelligence feed unavailable. Reconnecting...');
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div style={{ color: 'rgba(148,163,184,0.7)', padding: '40px', textAlign: 'center' }}>Calibrating AQI Sensor Arrays...</div>;
  if (error) return <div style={{ color: '#ef4444', padding: '40px', textAlign: 'center' }}>{error}</div>;
  if (data.length === 0) return <div style={{ color: 'rgba(148,163,184,0.7)', padding: '40px', textAlign: 'center' }}>No AQI records found in database.</div>;

  // Build monthly summary from raw AQI records
  const summary = {};
  data.forEach(row => {
    const date = new Date(row.recorded_at);
    const key = `${date.toLocaleString('default', { month: 'short' })} ${String(date.getFullYear()).slice(-2)}`;
    if (!summary[key]) summary[key] = { month: key, total: 0, count: 0, max_aqi: 0 };
    const val = parseFloat(row.aqi_value);
    summary[key].total += val;
    summary[key].count += 1;
    summary[key].max_aqi = Math.max(summary[key].max_aqi, val);
  });
  const monthlyData = Object.values(summary).map(s => ({
    month: s.month,
    avg_aqi: Math.round(s.total / s.count),
    max_aqi: s.max_aqi
  }));

  // Category breakdown from aqi_category
  const categoryCount = {};
  data.forEach(row => {
    const cat = row.aqi_category || 'Unknown';
    categoryCount[cat] = (categoryCount[cat] || 0) + 1;
  });
  const catColors = { Good: '#10b981', Moderate: '#f59e0b', Unhealthy: '#f97316', Hazardous: '#ef4444', Unknown: '#94a3b8' };
  const pieData = Object.entries(categoryCount).map(([name, value]) => ({ name, value, fill: catColors[name] || C[0] }));

  if (view === 'Graphs') return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <ChartBox title="Live AQI — Average vs Peak" style={{ gridColumn: 'span 2' }}>
        <ResponsiveContainer width="100%" height={H}>
          <LineChart data={monthlyData}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Line type="monotone" dataKey="avg_aqi" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 4 }} name="Avg AQI" animationDuration={1200} />
            <Line type="monotone" dataKey="max_aqi" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" name="Max Observed" animationDuration={1200} />
          </LineChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Pollutant Impact Curve">
        <ResponsiveContainer width="100%" height={H}>
          <AreaChart data={monthlyData}>
            <defs><linearGradient id="aqig3" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} /><stop offset="95%" stopColor="#06b6d4" stopOpacity={0} /></linearGradient></defs>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Area type="monotone" dataKey="avg_aqi" stroke="#06b6d4" strokeWidth={3} fill="url(#aqig3)" name="Index Level" animationDuration={1200} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Timeline Step Function">
        <ResponsiveContainer width="100%" height={H}>
          <LineChart data={monthlyData}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Line type="stepAfter" dataKey="avg_aqi" stroke="#8b5cf6" strokeWidth={2} dot={false} animationDuration={1200} />
          </LineChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  if (view === 'Histogram') return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <ChartBox title="AQI Density Histogram" style={{ gridColumn: 'span 2' }}>
        <ResponsiveContainer width="100%" height={H + 40}>
          <BarChart data={monthlyData}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Bar dataKey="avg_aqi" fill="#10b981" radius={[4, 4, 0, 0]} name="Avg AQI" barSize={20} animationDuration={1200} />
            <Bar dataKey="max_aqi" fill="#ef4444" radius={[4, 4, 0, 0]} name="Max AQI" barSize={20} animationDuration={1200} />
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <ChartBox title="AQI Category Breakdown">
        <ResponsiveContainer width="100%" height={H}>
          <PieChart>
            <Tooltip contentStyle={TT_STYLE} />
            <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={5} animationDuration={1200}>
              {pieData.map((_, i) => <Cell key={i} fill={_.fill} strokeWidth={0} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="AQI Monthly Radial Progress">
        <ResponsiveContainer width="100%" height={H}>
          <RadialBarChart cx="50%" cy="50%" innerRadius={20} outerRadius={110} data={monthlyData.slice(0, 6).map((d, i) => ({ name: d.month, value: d.avg_aqi, fill: C[i % C.length] }))} startAngle={180} endAngle={0}>
            <Tooltip contentStyle={TT_STYLE} />
            <RadialBar dataKey="value" cornerRadius={4} animationDuration={1200} />
          </RadialBarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );
}
