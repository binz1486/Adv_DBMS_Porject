import React from 'react';
import { BarChart, Bar, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, RadialBarChart, RadialBar, XAxis, YAxis, ScatterChart, Scatter, ZAxis } from 'recharts';
import { emissionSources } from '../../data/dummyData';
import { C, TT_STYLE, TICK, GRID, H, ChartBox } from '../core/AnalysisShared';

export function EmissionsPanel({ view }) {
  const totalPerCity = {};
  emissionSources.forEach(s => { totalPerCity[s.city] = (totalPerCity[s.city]||0) + s.emission_rate; });
  const cityData = Object.entries(totalPerCity).map(([city,val]) => ({ city, val })).sort((a,b)=>b.val-a.val);

  if (view === 'Graphs') return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="Emission Rate by Source" style={{ gridColumn:'span 2' }}>
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={emissionSources}>
            {GRID}<XAxis dataKey="source_type" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="emission_rate" radius={[6,6,0,0]} animationDuration={1200} barSize={36} name="Rate (kt/yr)">
              {emissionSources.map((_,i)=><Cell key={i} fill={C[i%C.length]}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="City Total Load">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart layout="vertical" data={cityData}>
            {GRID}<XAxis type="number" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis dataKey="city" type="category" axisLine={false} tickLine={false} tick={TICK} width={70}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="val" radius={[0,6,6,0]} animationDuration={1200} barSize={22} name="Total kt/yr">
              {cityData.map((_,i)=><Cell key={i} fill={C[i%C.length]}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Active vs Inactive Sources">
        <ResponsiveContainer width="100%" height={H}>
          <PieChart>
            <Tooltip contentStyle={TT_STYLE}/>
            <Pie data={[
              { name:'Active', value: emissionSources.filter(s=>s.is_active).length },
              { name:'Inactive', value: emissionSources.filter(s=>!s.is_active).length },
            ]} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={6} animationDuration={1200}>
              <Cell fill="#10b981" strokeWidth={0}/><Cell fill="#ef4444" strokeWidth={0}/>
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  if (view === 'Histogram') return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="Emission Rate Distribution" style={{ gridColumn:'span 2' }}>
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={[...emissionSources].sort((a,b)=>b.emission_rate-a.emission_rate)}>
            {GRID}<XAxis dataKey="source_type" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="emission_rate" radius={[6,6,0,0]} animationDuration={1200} name="kt/yr">
              {emissionSources.map((_,i)=><Cell key={i} fill={C[i%C.length]}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="City Emission Frequency">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={cityData}>
            {GRID}<XAxis dataKey="city" axisLine={false} tickLine={false} tick={{ ...TICK, fontSize:9 }}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="val" fill="#f59e0b" radius={[6,6,0,0]} name="Total kt/yr" animationDuration={1200} barSize={24}/>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Source vs City (Scatter)">
        <ResponsiveContainer width="100%" height={H}>
          <ScatterChart>
            {GRID}<XAxis dataKey="emission_rate" name="Rate" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis dataKey="emission_rate" name="Rate" axisLine={false} tickLine={false} tick={TICK}/>
            <ZAxis range={[40,200]}/><Tooltip contentStyle={TT_STYLE}/>
            <Scatter data={emissionSources} fill="#f59e0b" animationDuration={1200}/>
          </ScatterChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  const pieData = emissionSources.map((s,i) => ({ name: s.source_type, value: s.emission_rate, fill: C[i%C.length] }));
  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="Source Share (Donut)">
        <ResponsiveContainer width="100%" height={H}>
          <PieChart>
            <Tooltip contentStyle={TT_STYLE}/>
            <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={4} dataKey="value" animationDuration={1200}>
              {pieData.map((_,i)=><Cell key={i} fill={C[i%C.length]} strokeWidth={0}/>)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="City Load Radial">
        <ResponsiveContainer width="100%" height={H}>
          <RadialBarChart cx="50%" cy="50%" innerRadius={25} outerRadius={110} data={cityData.map((d,i)=>({ ...d, name: d.city, fill: C[i%C.length] }))} startAngle={180} endAngle={0}>
            <Tooltip contentStyle={TT_STYLE}/>
            <RadialBar dataKey="val" cornerRadius={4} animationDuration={1200}/>
          </RadialBarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );
}
