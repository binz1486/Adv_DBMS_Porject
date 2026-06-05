import { useState } from 'react';
import AnalysisTabBar from '../components/core/AnalysisTabBar';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, RadialBarChart, RadialBar,
  ScatterChart, Scatter, ZAxis,
} from 'recharts';
import {
  airQualityTrend, pollutantsData, weatherData,
  emissionSources, disasterEvents, monthlyTrend,
} from '../data/dummyData';

/* ─── shared palette ─────────────────────────── */
const C = ['#10b981','#3b82f6','#f59e0b','#ef4444','#8b5cf6','#06b6d4'];
const TT_STYLE = { backgroundColor:'#0d1117', borderColor:'#1e2433', borderRadius:'10px', color:'#e2e8f0', fontSize:'12px' };
const TICK = { fill:'rgba(148,163,184,0.6)', fontSize:10, fontWeight:700 };
const GRID = <CartesianGrid strokeDasharray="3 3" stroke="#1e2433" opacity={0.5} />;

const ViewPills = ({ views, active, onSelect }) => (
  <div style={{ display:'flex', gap:'8px', marginBottom:'28px', flexWrap:'wrap' }}>
    {views.map(v => (
      <button key={v} onClick={() => onSelect(v)} style={{
        padding:'6px 18px', borderRadius:'20px', fontSize:'12px', fontWeight:700,
        border: active === v ? 'none' : '1px solid #1e2433',
        background: active === v ? '#10b981' : 'rgba(255,255,255,0.03)',
        color: active === v ? '#fff' : 'rgba(148,163,184,0.7)',
        cursor:'pointer', transition:'all 0.15s',
      }}>{v}</button>
    ))}
  </div>
);

/* ─── chart wrappers ──────────────────────────── */
const ChartBox = ({ title, children, style }) => (
  <div style={{
    background:'rgba(255,255,255,0.03)', border:'1px solid #1e2433',
    borderRadius:'20px', padding:'28px', ...style,
  }}>
    {title && <div style={{ fontSize:'12px', fontWeight:700, color:'rgba(148,163,184,0.7)', marginBottom:'20px', textTransform:'uppercase', letterSpacing:'1px' }}>{title}</div>}
    {children}
  </div>
);

const H = 260; // default chart height

