import { NavLink } from 'react-router-dom';

const links = [
  { to: '/',            icon: '🌍', label: 'Dashboard'    },
  { to: '/temperature', icon: '🌡️', label: 'Temperature'  },
  { to: '/co2',         icon: '💨', label: 'CO₂ Emissions' },
  { to: '/hazards',     icon: '⚠️', label: 'Hazard Alerts' },
];

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-gray-900 text-white flex flex-col p-6 gap-2 fixed">
      <div className="mb-8">
        <h1 className="text-xl font-bold text-emerald-400">🌿 AHIE</h1>
        <p className="text-xs text-gray-400 mt-1">Atmospheric Hazard<br/>Intelligence Engine</p>
      </div>
      <nav className="flex flex-col gap-1">
        {links.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all
              ${isActive
                ? 'bg-emerald-600 text-white'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`
            }
          >
            <span>{link.icon}</span>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto text-xs text-gray-600 text-center">
        Adv. DBMS Project<br/>UON 2025
      </div>
    </aside>
  );
}