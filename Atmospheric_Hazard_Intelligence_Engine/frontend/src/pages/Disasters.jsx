import { useState } from 'react';
import { disasterEvents, evacuationZones } from '../data/dummyData';

const SEVERITY_BASE = {
  Critical: { bg: 'bg-red-500/10', text: 'text-red-500', border: 'border-red-500/30' },
  High: { bg: 'bg-orange-500/10', text: 'text-orange-500', border: 'border-orange-500/30' },
  Moderate: { bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/30' },
  Low: { bg: 'bg-emerald-500/10', text: 'text-emerald-500', border: 'border-emerald-500/30' },
};

export default function Disasters() {
  const [selectedId, setSelectedId] = useState(disasterEvents[0]?.disaster_id);

  const stats = {
    Critical: disasterEvents.filter(d => d.severity_level === 'Critical').length,
    High: disasterEvents.filter(d => d.severity_level === 'High').length,
    Moderate: disasterEvents.filter(d => d.severity_level === 'Moderate').length,
    Low: disasterEvents.filter(d => d.severity_level === 'Low').length,
  };

  const selectedDisaster = disasterEvents.find(d => d.disaster_id === selectedId);
  const relatedZones = evacuationZones.filter(z => z.disaster_id === selectedId);

  return (
    <div className="w-full max-w-full space-y-6 pb-10">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {Object.entries(stats).map(([level, count]) => (
          <div key={level} className={`border rounded-2xl p-6 shadow-sm overflow-hidden relative group transition-all ${SEVERITY_BASE[level].border} bg-[var(--bg-surface)]`}>
            <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 blur-[40px] opacity-10 group-hover:opacity-20 transition-opacity rounded-full ${SEVERITY_BASE[level].bg.replace('/10', '')}`}></div>
            <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] mb-2 relative z-10">{level} Incidents</h4>
            <div className="flex items-baseline gap-2 relative z-10">
               <span className={`text-4xl font-black ${SEVERITY_BASE[level].text}`}>{count}</span>
               <div className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase ${SEVERITY_BASE[level].bg} ${SEVERITY_BASE[level].text}`}>Active Track</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 min-h-[600px]">
        {/* LEFT: Incident List */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-black text-[var(--text-primary)] uppercase text-xs tracking-widest">Active Incident List</h3>
            <span className="text-[10px] text-[var(--text-muted)] font-bold">{disasterEvents.length} Total</span>
          </div>
          <div className="space-y-3 overflow-y-auto max-h-96 pr-2 custom-scrollbar">
            {disasterEvents.map(event => (
              <div 
                key={event.disaster_id}
                onClick={() => setSelectedId(event.disaster_id)}
                className={`bg-[var(--bg-surface)] border rounded-2xl p-5 cursor-pointer transition-all relative overflow-hidden group
                  ${selectedId === event.disaster_id 
                    ? 'border-[var(--accent-green)] shadow-lg shadow-emerald-500/10' 
                    : 'border-[var(--border)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-hover)]'}`}
              >
                <div className={`absolute top-0 left-0 w-1.5 h-full ${SEVERITY_BASE[event.severity_level].bg.replace('/10', '')}`}></div>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-black text-[var(--text-primary)] text-base">{event.disaster_type}</h4>
                    <p className="text-[10px] text-[var(--text-muted)] font-bold">{event.city} • {event.started_at}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase bg-[var(--bg-base)] border border-[var(--border)] ${SEVERITY_BASE[event.severity_level].text}`}>
                    {event.severity_level}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-4">
                   <div className="flex items-center gap-1.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${event.ended_at ? 'bg-[var(--text-muted)]' : 'bg-[var(--accent-red)] animate-pulse'}`}></div>
                      <span className="text-[9px] font-bold text-[var(--text-secondary)] uppercase">{event.ended_at ? 'Resolved' : 'In Progress'}</span>
                   </div>
                   <div className="text-[9px] font-bold text-[var(--text-muted)] uppercase">Ref: #{event.disaster_id}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: Detail View */}
        <div className="">
          {selectedId && selectedDisaster ? (
            <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-3xl h-full flex flex-col sticky top-24 overflow-hidden">
               {/* Detail Header */}
               <div className="p-8 border-b border-[var(--border)] bg-gradient-to-br from-[var(--bg-base)]/50 to-transparent">
                  <div className="flex justify-between items-start mb-8">
                     <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${SEVERITY_BASE[selectedDisaster.severity_level].bg} ${SEVERITY_BASE[selectedDisaster.severity_level].text}`}>
                       {selectedDisaster.severity_level} Severity
                     </span>
                     <div className="text-right">
                        <p className="text-[10px] text-[var(--text-muted)] font-bold uppercase tracking-widest mb-1">Status Code</p>
                        <p className="text-sm font-black text-[var(--text-primary)]">{selectedDisaster.ended_at ? 'RESOLVED' : 'ACTIVE_TRACKING'}</p>
                     </div>
                  </div>
                  <h2 className="text-4xl font-black text-[var(--text-primary)] tracking-tighter mb-4">{selectedDisaster.disaster_type}</h2>
                  <div className="flex flex-wrap gap-6 text-[var(--text-secondary)]">
                     <div className="flex items-center gap-2">
                        <span className="text-lg">📍</span>
                        <div className="flex flex-col">
                           <span className="text-[9px] font-black text-[var(--text-muted)] uppercase">Location</span>
                           <span className="text-sm font-bold">{selectedDisaster.city}, North Region</span>
                        </div>
                     </div>
                     <div className="flex items-center gap-2">
                        <span className="text-lg">📅</span>
                        <div className="flex flex-col">
                           <span className="text-[9px] font-black text-[var(--text-muted)] uppercase">Timeline</span>
                           <span className="text-sm font-bold">{selectedDisaster.started_at} — {selectedDisaster.ended_at || 'Present'}</span>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Detail Body */}
               <div className="p-8 space-y-10 overflow-y-auto">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                     <div className="bg-[var(--bg-base)]/50 border border-[var(--border)] rounded-2xl p-5">
                        <p className="text-[10px] font-black text-[var(--text-muted)] uppercase mb-3 tracking-widest">Impact Analytics</p>
                        <div className="space-y-4">
                           <div className="flex justify-between items-center">
                              <span className="text-sm text-[var(--text-secondary)]">Affected Area</span>
                              <span className="text-sm font-black text-[var(--text-primary)]">{selectedDisaster.affected_area_km2.toLocaleString()} km²</span>
                           </div>
                           <div className="flex justify-between items-center">
                              <span className="text-sm text-[var(--text-secondary)]">CASUALTIES</span>
                              <span className="text-sm font-black text-[var(--accent-red)]">{selectedDisaster.casualties_count} confirmed</span>
                           </div>
                        </div>
                     </div>
                     <div className="bg-[var(--bg-base)]/50 border border-[var(--border)] rounded-2xl p-5">
                        <p className="text-[10px] font-black text-[var(--text-muted)] uppercase mb-3 tracking-widest">Risk Assessment</p>
                        <p className="text-xs text-[var(--text-secondary)] leading-relaxed font-medium">
                          Real-time sensors indicate continuous atmospheric feedback loops. Smog density at core is 14x above normal safety limits.
                        </p>
                     </div>
                  </div>

                  {/* Evacuation Zones */}
                  <div>
                    <h4 className="flex items-center gap-2 font-black text-[var(--text-primary)] text-sm uppercase tracking-widest mb-6">
                      <span className="w-1.5 h-6 bg-[var(--accent-green)] rounded-full"></span>
                      Evacuation Intelligence Mapping
                    </h4>
                    <div className="space-y-3">
                      {relatedZones.length > 0 ? relatedZones.map(zone => (
                        <div key={zone.zone_id} className="bg-[var(--bg-base)] border border-[var(--border)] rounded-2xl p-5 flex items-center justify-between group hover:border-[var(--border-hover)] transition-all">
                           <div className="flex items-center gap-5">
                              <div className="w-12 h-12 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl flex items-center justify-center text-xl grayscale group-hover:grayscale-0 transition-all">
                                🗺️
                              </div>
                              <div>
                                 <h5 className="text-sm font-black text-[var(--text-primary)]">{zone.zone_name}</h5>
                                 <p className="text-[10px] font-bold text-[var(--text-muted)]">Radius: {zone.radius_km} km • Issued: {zone.issued_at}</p>
                              </div>
                           </div>
                           <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase
                             ${zone.evacuation_status === 'active' ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 
                               zone.evacuation_status === 'cleared' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 
                               'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'}`}>
                             {zone.evacuation_status}
                           </span>
                        </div>
                      )) : (
                        <div className="text-center py-10 bg-[var(--bg-base)] rounded-3xl border border-[var(--border)] border-dashed">
                           <p className="text-[var(--text-muted)] text-xs font-bold uppercase tracking-widest">No evacuation zones mapped for this event.</p>
                        </div>
                      )}
                    </div>
                  </div>
               </div>
            </div>
          ) : (
            <div className="h-full border-2 border-dashed border-[var(--border)] rounded-3xl flex flex-col items-center justify-center text-center p-12 opacity-50">
               <span className="text-4xl mb-6 grayscale">📡</span>
               <h3 className="text-lg font-black text-[var(--text-primary)] uppercase tracking-widest">Awaiting Incident Data</h3>
               <p className="text-xs text-[var(--text-muted)] font-medium mt-2">Select an active incident from the ledger to view detailed metrics and operational logs.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
