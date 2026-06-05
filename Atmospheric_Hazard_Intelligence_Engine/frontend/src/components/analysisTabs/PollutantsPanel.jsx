import React from 'react';
import { BarChart, Bar, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, RadialBarChart, RadialBar, XAxis, YAxis } from 'recharts';
import { pollutantsData } from '../../data/dummyData';
import { C, TT_STYLE, TICK, GRID, H, ChartBox } from '../core/AnalysisShared';

export function PollutantsPanel({ view }) {
  const pollKeys = ['co2_level','so2_level','no2_level','pm25_level','pm10_level','co_level'];
  const pollColors = { co2_level:'#10b981', so2_level:'#ef4444', no2_level:'#f59e0b', pm25_level:'#8b5cf6', pm10_level:'#3b82f6', co_level:'#06b6d4' };

  if (view === 'Graphs') return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="CO2 & SO2 by City" style={{ gridColumn:'span 2' }}>
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={pollutantsData}>
            {GRID}<XAxis dataKey="city" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="co2_level" fill="#10b981" radius={[4,4,0,0]} name="CO2" barSize={14} animationDuration={1200}/>
            <Bar dataKey="so2_level" fill="#ef4444" radius={[4,4,0,0]} name="SO2" barSize={14} animationDuration={1200}/>
            <Bar dataKey="no2_level" fill="#f59e0b" radius={[4,4,0,0]} name="NO2" barSize={14} animationDuration={1200}/>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="PM2.5 Trend">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={pollutantsData}>
            {GRID}<XAxis dataKey="city" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="pm25_level" fill="#8b5cf6" radius={[6,6,0,0]} name="PM2.5" animationDuration={1200} barSize={28}/>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="PM10 vs CO">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={pollutantsData}>
            {GRID}<XAxis dataKey="city" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="pm10_level" fill="#3b82f6" radius={[4,4,0,0]} name="PM10" barSize={16} animationDuration={1200}/>
            <Bar dataKey="co_level" fill="#06b6d4" radius={[4,4,0,0]} name="CO" barSize={16} animationDuration={1200}/>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  if (view === 'Histogram') return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="Full Pollutant Distribution by City" style={{ gridColumn:'span 2' }}>
        <ResponsiveContainer width="100%" height={H + 40}>
          <BarChart data={pollutantsData}>
            {GRID}<XAxis dataKey="city" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            {pollKeys.map(k => <Bar key={k} dataKey={k} fill={pollColors[k]} radius={[3,3,0,0]} name={k.replace('_level','').toUpperCase()} barSize={10} animationDuration={1200}/>)}
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="CO2 Histogram">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={pollutantsData}>
            {GRID}<XAxis dataKey="city" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="co2_level" fill="#10b981" radius={[6,6,0,0]} name="CO2" animationDuration={1200} barSize={28}/>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Hazardous Particulates (PM2.5 + PM10)">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={pollutantsData}>
            {GRID}<XAxis dataKey="city" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="pm25_level" fill="#8b5cf6" radius={[4,4,0,0]} name="PM2.5" barSize={16} animationDuration={1200}/>
            <Bar dataKey="pm10_level" fill="#3b82f6" radius={[4,4,0,0]} name="PM10" barSize={16} animationDuration={1200}/>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  const lahore = pollutantsData.find(d => d.city === 'Lahore');
  const pieData = pollKeys.map(k => ({ name: k.replace('_level','').toUpperCase(), value: lahore[k], fill: pollColors[k] }));
  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="Lahore Pollutant Composition (Pie)">
        <ResponsiveContainer width="100%" height={H}>
          <PieChart>
            <Tooltip contentStyle={TT_STYLE}/>
            <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={105} paddingAngle={4} dataKey="value" animationDuration={1200}>
              {pieData.map((_,i)=><Cell key={i} fill={_.fill} strokeWidth={0}/>)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Pollutant Radial (All Cities — PM2.5)">
        <ResponsiveContainer width="100%" height={H}>
          <RadialBarChart cx="50%" cy="50%" innerRadius={20} outerRadius={110} data={pollutantsData.map((d,i)=>({ name:d.city, value:d.pm25_level, fill:C[i%C.length] }))} startAngle={180} endAngle={0}>
            <Tooltip contentStyle={TT_STYLE}/>
            <RadialBar dataKey="value" cornerRadius={4} animationDuration={1200}/>
          </RadialBarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );
}
