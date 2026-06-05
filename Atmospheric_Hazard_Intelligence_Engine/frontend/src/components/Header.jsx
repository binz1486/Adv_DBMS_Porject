import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function Header() {
  const [time, setTime] = useState(new Date());
  const location = useLocation();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard';
    const segment = path.substring(1);
    return segment.charAt(0).toUpperCase() + segment.slice(1).replace(/([A-Z])/g, ' $1');
  };

  return (
    <header className="h-14 fixed top-0 left-[240px] right-0 bg-[var(--bg-base)]/80 backdrop-blur-md border-b border-[var(--border)] flex items-center justify-between px-8 z-30">
      {/* Left: Breadcrumbs */}
      <div className="flex flex-col">
        <div className="flex items-center gap-2 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">
          <span>Home</span>
          <span className="text-[var(--text-muted)] text-[8px]">/</span>
          <span className="text-[var(--text-secondary)]">{getPageTitle()}</span>
        </div>
        <h2 className="text-lg font-bold text-[var(--text-primary)] leading-tight -mt-0.5">{getPageTitle()}</h2>
      </div>

      {/* Center: Search Bar */}
      <div className="hidden lg:flex flex-1 max-w-md mx-8">
        <div className="relative w-full">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[var(--text-muted)]">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <input 
            type="text" 
            placeholder="Search locations, events, pollutants..." 
            className="w-full bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-secondary)] placeholder:text-[var(--text-muted)] text-sm rounded-full pl-10 pr-12 py-1.5 focus:outline-none focus:border-[var(--border-hover)] focus:bg-[var(--bg-hover)] transition-all"
          />
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <kbd className="px-1.5 py-0.5 text-[10px] font-bold bg-[var(--bg-base)] border border-[var(--border)] text-[var(--text-muted)] rounded flex items-center gap-0.5">
              <span>⌘</span><span>K</span>
            </kbd>
          </div>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-6">
        {/* Time display */}
        <div className="hidden xl:flex flex-col items-end">
          <p className="text-[12px] font-bold text-[var(--text-primary)] tabular-nums">
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </p>
          <p className="text-[10px] text-[var(--text-muted)] font-semibold uppercase tracking-tighter">
            {time.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
          </p>
        </div>

        <div className="h-6 w-px bg-[var(--border)]"></div>

        <div className="flex items-center gap-3">
          <button className="relative p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg transition-all hover:border-[var(--border-hover)]">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[var(--accent-red)] rounded-full ring-2 ring-[var(--bg-base)]"></span>
          </button>
          
          <div className="w-9 h-9 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-center p-1 cursor-pointer hover:border-[var(--border-hover)]">
             <div className="w-full h-full rounded-full bg-gradient-to-tr from-emerald-500 to-blue-500"></div>
          </div>
        </div>
      </div>
    </header>
  );
}
