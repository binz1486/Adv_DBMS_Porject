import React from 'react';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, Tooltip, ResponsiveContainer, Cell, RadialBarChart, RadialBar, XAxis, YAxis, PieChart, Pie } from 'recharts';
import { airQualityTrend, monthlyTrend } from '../../data/dummyData';
import { C, TT_STYLE, TICK, GRID, H, ChartBox } from '../core/AnalysisShared';

export function AQIPanel({ view }) {
  if (view === 'Graphs') return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="Lahore AQI vs Global Avg" style={{ gridColumn:'span 2' }}>
        <ResponsiveContainer width="100%" height={H}>
          <LineChart data={monthlyTrend}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Line type="monotone" dataKey="avg_aqi" stroke="#10b981" strokeWidth={3} dot={{ fill:'#10b981', r:4 }} name="Avg AQI" animationDuration={1200}/>
            <Line type="monotone" dataKey="max_aqi" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" name="Max Observed" animationDuration={1200}/>
          </LineChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Pollutant Impact on AQI">
        <ResponsiveContainer width="100%" height={H}>
          <AreaChart data={monthlyTrend}>
            <defs><linearGradient id="aqig3" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/><stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/></linearGradient></defs>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Area type="monotone" dataKey="avg_aqi" stroke="#06b6d4" strokeWidth={3} fill="url(#aqig3)" name="Index Level" animationDuration={1200}/>
          </AreaChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Visibility Correlation">
        <ResponsiveContainer width="100%" height={H}>
          <LineChart data={monthlyTrend}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Line type="stepAfter" dataKey="avg_aqi" stroke="#8b5cf6" strokeWidth={2} dot={false} animationDuration={1200}/>
          </LineChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  if (view === 'Histogram') return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="AQI Frequency by City" style={{ gridColumn:'span 2' }}>
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={airQualityTrend}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="lahore" fill="#10b981" radius={[4,4,0,0]} name="Lahore" barSize={20} animationDuration={1200}/>
            <Bar dataKey="delhi" fill="#f59e0b" radius={[4,4,0,0]} name="Delhi" barSize={20} animationDuration={1200}/>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="AQI Component Share">
        <ResponsiveContainer width="100%" height={H}>
          <PieChart>
            <Tooltip contentStyle={TT_STYLE}/>
            <Pie data={[
              { name: 'PM2.5', value: 45, fill: '#8b5cf6' },
              { name: 'PM10', value: 25, fill: '#3b82f6' },
              { name: 'NO2', value: 15, fill: '#f59e0b' },
              { name: 'SO2', value: 10, fill: '#ef4444' },
              { name: 'CO', value: 5, fill: '#10b981' },
            ]} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={5}>
              {['#8b5cf6','#3b82f6','#f59e0b','#ef4444','#10b981'].map((c,i)=><Cell key={i} fill={c} strokeWidth={0}/>)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Relative Index Progress">
        <ResponsiveContainer width="100%" height={H}>
          <RadialBarChart cx="50%" cy="50%" innerRadius={20} outerRadius={110} data={monthlyTrend.slice(0,6).map((d,i)=>({ name:d.month, value:d.avg_aqi, fill:C[i%C.length] }))} startAngle={180} endAngle={0}>
            <Tooltip contentStyle={TT_STYLE}/>
            <RadialBar dataKey="value" cornerRadius={4} animationDuration={1200}/>
          </RadialBarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );
}
