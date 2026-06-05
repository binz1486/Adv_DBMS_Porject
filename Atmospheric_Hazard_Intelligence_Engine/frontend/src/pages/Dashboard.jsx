import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { tempData, co2Data, emissionsByCountry } from '../data/dummyData';

const StatCard = ({ title, value, unit, color, icon }) => (
  <div className={`bg-gray-800 rounded-xl p-5 border-l-4 ${color}`}>
    <div className="flex justify-between items-center">
      <div>
        <p className="text-gray-400 text-sm">{title}</p>
        <p className="text-white text-2xl font-bold mt-1">{value}<span className="text-sm font-normal text-gray-400 ml-1">{unit}</span></p>
      </div>
      <span className="text-3xl">{icon}</span>
    </div>
  </div>
);

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Dashboard</h2>
        <p className="text-gray-400 text-sm mt-1">Global climate overview</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Current Avg Temp"   value="15.9"  unit="°C"  color="border-red-500"    icon="🌡️" />
        <StatCard title="CO₂ Level"          value="421"   unit="ppm" color="border-yellow-500" icon="💨" />
        <StatCard title="Temp Rise (50yr)"   value="+1.9"  unit="°C"  color="border-orange-500" icon="📈" />
        <StatCard title="Active Hazards"     value="6"     unit=""    color="border-emerald-500" icon="⚠️" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">🌡️ Temperature Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={tempData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="year" stroke="#9CA3AF" tick={{ fontSize: 12 }} />
              <YAxis stroke="#9CA3AF" tick={{ fontSize: 12 }} domain={[13.5, 16.5]} />
              <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', color: '#fff' }} />
              <Line type="monotone" dataKey="temp" stroke="#F87171" strokeWidth={2} dot={{ fill: '#F87171' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-gray-800 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">💨 CO₂ Emissions (ppm)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={co2Data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="year" stroke="#9CA3AF" tick={{ fontSize: 12 }} />
              <YAxis stroke="#9CA3AF" tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', color: '#fff' }} />
              <Bar dataKey="co2" fill="#34D399" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Country Emissions */}
      <div className="bg-gray-800 rounded-xl p-5">
        <h3 className="text-white font-semibold mb-4">🏭 Emissions by Country (Mt CO₂)</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={emissionsByCountry} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis type="number" stroke="#9CA3AF" tick={{ fontSize: 12 }} />
            <YAxis dataKey="country" type="category" stroke="#9CA3AF" tick={{ fontSize: 12 }} width={70} />
            <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', color: '#fff' }} />
            <Bar dataKey="emissions" fill="#60A5FA" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}