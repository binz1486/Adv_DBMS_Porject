import React from 'react';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, Tooltip, ResponsiveContainer, Cell, RadialBarChart, RadialBar, XAxis, YAxis } from 'recharts';
import { airQualityTrend, monthlyTrend } from '../../data/dummyData';
import { C, TT_STYLE, TICK, GRID, H, ChartBox } from '../core/AnalysisShared';

export function AirQualityPanel({ view }) {
  const cities = ['lahore','beijing','delhi','london','newYork'];
  const cityLabels = { lahore:'Lahore', beijing:'Beijing', delhi:'Delhi', london:'London', newYork:'New York' };

  if (view === 'Graphs') return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="AQI Trend — All Cities" style={{ gridColumn:'span 2' }}>
        <ResponsiveContainer width="100%" height={H}>
          <LineChart data={airQualityTrend}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            {cities.map((c,i) => <Line key={c} type="monotone" dataKey={c} stroke={C[i]} strokeWidth={2} dot={false} name={cityLabels[c]} animationDuration={1200}/>)}
          </LineChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Monthly Average AQI">
        <ResponsiveContainer width="100%" height={H}>
          <AreaChart data={monthlyTrend}>
            <defs><linearGradient id="aqig" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient></defs>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Area type="monotone" dataKey="avg_aqi" stroke="#10b981" strokeWidth={3} fill="url(#aqig)" animationDuration={1200}/>
          </AreaChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Max AQI Peaks">
        <ResponsiveContainer width="100%" height={H}>
          <AreaChart data={monthlyTrend}>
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
      <ChartBox title="AQI Comparison by Month" style={{ gridColumn:'span 2' }}>
        <ResponsiveContainer width="100%" height={H + 40}>
          <BarChart data={airQualityTrend}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            {cities.slice(0,4).map((c,i) => <Bar key={c} dataKey={c} fill={C[i]} radius={[4,4,0,0]} name={cityLabels[c]} animationDuration={1200} barSize={12}/>)}
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Avg vs Max Distribution">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={monthlyTrend}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="avg_aqi" fill="#10b981" radius={[4,4,0,0]} name="Avg AQI" animationDuration={1200} barSize={16}/>
            <Bar dataKey="max_aqi" fill="#ef4444" radius={[4,4,0,0]} name="Max AQI" animationDuration={1200} barSize={16}/>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="City AQI Level (Dec)">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart layout="vertical" data={cities.map(c => ({ name: cityLabels[c], value: airQualityTrend[11][c] }))}>
            {GRID}<XAxis type="number" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={TICK} width={70}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="value" radius={[0,6,6,0]} animationDuration={1200} barSize={20}>
              {cities.map((_,i) => <Cell key={i} fill={C[i]}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  const decData = cities.map((c, i) => ({ name: cityLabels[c], value: airQualityTrend[11][c], fill: C[i] }));
  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="AQI Share — December (Donut)">
        <ResponsiveContainer width="100%" height={H}>
          <PieChart>
            <Tooltip contentStyle={TT_STYLE}/>
            <Pie data={decData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={4} dataKey="value" animationDuration={1200}>
              {decData.map((d, i) => <Cell key={i} fill={d.fill} strokeWidth={0}/>)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div style={{ display:'flex', flexWrap:'wrap', gap:'10px', marginTop:'8px' }}>
          {decData.map((d, i) => (
            <span key={d.name} style={{ display:'flex', alignItems:'center', gap:'5px', fontSize:'11px', color:'rgba(148,163,184,0.7)' }}>
              <span style={{ width:'8px', height:'8px', borderRadius:'50%', background:C[i], display:'inline-block' }}/>
              {d.name}
            </span>
          ))}
        </div>
      </ChartBox>
      <ChartBox title="Radial AQI by City">
        <ResponsiveContainer width="100%" height={H}>
          <RadialBarChart cx="50%" cy="50%" innerRadius={20} outerRadius={110} data={decData} startAngle={180} endAngle={0}>
            <Tooltip contentStyle={TT_STYLE}/>
            <RadialBar minAngle={15} dataKey="value" animationDuration={1200} cornerRadius={4}/>
          </RadialBarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );
}
