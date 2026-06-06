import { useState, useRef, useEffect } from 'react';
import { useThemeColors } from '../../utils/theme';

const DOMAIN_ICONS = {
  'Air Quality': (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2" />
    </svg>
  ),
  'Disasters': (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  'Emissions': (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="20" x2="12" y2="10" /><line x1="18" y1="20" x2="18" y2="4" /><line x1="6" y1="20" x2="6" y2="16" />
    </svg>
  ),
  'Pollutants': (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
  'Weather': (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
    </svg>
  ),
  'AQI': (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v20M2 12h20M12 2a10 10 0 1 0 10 10 10 10 0 0 0-10-10z" />
    </svg>
  ),
};

const DOMAIN_COLORS = {
  'Air Quality': '#10b981',
  'Disasters': '#ef4444',
  'Emissions': '#f59e0b',
  'Pollutants': '#8b5cf6',
  'Weather': '#3b82f6',
  'AQI': '#06b6d4',
};

export default function AnalysisTabBar({ openTabs, activeTab, onSelect, onClose, onAddTab, allTabs }) {
  const t = useThemeColors();
  const scrollRef = useRef(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handler = (e) => {
      if (e.deltaY !== 0) { e.preventDefault(); el.scrollLeft += e.deltaY; }
    };
    el.addEventListener('wheel', handler, { passive: false });
    return () => el.removeEventListener('wheel', handler);
  }, []);

  const closedTabs = allTabs.filter(tab => !openTabs.includes(tab));

  return (
    <div style={{
      position: 'sticky', top: '56px', zIndex: 35,
      background: t.bgSurface,
      borderBottom: `1px solid ${t.borderLight}`,
      display: 'flex', alignItems: 'stretch', minHeight: '38px', userSelect: 'none',
    }}>
      {/* Scrollable tab list */}
      <div ref={scrollRef} style={{ display: 'flex', alignItems: 'stretch', overflowX: 'auto', flex: 1, scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        {openTabs.map((tab) => {
          const isActive = tab === activeTab;
          const color = DOMAIN_COLORS[tab] || '#10b981';
          return (
            <div
              key={tab}
              onClick={() => onSelect(tab)}
              style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                padding: '0 16px 0 14px', cursor: 'pointer',
                borderRight: `1px solid ${t.borderLight}`,
                minWidth: 'max-content', position: 'relative',
                background: isActive ? t.bgCard : 'transparent',
                color: isActive ? t.textPrimary : t.textMuted,
                fontSize: '12px', fontWeight: isActive ? 600 : 500,
                transition: 'background 0.15s, color 0.15s',
              }}
              onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = t.bgCard; e.currentTarget.style.color = t.textSecondary; } }}
              onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = t.textMuted; } }}
            >
              {isActive && (
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '2px', background: color }} />
              )}
              <span style={{ color: isActive ? color : 'inherit', display: 'flex', flexShrink: 0 }}>{DOMAIN_ICONS[tab]}</span>
              <span style={{ whiteSpace: 'nowrap' }}>{tab}</span>
              <button
                onClick={e => { e.stopPropagation(); onClose(tab); }}
                style={{
                  marginLeft: '4px', width: '16px', height: '16px', borderRadius: '3px', border: 'none',
                  background: 'transparent', color: t.textDimmest, display: 'flex', alignItems: 'center',
                  justifyContent: 'center', cursor: 'pointer', fontSize: '11px', lineHeight: 1, padding: 0, flexShrink: 0,
                  transition: 'background 0.1s, color 0.1s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.15)'; e.currentTarget.style.color = '#ef4444'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = t.textDimmest; }}
                title={`Close ${tab}`}
              >×</button>
            </div>
          );
        })}
      </div>

      {/* Right side: add closed tabs back */}
      {closedTabs.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', borderLeft: `1px solid ${t.borderLight}`, padding: '0 6px', gap: '2px', flexShrink: 0 }}>
          {closedTabs.map(tab => (
            <button
              key={tab} onClick={() => onAddTab(tab)} title={`Reopen ${tab}`}
              style={{
                display: 'flex', alignItems: 'center', gap: '4px', padding: '3px 8px', borderRadius: '5px',
                border: 'none', background: 'transparent', color: t.textMuted, cursor: 'pointer',
                fontSize: '10px', fontWeight: 600, transition: 'background 0.15s, color 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = t.bgCard; e.currentTarget.style.color = t.textSecondary; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = t.textMuted; }}
            >
              <span style={{ color: DOMAIN_COLORS[tab], display: 'flex' }}>{DOMAIN_ICONS[tab]}</span>
              <span>{tab}</span>
            </button>
          ))}
        </div>
      )}

      <style>{`div::-webkit-scrollbar { display: none; }`}</style>
    </div>
  );
}
