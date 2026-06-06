import React, { useState, useEffect } from 'react';
import { BarChart, Bar, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, RadialBarChart, RadialBar, XAxis, YAxis, ScatterChart, Scatter, ZAxis } from 'recharts';
import { intelligenceApi } from '../../services/api';
import { C, useChartConfig, H, ChartBox } from '../core/AnalysisShared';

export function EmissionsPanel({ view }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { TT_STYLE, TICK, GRID } = useChartConfig();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await intelligenceApi.getEmissions();
        setData(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch Emissions data:', err);
        setError('Emission tracking satellites offline. Reconnecting...');
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div style={{ color: 'rgba(148,163,184,0.7)', padding: '40px', textAlign: 'center' }}>Querying Emission Intelligence Systems...</div>;
  if (error) return <div style={{ color: '#ef4444', padding: '40px', textAlign: 'center' }}>{error}</div>;
  if (data.length === 0) return <div style={{ color: 'rgba(148,163,184,0.7)', padding: '40px', textAlign: 'center' }}>No emission records found in database.</div>;

  // Aggregate emission_rate per city
  const totalPerCity = {};
  data.forEach(row => {
    const city = row.city_name || 'Unknown';
    totalPerCity[city] = (totalPerCity[city] || 0) + parseFloat(row.emission_rate || 0);
  });
  const cityData = Object.entries(totalPerCity)
    .map(([city, val]) => ({ city, val: Math.round(val) }))
    .sort((a, b) => b.val - a.val);

  // Aggregate by source type
  const sourceMap = {};
  data.forEach(row => {
    const src = row.source_type || 'Industrial';
    sourceMap[src] = (sourceMap[src] || 0) + parseFloat(row.emission_rate || 0);
  });
  const sourceData = Object.entries(sourceMap)
    .map(([source_type, emission_rate], i) => ({ source_type, emission_rate: Math.round(emission_rate), fill: C[i % C.length] }));

  const activeCount = data.filter(d => d.is_active).length;
  const inactiveCount = data.filter(d => !d.is_active).length;

  if (view === 'Graphs') return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <ChartBox title="CO2 Emission Rate by Source" style={{ gridColumn: 'span 2' }}>
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={sourceData}>
            {GRID}<XAxis dataKey="source_type" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Bar dataKey="emission_rate" radius={[6, 6, 0, 0]} animationDuration={1200} barSize={36} name="Rate (kt/yr)">
              {sourceData.map((_, i) => <Cell key={i} fill={C[i % C.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="City Total Emission Load">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart layout="vertical" data={cityData}>
            {GRID}<XAxis type="number" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis dataKey="city" type="category" axisLine={false} tickLine={false} tick={TICK} width={70} />
            <Tooltip contentStyle={TT_STYLE} />
            <Bar dataKey="val" radius={[0, 6, 6, 0]} animationDuration={1200} barSize={22} name="Total kt/yr">
              {cityData.map((_, i) => <Cell key={i} fill={C[i % C.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Active vs Inactive Sources">
        <ResponsiveContainer width="100%" height={H}>
          <PieChart>
            <Tooltip contentStyle={TT_STYLE} />
            <Pie data={[
              { name: 'Active', value: activeCount || 1 },
              { name: 'Inactive', value: inactiveCount },
            ]} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={6} animationDuration={1200}>
              <Cell fill="#10b981" strokeWidth={0} /><Cell fill="#ef4444" strokeWidth={0} />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  if (view === 'Histogram') return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <ChartBox title="Emission Volume Histogram (Ranked)" style={{ gridColumn: 'span 2' }}>
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={[...sourceData].sort((a, b) => b.emission_rate - a.emission_rate)}>
            {GRID}<XAxis dataKey="source_type" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Bar dataKey="emission_rate" radius={[6, 6, 0, 0]} animationDuration={1200} name="kt/yr">
              {sourceData.map((_, i) => <Cell key={i} fill={C[i % C.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Urban Carbon Footprint">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={cityData}>
            {GRID}<XAxis dataKey="city" axisLine={false} tickLine={false} tick={{ ...TICK, fontSize: 9 }} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Bar dataKey="val" fill="#f59e0b" radius={[6, 6, 0, 0]} name="Total kt/yr" animationDuration={1200} barSize={24} />
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Rate Correlation (Scatter)">
        <ResponsiveContainer width="100%" height={H}>
          <ScatterChart>
            {GRID}<XAxis dataKey="emission_rate" name="Rate" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis dataKey="emission_rate" name="Rate" axisLine={false} tickLine={false} tick={TICK} />
            <ZAxis range={[40, 200]} /><Tooltip contentStyle={TT_STYLE} />
            <Scatter data={sourceData} fill="#f59e0b" animationDuration={1200} />
          </ScatterChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <ChartBox title="Source Contribution Share">
        <ResponsiveContainer width="100%" height={H}>
          <PieChart>
            <Tooltip contentStyle={TT_STYLE} />
            <Pie data={sourceData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={4} dataKey="emission_rate" animationDuration={1200}>
              {sourceData.map((_, i) => <Cell key={i} fill={C[i % C.length]} strokeWidth={0} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="City Load Radial Intelligence">
        <ResponsiveContainer width="100%" height={H}>
          <RadialBarChart cx="50%" cy="50%" innerRadius={25} outerRadius={110} data={cityData.map((d, i) => ({ ...d, name: d.city, fill: C[i % C.length] }))} startAngle={180} endAngle={0}>
            <Tooltip contentStyle={TT_STYLE} />
            <RadialBar dataKey="val" cornerRadius={4} animationDuration={1200} />
          </RadialBarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );
}
