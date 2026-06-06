import React, { useState, useEffect } from 'react';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, Tooltip, ResponsiveContainer, Cell, RadialBarChart, RadialBar, XAxis, YAxis, PieChart, Pie } from 'recharts';
import { intelligenceApi } from '../../services/api';
import { C, useChartConfig, H, ChartBox } from '../core/AnalysisShared';

export function WeatherPanel({ view }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { TT_STYLE, TICK, GRID } = useChartConfig();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await intelligenceApi.getWeather();
        setData(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch Weather data:', err);
        setError('Weather intelligence link inactive. Synchronizing with fallback systems...');
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const processWeatherData = () => {
    const summary = {};
    data.forEach(row => {
      const date = new Date(row.recorded_at);
      const key = date.toLocaleString('default', { month: 'short' });
      if (!summary[key]) {
        summary[key] = { month: key, temperature: 0, humidity: 0, rainfall_mm: 0, wind_speed: 0, count: 0 };
      }
      summary[key].temperature += parseFloat(row.temperature);
      summary[key].humidity += parseFloat(row.humidity);
      summary[key].rainfall_mm += parseFloat(row.rainfall_mm);
      summary[key].wind_speed += parseFloat(row.wind_speed);
      summary[key].count += 1;
    });

    return Object.values(summary).map(s => ({
      month: s.month,
      temperature: Math.round(s.temperature / s.count),
      humidity: Math.round(s.humidity / s.count),
      rainfall_mm: Math.round(s.rainfall_mm),
      wind_speed: Math.round(s.wind_speed / s.count)
    }));
  };

  if (loading) return <div style={{ color: 'rgba(148,163,184,0.7)', padding: '40px', textAlign: 'center' }}>Connecting to Meteorological Satellites...</div>;
  if (error) return <div style={{ color: '#ef4444', padding: '40px', textAlign: 'center' }}>{error}</div>;
  if (data.length === 0) return <div style={{ color: 'rgba(148,163,184,0.7)', padding: '40px', textAlign: 'center' }}>No weather records found in database.</div>;

  const weatherStats = processWeatherData();

  if (view === 'Graphs') return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <ChartBox title="Temperature & Humidity Dynamics" style={{ gridColumn: 'span 2' }}>
        <ResponsiveContainer width="100%" height={H}>
          <LineChart data={weatherStats}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Line type="monotone" dataKey="temperature" stroke="#ef4444" strokeWidth={2.5} dot={false} name="Temp (°C)" animationDuration={1200} />
            <Line type="monotone" dataKey="humidity" stroke="#3b82f6" strokeWidth={2.5} dot={false} name="Humidity (%)" animationDuration={1200} />
          </LineChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Precipitation Intensity">
        <ResponsiveContainer width="100%" height={H}>
          <AreaChart data={weatherStats}>
            <defs><linearGradient id="raing" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} /><stop offset="95%" stopColor="#3b82f6" stopOpacity={0} /></linearGradient></defs>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Area type="monotone" dataKey="rainfall_mm" stroke="#3b82f6" strokeWidth={3} fill="url(#raing)" name="Rainfall (mm)" animationDuration={1200} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Atmospheric Wind Flow">
        <ResponsiveContainer width="100%" height={H}>
          <LineChart data={weatherStats}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Line type="monotone" dataKey="wind_speed" stroke="#10b981" strokeWidth={2.5} dot={{ fill: '#10b981', r: 3 }} name="Wind (km/h)" animationDuration={1200} />
          </LineChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  if (view === 'Histogram') return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <ChartBox title="Integrated Weather Metrics" style={{ gridColumn: 'span 2' }}>
        <ResponsiveContainer width="100%" height={H + 40}>
          <BarChart data={weatherStats}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Bar dataKey="temperature" fill="#ef4444" radius={[3, 3, 0, 0]} name="Temp (°C)" barSize={12} animationDuration={1200} />
            <Bar dataKey="humidity" fill="#3b82f6" radius={[3, 3, 0, 0]} name="Humidity (%)" barSize={12} animationDuration={1200} />
            <Bar dataKey="rainfall_mm" fill="#06b6d4" radius={[3, 3, 0, 0]} name="Rainfall (mm)" barSize={12} animationDuration={1200} />
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Thermal Gradient Analysis">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={weatherStats}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Bar dataKey="temperature" fill="#ef4444" radius={[6, 6, 0, 0]} name="Temp (°C)" animationDuration={1200} barSize={24} />
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Volumetric Rain Distribution">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={weatherStats}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Bar dataKey="rainfall_mm" fill="#06b6d4" radius={[6, 6, 0, 0]} name="Rainfall (mm)" animationDuration={1200} barSize={24} />
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  const pieData = weatherStats.slice(-4).map((d, i) => ({ name: d.month, value: d.temperature, fill: C[i % C.length] }));
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <ChartBox title="Seasonal Thermal Mix">
        <ResponsiveContainer width="100%" height={H}>
          <PieChart>
            <Tooltip contentStyle={TT_STYLE} />
            <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" animationDuration={1200}>
              {pieData.map((_, i) => <Cell key={i} fill={C[i % C.length]} strokeWidth={0} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Cyclical Humidity Mapping">
        <ResponsiveContainer width="100%" height={H}>
          <RadialBarChart cx="50%" cy="50%" innerRadius={20} outerRadius={110} data={weatherStats.map((d, i) => ({ name: d.month, value: d.humidity, fill: C[i % C.length] }))} startAngle={180} endAngle={0}>
            <Tooltip contentStyle={TT_STYLE} />
            <RadialBar dataKey="value" cornerRadius={4} animationDuration={1200} />
          </RadialBarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );
}
