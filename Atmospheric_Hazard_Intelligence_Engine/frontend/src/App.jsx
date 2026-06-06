import { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/core/Sidebar';
import Header from './components/core/Header';
import LoadingScreen from './components/core/LoadingScreen';
import SecurityWrapper from './components/core/SecurityWrapper';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Analysis from './pages/Analysis';
import Report from './pages/Report';
import Security from './pages/Security';

/** Routes with layout-aware padding (Analysis manages its own) */
function MainContent() {
  const { pathname } = useLocation();
  const isAnalysis = pathname === '/analysis';
  return isAnalysis ? (
    <Routes>
      <Route path="/analysis" element={<Analysis />} />
    </Routes>
  ) : (
    <main style={{ flex: 1, padding: '32px', overflowX: 'hidden' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/report" element={<Report />} />
          <Route path="/security" element={<Security />} />
        </Routes>
      </div>
    </main>
  );
}

export const AuthContext = createContext(null);
export const ThemeContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

export function useTheme() {
  return useContext(ThemeContext);
}

export default function App() {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('ahie_theme') || 'dark');

  // Apply theme attribute to root element whenever theme changes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ahie_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'));

  // On mount: restore session from sessionStorage
  useEffect(() => {
    const saved = sessionStorage.getItem('ahie_user');
    if (saved) {
      try { setUser(JSON.parse(saved)); } catch (_) {}
    }
    // Small delay so the LoadingScreen always runs once
    setTimeout(() => setIsInitializing(false), 1200);
  }, []);

  const handleLogin = (userInfo) => {
    const userData = {
      email: userInfo.email,
      name: 'Binz Admin',
      role: 'Super Admin',
      loginTime: new Date().toISOString(),
    };
    sessionStorage.setItem('ahie_user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('ahie_user');
    setUser(null);
  };

  if (isInitializing) {
    return <LoadingScreen onComplete={() => setIsInitializing(false)} />;
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const sidebarWidth = isSidebarCollapsed ? '64px' : '240px';

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <AuthContext.Provider value={{ user, onLogout: handleLogout }}>
        <BrowserRouter>
          <SecurityWrapper user={user} onLogout={handleLogout}>
            <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
              {/* Fixed Sidebar */}
              <Sidebar onCollapse={(c) => setIsSidebarCollapsed(c)} />

              {/* Main Content */}
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  minHeight: '100vh',
                  paddingLeft: sidebarWidth,
                  paddingTop: '56px',
                  transition: 'padding-left 0.3s ease',
                }}
              >
                {/* Fixed Header */}
                <div
                  style={{
                    position: 'fixed',
                    top: 0,
                    right: 0,
                    left: sidebarWidth,
                    height: '56px',
                    zIndex: 40,
                    transition: 'left 0.3s ease',
                  }}
                >
                  <Header />
                </div>

                <MainContent />
              </div>
            </div>
          </SecurityWrapper>
        </BrowserRouter>
      </AuthContext.Provider>
    </ThemeContext.Provider>
  );
}