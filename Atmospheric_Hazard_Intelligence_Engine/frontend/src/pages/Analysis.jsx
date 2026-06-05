import { useState, useEffect } from 'react';
import AnalysisTabBar from '../components/core/AnalysisTabBar';
import { AirQualityPanel } from '../components/analysisTabs/AirQualityPanel';
import { AQIPanel }        from '../components/analysisTabs/AQIPanel';
import { DisastersPanel }  from '../components/analysisTabs/DisastersPanel';
import { EmissionsPanel }  from '../components/analysisTabs/EmissionsPanel';
import { PollutantsPanel } from '../components/analysisTabs/PollutantsPanel';
import { WeatherPanel }    from '../components/analysisTabs/WeatherPanel';

/* ─── View sub-tab pills ─────────────────────────────────────────── */
const VIEWS   = ['Graphs', 'Histogram', 'Charts'];
const ALL_TABS = ['Air Quality', 'AQI', 'Disasters', 'Emissions', 'Pollutants', 'Weather'];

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

/* ─── Panel Router ───────────────────────────────────────────────── */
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

/* ═══════════════════════════════════════════════════════════════════
   MAIN ANALYSIS PAGE
═══════════════════════════════════════════════════════════════════ */
export default function Analysis() {
  const [openTabs, setOpenTabs] = useState(() => {
    const saved = localStorage.getItem('ahie_open_tabs');
    return saved ? JSON.parse(saved) : []; // Default to empty array as requested
  });
  
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('ahie_active_tab') || null;
  });
  
  const [activeView, setActiveView] = useState('Graphs');

  useEffect(() => {
    localStorage.setItem('ahie_open_tabs', JSON.stringify(openTabs));
  }, [openTabs]);

  useEffect(() => {
    if (activeTab) {
      localStorage.setItem('ahie_active_tab', activeTab);
    } else {
      localStorage.removeItem('ahie_active_tab');
    }
  }, [activeTab]);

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
      {/* VS Code-style Tab Bar */}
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
            Live intelligence from the Atmospheric Hazard Database — {activeTab.toLowerCase()} domain.
          </p>

          {/* View pills */}
          <ViewPills views={VIEWS} active={activeView} onSelect={setActiveView}/>

          {/* Live chart content */}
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
