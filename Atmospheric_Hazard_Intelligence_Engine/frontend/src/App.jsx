import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import LoadingScreen from './components/LoadingScreen';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AirQuality from './pages/AirQuality';
import Pollutants from './pages/Pollutants';
import Weather from './pages/Weather';
import Disasters from './pages/Disasters';
import Alerts from './pages/Alerts';
import Emissions from './pages/Emissions';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  if (isInitializing) {
    return <LoadingScreen onComplete={() => setIsInitializing(false)} />;
  }

  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />;
  }

  const sidebarWidth = isSidebarCollapsed ? '64px' : '240px';

  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)]">
        {/* Fixed Sidebar */}
        <Sidebar onCollapse={(collapsed) => setIsSidebarCollapsed(collapsed)} />
        
        {/* Main Content Wrapper */}
        <div 
          className="flex-1 flex flex-col min-h-screen transition-all duration-300 pt-14"
          style={{ paddingLeft: sidebarWidth }}
        >
          {/* Header - Fixed with dynamic left offset matching sidebar width */}
          <div 
            className="fixed top-0 right-0 z-40 h-14 border-b border-[var(--border)] transition-all duration-300"
            style={{ left: sidebarWidth }}
          >
            <Header />
          </div>
          
          <main className="flex-1 p-8 overflow-x-hidden">
            <div className="max-w-[1400px] mx-auto fade-in">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/airquality" element={<AirQuality />} />
                <Route path="/pollutants" element={<Pollutants />} />
                <Route path="/weather" element={<Weather />} />
                <Route path="/disasters" element={<Disasters />} />
                <Route path="/alerts" element={<Alerts />} />
                <Route path="/emissions" element={<Emissions />} />
              </Routes>
            </div>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}