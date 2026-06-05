import { useState } from 'react';
import { NavLink } from 'react-router-dom';

const links = [
  { to: '/',          icon: '🏠', label: 'Dashboard'    },
  { to: '/airquality',icon: '🌫️', label: 'Air Quality'  },
  { to: '/pollutants',icon: '🧪', label: 'Pollutants'   },
  { to: '/weather',   icon: '🌦️', label: 'Weather'      },
  { to: '/disasters', icon: '🚨', label: 'Disasters'    },
  { to: '/alerts',    icon: '🔔', label: 'Alerts'       },
  { to: '/emissions', icon: '🏭', label: 'Emissions'    },
];

export default function Sidebar({ onCollapse }) {
  const [collapsed, setCollapsed] = useState(false);

  const toggleCollapse = () => {
    const newState = !collapsed;
    setCollapsed(newState);
    if (onCollapse) onCollapse(newState);
  };

  return (
    <aside 
      className={`h-screen fixed left-0 top-0 bg-[var(--bg-surface)] border-r border-[var(--border)] flex flex-col z-40 transition-all duration-300
        ${collapsed ? 'w-[64px]' : 'w-[240px]'}`}
    >
      {/* Toggle Button */}
      <button 
        onClick={toggleCollapse}
        className="absolute -right-3 top-6 w-6 h-6 bg-[var(--bg-surface)] border border-[var(--border)] rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] shadow-md z-50 transition-transform hover:scale-110"
      >
        <span className="text-[10px] font-bold">{collapsed ? '›' : '‹'}</span>
      </button>

      {/* Top section: Logo */}
      <div className={`p-6 ${collapsed ? 'px-4' : ''}`}>
        <div className="flex items-center gap-3">
          <div className="min-w-[32px] w-8 h-8 rounded bg-[var(--accent-green)] flex items-center justify-center text-[var(--bg-base)] font-bold text-lg shrink-0">
            A
          </div>
          {!collapsed && (
            <div className="fade-in">
              <h1 className="font-extrabold text-[var(--text-primary)] leading-none text-lg">AHIE</h1>
              <p className="text-[var(--text-muted)] text-[10px] mt-1 font-medium tracking-tight">Intelligence Engine</p>
            </div>
          )}
        </div>
        
        {/* Status indicator */}
        {!collapsed && (
          <div className="mt-4 flex items-center gap-2 px-2 py-1 bg-[var(--bg-base)] border border-[var(--border)] rounded-full w-fit fade-in">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-green)] pulse-dot"></span>
            <span className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase">Systems Operational</span>
          </div>
        )}
        {collapsed && (
          <div className="mt-6 flex justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-green)] pulse-dot"></span>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        <div>
          {!collapsed && <h2 className="px-3 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-3 fade-in">Main Menu</h2>}
          <nav className="space-y-1">
            {links.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                title={collapsed ? link.label : ''}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 ${collapsed ? 'justify-center px-0' : 'px-3'} py-2.5 rounded-lg text-sm font-medium transition-all duration-150
                  ${isActive
                    ? 'bg-[var(--bg-hover)] text-[var(--accent-green)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'}`
                }
              >
                {({ isActive }) => (
                  <>
                    {/* Active Accent Bar */}
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-[var(--accent-green)] rounded-r-full" />
                    )}
                    
                    <span className={`text-base transition-transform group-hover:scale-110 ${isActive ? 'grayscale-0' : 'grayscale'}`}>{link.icon}</span>
                    {!collapsed && <span className="flex-1 whitespace-nowrap overflow-hidden text-ellipsis fade-in">{link.label}</span>}
                    
                    {!collapsed && <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[var(--text-muted)] text-xs">›</span>}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
        
        <div className="border-t border-[var(--border)] pt-6 opacity-30 mx-3"></div>
      </div>

      {/* Bottom section: User profile */}
      <div className={`p-4 border-t border-[var(--border)] bg-[var(--bg-surface)] ${collapsed ? 'px-2' : ''}`}>
        <div className={`flex items-center gap-3 p-2 rounded-xl hover:bg-[var(--bg-hover)] transition-colors group cursor-pointer ${collapsed ? 'justify-center' : 'justify-between'}`}>
          <div className="flex items-center gap-3 min-w-0">
            <div className="min-w-[40px] w-10 h-10 rounded-full bg-[var(--accent-green)] flex items-center justify-center text-[var(--bg-base)] font-bold text-sm ring-2 ring-[var(--bg-base)] shrink-0">
              BZ
            </div>
            {!collapsed && (
              <div className="overflow-hidden fade-in">
                <h4 className="text-sm font-semibold text-[var(--text-primary)] truncate">Binz Admin</h4>
                <p className="text-[10px] text-[var(--text-muted)] font-medium">System Analyst</p>
              </div>
            )}
          </div>
          {!collapsed && (
            <button className="text-[var(--text-muted)] hover:text-[var(--accent-red)] transition-colors p-1 fade-in">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}