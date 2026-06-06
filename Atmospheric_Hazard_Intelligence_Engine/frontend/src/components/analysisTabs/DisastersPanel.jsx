import React, { useState, useEffect } from 'react';
import { BarChart, Bar, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, RadialBarChart, RadialBar, XAxis, YAxis } from 'recharts';
import { intelligenceApi } from '../../services/api';
import { C, useChartConfig, H, ChartBox } from '../core/AnalysisShared';

export function DisastersPanel({ view }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { TT_STYLE, TICK, GRID } = useChartConfig();

  const SEV = { Critical: '#ef4444', High: '#f97316', Moderate: '#eab308', Low: '#10b981' };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await intelligenceApi.getDisasters();
        setData(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch Disasters data:', err);
        setError('Emergency response network offline. Attempting reconnection...');
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div style={{ color: 'rgba(148,163,184,0.7)', padding: '40px', textAlign: 'center' }}>Scanning Hazard Event Database...</div>;
  if (error) return <div style={{ color: '#ef4444', padding: '40px', textAlign: 'center' }}>{error}</div>;
  if (data.length === 0) return <div style={{ color: 'rgba(148,163,184,0.7)', padding: '40px', textAlign: 'center' }}>No disaster events recorded in database.</div>;

  const byType = data.map(d => ({ name: d.disaster_type, area: parseFloat(d.affected_area_km2) || 0, severity: d.severity_level }));
  const bySeverity = ['Critical', 'High', 'Moderate', 'Low'].map(s => ({
    name: s,
    count: data.filter(d => d.severity_level === s).length,
    fill: SEV[s]
  }));
  const activeCount = data.filter(d => !d.ended_at).length;
  const resolvedCount = data.filter(d => d.ended_at).length;

  if (view === 'Graphs') return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <ChartBox title="Strategic Impact Area by Disaster (km²)" style={{ gridColumn: 'span 2' }}>
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={byType}>
            {GRID}<XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ ...TICK, fontSize: 9 }} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Bar dataKey="area" radius={[6, 6, 0, 0]} animationDuration={1200} barSize={36}>
              {byType.map((d, i) => <Cell key={i} fill={SEV[d.severity] || C[i % C.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Casualty Intelligence">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={data.map(d => ({ name: (d.city_name || 'Unknown') + ' ' + d.disaster_type.split(' ')[0], val: parseInt(d.casualties_count) || 0 }))}>
            {GRID}<XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ ...TICK, fontSize: 9 }} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Bar dataKey="val" fill="#ef4444" radius={[6, 6, 0, 0]} name="Casualties" animationDuration={1200} barSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Severity Distribution">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={bySeverity}>
            {GRID}<XAxis dataKey="name" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Bar dataKey="count" radius={[6, 6, 0, 0]} animationDuration={1200} barSize={36}>
              {bySeverity.map((d, i) => <Cell key={i} fill={d.fill} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  if (view === 'Histogram') return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <ChartBox title="Territorial Impact Surface (km²)" style={{ gridColumn: 'span 2' }}>
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={byType}>
            {GRID}<XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ ...TICK, fontSize: 9 }} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Bar dataKey="area" radius={[6, 6, 0, 0]} animationDuration={1200}>
              {data.map((d, i) => <Cell key={i} fill={SEV[d.severity_level] || C[i % C.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Alert Frequency by Severity">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={bySeverity}>
            {GRID}<XAxis dataKey="name" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip contentStyle={TT_STYLE} />
            <Bar dataKey="count" radius={[6, 6, 0, 0]} animationDuration={1200}>
              {bySeverity.map((d, i) => <Cell key={i} fill={d.fill} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Resolution Status">
        <ResponsiveContainer width="100%" height={H}>
          <PieChart>
            <Tooltip contentStyle={TT_STYLE} />
            <Pie data={[
              { name: 'Resolved', value: resolvedCount, fill: '#10b981' },
              { name: 'Active', value: activeCount, fill: '#ef4444' },
            ]} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={6} animationDuration={1200}>
              {['#10b981', '#ef4444'].map((c, i) => <Cell key={i} fill={c} strokeWidth={0} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <ChartBox title="Hazard Classification Matrix">
        <ResponsiveContainer width="100%" height={H}>
          <PieChart>
            <Tooltip contentStyle={TT_STYLE} />
            <Pie data={bySeverity} cx="50%" cy="50%" outerRadius={110} dataKey="count" paddingAngle={5} animationDuration={1200}>
              {bySeverity.map((d, i) => <Cell key={i} fill={d.fill} strokeWidth={0} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Territorial Radial Footprint">
        <ResponsiveContainer width="100%" height={H}>
          <RadialBarChart cx="50%" cy="50%" innerRadius={25} outerRadius={110} data={byType.map((d, i) => ({ ...d, fill: SEV[d.severity] || C[i % C.length] }))} startAngle={180} endAngle={0}>
            <Tooltip contentStyle={TT_STYLE} />
            <RadialBar dataKey="area" cornerRadius={4} animationDuration={1200} />
          </RadialBarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );
}
