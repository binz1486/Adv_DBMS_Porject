import React from 'react';
import { BarChart, Bar, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, RadialBarChart, RadialBar, XAxis, YAxis } from 'recharts';
import { disasterEvents } from '../../data/dummyData';
import { C, TT_STYLE, TICK, GRID, H, ChartBox } from '../core/AnalysisShared';

export function DisastersPanel({ view }) {
  const SEV = { Critical:'#ef4444', High:'#f97316', Moderate:'#eab308', Low:'#10b981' };
  const byType = disasterEvents.map(d => ({ name: d.disaster_type, area: d.affected_area_km2, severity: d.severity_level }));
  const bySeverity = ['Critical','High','Moderate','Low'].map(s => ({ name: s, count: disasterEvents.filter(d=>d.severity_level===s).length, fill: SEV[s] }));

  if (view === 'Graphs') return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="Affected Area by Disaster (km²)" style={{ gridColumn:'span 2' }}>
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={byType}>
            {GRID}<XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ ...TICK, fontSize:9 }}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="area" radius={[6,6,0,0]} animationDuration={1200} barSize={36}>
              {byType.map((d,i) => <Cell key={i} fill={SEV[d.severity]}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Casualties Count">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={disasterEvents.map(d => ({ name: d.city+' '+d.disaster_type.split(' ')[0], val: d.casualties_count }))}>
            {GRID}<XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ ...TICK, fontSize:9 }}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="val" fill="#ef4444" radius={[6,6,0,0]} name="Casualties" animationDuration={1200} barSize={28}/>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Severity Counts">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={bySeverity}>
            {GRID}<XAxis dataKey="name" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="count" radius={[6,6,0,0]} animationDuration={1200} barSize={36}>
              {bySeverity.map((d,i) => <Cell key={i} fill={d.fill}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  if (view === 'Histogram') return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="Affected Area Distribution" style={{ gridColumn:'span 2' }}>
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={disasterEvents.map(d => ({ name: d.disaster_type, area: d.affected_area_km2, severity: d.severity_level }))}>
            {GRID}<XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ ...TICK, fontSize:9 }}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="area" radius={[6,6,0,0]} animationDuration={1200}>
              {disasterEvents.map((d,i) => <Cell key={i} fill={SEV[d.severity_level]}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Severity Frequency">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={bySeverity}>
            {GRID}<XAxis dataKey="name" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="count" radius={[6,6,0,0]} animationDuration={1200}>
              {bySeverity.map((d,i)=><Cell key={i} fill={d.fill}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Active vs Resolved">
        <ResponsiveContainer width="100%" height={H}>
          <PieChart>
            <Tooltip contentStyle={TT_STYLE}/>
            <Pie data={[
              { name:'Resolved', value: disasterEvents.filter(d=>d.ended_at).length, fill:'#10b981' },
              { name:'Active', value: disasterEvents.filter(d=>!d.ended_at).length, fill:'#ef4444' },
            ]} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={6} animationDuration={1200}>
              {['#10b981','#ef4444'].map((c,i)=><Cell key={i} fill={c} strokeWidth={0}/>)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="Disaster Severity Distribution (Pie)">
        <ResponsiveContainer width="100%" height={H}>
          <PieChart>
            <Tooltip contentStyle={TT_STYLE}/>
            <Pie data={bySeverity} cx="50%" cy="50%" outerRadius={110} dataKey="count" paddingAngle={5} animationDuration={1200}>
              {bySeverity.map((d,i)=><Cell key={i} fill={d.fill} strokeWidth={0}/>)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Affected Area Radial">
        <ResponsiveContainer width="100%" height={H}>
          <RadialBarChart cx="50%" cy="50%" innerRadius={25} outerRadius={110} data={byType.map((d,i)=>({ ...d, fill: SEV[d.severity] }))} startAngle={180} endAngle={0}>
            <Tooltip contentStyle={TT_STYLE}/>
            <RadialBar dataKey="area" cornerRadius={4} animationDuration={1200}/>
          </RadialBarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );
}
