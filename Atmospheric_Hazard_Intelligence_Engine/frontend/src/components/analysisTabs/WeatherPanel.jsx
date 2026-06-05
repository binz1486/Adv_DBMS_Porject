import React from 'react';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, Tooltip, ResponsiveContainer, Cell, RadialBarChart, RadialBar, XAxis, YAxis, PieChart, Pie } from 'recharts';
import { weatherData } from '../../data/dummyData';
import { C, TT_STYLE, TICK, GRID, H, ChartBox } from '../core/AnalysisShared';

export function WeatherPanel({ view }) {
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
              {pieData.map((_,i)=><Cell key={i} fill={C[i%C.length]} strokeWidth={0}/>)}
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
