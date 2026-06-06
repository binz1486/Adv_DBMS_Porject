import React, { useState, useEffect } from 'react';
import { BarChart, Bar, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, RadialBarChart, RadialBar, XAxis, YAxis } from 'recharts';
import { intelligenceApi } from '../../services/api';
import { C, useChartConfig, H, ChartBox } from '../core/AnalysisShared';

export function PollutantsPanel({ view }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { TT_STYLE, TICK, GRID } = useChartConfig();

  const pollKeys = ['co2_level', 'so2_level', 'no2_level', 'pm25_level', 'pm10_level', 'co_level'];
  const pollColors = { co2_level: '#10b981', so2_level: '#ef4444', no2_level: '#f59e0b', pm25_level: '#8b5cf6', pm10_level: '#3b82f6', co_level: '#06b6d4' };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await intelligenceApi.getPollutants();
        setData(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch Pollutants data:', err);
        setError('Chemical tracking link severed. Attempting reconnection...');
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const processPollutantData = () => {
    // Map internal SQL keys to chart keys and ensure numeric values
    return data.map(row => ({
      city: row.city_name,
      co2_level: parseFloat(row.co2_level),
      so2_level: parseFloat(row.so2_level),
      no2_level: parseFloat(row.no2_level),
      pm25_level: parseFloat(row.pm25_level),
      pm10_level: parseFloat(row.pm10_level),
      co_level: parseFloat(row.co_level)
    }));
  };

  if (loading) return <div style={{ color: 'rgba(148,163,184,0.7)', padding: '40px', textAlign: 'center' }}>Scanning Regional Chemical Signatures...</div>;
  if (error) return <div style={{ color: '#ef4444', padding: '40px', textAlign: 'center' }}>{error}</div>;
  if (data.length === 0) return <div style={{ color: 'rgba(148,163,184,0.7)', padding: '40px', textAlign: 'center' }}>No chemical intelligence records found.</div>;

  const pollutantStats = processPollutantData();
  const firstCity = pollutantStats[0] || {};
  const pieData = pollKeys.map(k => ({ name: k.replace('_level', '').toUpperCase(), value: firstCity[k] || 0, fill: pollColors[k] }));

  if (view === 'Graphs') return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <ChartBox title="CO2 & SO2 regional analysis" style={{ gridColumn: 'span 2' }}>
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={pollutantStats}>
            {GRID}<XAxis dataKey="city" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Bar dataKey="co2_level" fill="#10b981" radius={[4, 4, 0, 0]} name="CO2" barSize={14} animationDuration={1200} />
            <Bar dataKey="so2_level" fill="#ef4444" radius={[4, 4, 0, 0]} name="SO2" barSize={14} animationDuration={1200} />
            <Bar dataKey="no2_level" fill="#f59e0b" radius={[4, 4, 0, 0]} name="NO2" barSize={14} animationDuration={1200} />
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="PM2.5 Density Map">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={pollutantStats}>
            {GRID}<XAxis dataKey="city" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Bar dataKey="pm25_level" fill="#8b5cf6" radius={[6, 6, 0, 0]} name="PM2.5" animationDuration={1200} barSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Heavy Particulates vs CO">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={pollutantStats}>
            {GRID}<XAxis dataKey="city" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Bar dataKey="pm10_level" fill="#3b82f6" radius={[4, 4, 0, 0]} name="PM10" barSize={16} animationDuration={1200} />
            <Bar dataKey="co_level" fill="#06b6d4" radius={[4, 4, 0, 0]} name="CO" barSize={16} animationDuration={1200} />
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  if (view === 'Histogram') return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <ChartBox title="Aggregate Pollutant Matrix" style={{ gridColumn: 'span 2' }}>
        <ResponsiveContainer width="100%" height={H + 40}>
          <BarChart data={pollutantStats}>
            {GRID}<XAxis dataKey="city" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            {pollKeys.map(k => <Bar key={k} dataKey={k} fill={pollColors[k]} radius={[3, 3, 0, 0]} name={k.replace('_level', '').toUpperCase()} barSize={10} animationDuration={1200} />)}
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="CO2 Volume Histogram">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={pollutantStats}>
            {GRID}<XAxis dataKey="city" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Bar dataKey="co2_level" fill="#10b981" radius={[6, 6, 0, 0]} name="CO2" animationDuration={1200} barSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Respiratory Risk (Particulates)">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={pollutantStats}>
            {GRID}<XAxis dataKey="city" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Bar dataKey="pm25_level" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="PM2.5" barSize={16} animationDuration={1200} />
            <Bar dataKey="pm10_level" fill="#3b82f6" radius={[4, 4, 0, 0]} name="PM10" barSize={16} animationDuration={1200} />
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <ChartBox title={`${firstCity.city || 'Regional'} Chemical Composition`}>
        <ResponsiveContainer width="100%" height={H}>
          <PieChart>
            <Tooltip contentStyle={TT_STYLE} />
            <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={105} paddingAngle={4} dataKey="value" animationDuration={1200}>
              {pieData.map((_, i) => <Cell key={i} fill={_.fill} strokeWidth={0} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Intelligence Radial — Strategic PM2.5 Mapping">
        <ResponsiveContainer width="100%" height={H}>
          <RadialBarChart cx="50%" cy="50%" innerRadius={20} outerRadius={110} data={pollutantStats.map((d, i) => ({ name: d.city, value: d.pm25_level, fill: C[i % C.length] }))} startAngle={180} endAngle={0}>
            <Tooltip contentStyle={TT_STYLE} />
            <RadialBar dataKey="value" cornerRadius={4} animationDuration={1200} />
          </RadialBarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );
}