/* ══════════════════════════════════════════════
   PANEL: AIR QUALITY
══════════════════════════════════════════════ */
function AirQualityPanel({ view }) {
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

  // Charts (Pie/Radial)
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

/* ══════════════════════════════════════════════
   PANEL: AQI
══════════════════════════════════════════════ */
function AQIPanel({ view }) {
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

/* ══════════════════════════════════════════════
   PANEL: DISASTERS
══════════════════════════════════════════════ */
function DisastersPanel({ view }) {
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

/* ══════════════════════════════════════════════
   PANEL: EMISSIONS
══════════════════════════════════════════════ */
function EmissionsPanel({ view }) {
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
              {emissionSources.map((_,i)=><Cell key={i} fill={C[i]}/>)}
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
              {cityData.map((_,i)=><Cell key={i} fill={C[i]}/>)}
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
              {emissionSources.map((_,i)=><Cell key={i} fill={C[i]}/>)}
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

  const pieData = emissionSources.map((s,i) => ({ name: s.source_type, value: s.emission_rate, fill: C[i] }));
  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="Source Share (Donut)">
        <ResponsiveContainer width="100%" height={H}>
          <PieChart>
            <Tooltip contentStyle={TT_STYLE}/>
            <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={4} dataKey="value" animationDuration={1200}>
              {pieData.map((_,i)=><Cell key={i} fill={C[i]} strokeWidth={0}/>)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="City Load Radial">
        <ResponsiveContainer width="100%" height={H}>
          <RadialBarChart cx="50%" cy="50%" innerRadius={25} outerRadius={110} data={cityData.map((d,i)=>({ ...d, name: d.city, fill: C[i] }))} startAngle={180} endAngle={0}>
            <Tooltip contentStyle={TT_STYLE}/>
            <RadialBar dataKey="val" cornerRadius={4} animationDuration={1200}/>
          </RadialBarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );
}

/* ══════════════════════════════════════════════
   PANEL: POLLUTANTS
══════════════════════════════════════════════ */
function PollutantsPanel({ view }) {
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

  // Charts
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
          <RadialBarChart cx="50%" cy="50%" innerRadius={20} outerRadius={110} data={pollutantsData.map((d,i)=>({ name:d.city, value:d.pm25_level, fill:C[i] }))} startAngle={180} endAngle={0}>
            <Tooltip contentStyle={TT_STYLE}/>
            <RadialBar dataKey="value" cornerRadius={4} animationDuration={1200}/>
          </RadialBarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );
}

/* ══════════════════════════════════════════════
   PANEL: WEATHER
══════════════════════════════════════════════ */
function WeatherPanel({ view }) {
  if (view === 'Graphs') return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="Temperature & Humidity Trends" style={{ gridColumn:'span 2' }}>
        <ResponsiveContainer width="100%" height={H}>
          <LineChart data={weatherData}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Line type="monotone" dataKey="temperature" stroke="#ef4444" strokeWidth={2.5} dot={false} name="Temp (°C)" animationDuration={1200}/>
            <Line type="monotone" dataKey="humidity" stroke="#3b82f6" strokeWidth={2.5} dot={false} name="Humidity (%)" animationDuration={1200}/>
          </LineChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Rainfall">
        <ResponsiveContainer width="100%" height={H}>
          <AreaChart data={weatherData}>
            <defs><linearGradient id="raing" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient></defs>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Area type="monotone" dataKey="rainfall_mm" stroke="#3b82f6" strokeWidth={3} fill="url(#raing)" name="Rainfall (mm)" animationDuration={1200}/>
          </AreaChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Wind Speed">
        <ResponsiveContainer width="100%" height={H}>
          <LineChart data={weatherData}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Line type="monotone" dataKey="wind_speed" stroke="#10b981" strokeWidth={2.5} dot={{ fill:'#10b981', r:3 }} name="Wind (km/h)" animationDuration={1200}/>
          </LineChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  if (view === 'Histogram') return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="All Weather Parameters" style={{ gridColumn:'span 2' }}>
        <ResponsiveContainer width="100%" height={H + 40}>
          <BarChart data={weatherData}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="temperature" fill="#ef4444" radius={[3,3,0,0]} name="Temp (°C)" barSize={12} animationDuration={1200}/>
            <Bar dataKey="humidity" fill="#3b82f6" radius={[3,3,0,0]} name="Humidity (%)" barSize={12} animationDuration={1200}/>
            <Bar dataKey="rainfall_mm" fill="#06b6d4" radius={[3,3,0,0]} name="Rainfall (mm)" barSize={12} animationDuration={1200}/>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Temperature Distribution">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={weatherData}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="temperature" fill="#ef4444" radius={[6,6,0,0]} name="Temp (°C)" animationDuration={1200} barSize={24}/>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Rainfall Distribution">
        <ResponsiveContainer width="100%" height={H}>
          <BarChart data={weatherData}>
            {GRID}<XAxis dataKey="month" axisLine={false} tickLine={false} tick={TICK}/>
            <YAxis axisLine={false} tickLine={false} tick={TICK}/>
            <Tooltip contentStyle={TT_STYLE}/>
            <Bar dataKey="rainfall_mm" fill="#06b6d4" radius={[6,6,0,0]} name="Rainfall (mm)" animationDuration={1200} barSize={24}/>
          </BarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );

  const pieData = [
    { name:'Jan', value: weatherData[0].temperature },
    { name:'Apr', value: weatherData[3].temperature },
    { name:'Jul', value: weatherData[6].temperature },
    { name:'Oct', value: weatherData[9].temperature },
  ];
  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
      <ChartBox title="Seasonal Temperature Mix (Pie)">
        <ResponsiveContainer width="100%" height={H}>
          <PieChart>
            <Tooltip contentStyle={TT_STYLE}/>
            <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" animationDuration={1200}>
              {pieData.map((_,i)=><Cell key={i} fill={C[i]} strokeWidth={0}/>)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Humidity Radial (Monthly)">
        <ResponsiveContainer width="100%" height={H}>
          <RadialBarChart cx="50%" cy="50%" innerRadius={20} outerRadius={110} data={weatherData.map((d,i)=>({ name:d.month, value:d.humidity, fill:C[i%C.length] }))} startAngle={180} endAngle={0}>
            <Tooltip contentStyle={TT_STYLE}/>
            <RadialBar dataKey="value" cornerRadius={4} animationDuration={1200}/>
          </RadialBarChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );
}

/* ══════════════════════════════════════════════
   PANEL ROUTER
══════════════════════════════════════════════ */
const VIEWS = ['Graphs', 'Histogram', 'Charts'];
const ALL_TABS = ['Air Quality', 'AQI', 'Disasters', 'Emissions', 'Pollutants', 'Weather'];

function TabContent({ domain, view }) {
  switch (domain) {
    case 'Air Quality':  return <AirQualityPanel view={view}/>;
    case 'AQI':          return <AQIPanel view={view}/>;
    case 'Disasters':    return <DisastersPanel view={view}/>;
    case 'Emissions':    return <EmissionsPanel view={view}/>;
    case 'Pollutants':   return <PollutantsPanel view={view}/>;
    case 'Weather':      return <WeatherPanel view={view}/>;
    default:             return null;
  }
}

/* ══════════════════════════════════════════════
   MAIN EXPORT
══════════════════════════════════════════════ */
export default function Analysis() {
  const [openTabs, setOpenTabs] = useState([...ALL_TABS]);
  const [activeTab, setActiveTab] = useState(ALL_TABS[0]);
  const [activeView, setActiveView] = useState('Graphs');

  const handleClose = (tab) => {
    const next = openTabs.filter(t => t !== tab);
    setOpenTabs(next);
    if (activeTab === tab) setActiveTab(next[next.length - 1] || null);
  };

  const handleAdd = (tab) => {
    const next = [...openTabs, tab];
    setOpenTabs(next);
    setActiveTab(tab);
  };

  const handleSelect = (tab) => {
    setActiveTab(tab);
    setActiveView('Graphs');
  };

  return (
    <div style={{ minHeight:'100vh', background:'#060810' }}>
      {/* VS Code Tab Bar — sticky under the fixed header */}
      <AnalysisTabBar
        openTabs={openTabs}
        activeTab={activeTab}
        onSelect={handleSelect}
        onClose={handleClose}
        onAddTab={handleAdd}
        allTabs={ALL_TABS}
      />

      {/* Content area */}
      {activeTab ? (
        <div style={{ padding:'28px 32px', animation:'fadeUp 0.3s ease-out' }}>
          {/* Breadcrumb */}
          <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'20px', fontSize:'11px', color:'rgba(100,116,139,0.6)', fontWeight:600 }}>
            <span>Analysis</span>
            <span style={{ opacity:0.4 }}>›</span>
            <span style={{ color:'#e2e8f0' }}>{activeTab}</span>
          </div>

          {/* Page title */}
          <h1 style={{
            fontSize:'28px', fontWeight:800, marginBottom:'6px',
            background:'linear-gradient(to right, #fff, rgba(255,255,255,0.5))',
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
          }}>
            {activeTab} Analysis
          </h1>
          <p style={{ color:'rgba(148,163,184,0.5)', fontSize:'13px', marginBottom:'28px' }}>
            Visualizing {activeTab.toLowerCase()} data across Graphs, Histograms, and Chart views.
          </p>

          {/* View type sub-tabs (pills) */}
          <ViewPills views={VIEWS} active={activeView} onSelect={setActiveView}/>

          {/* Chart content */}
          <TabContent domain={activeTab} view={activeView}/>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'60vh', gap:'16px', color:'rgba(100,116,139,0.5)' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>
          <p style={{ fontSize:'14px', fontWeight:600 }}>All tabs closed. Click a tab above to reopen it.</p>
        </div>
      )}

      <style>{`
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(10px); }
          to   { opacity:1; transform:translateY(0); }
        }
      `}</style>
    </div>
  );
}
