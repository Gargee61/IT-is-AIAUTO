import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import AdminDashboard from './pages/dashboards/AdminDashboard';
import BuilderDashboard from './pages/dashboards/BuilderDashboard';
import CivilEngineerDashboard from './pages/dashboards/CivilEngineerDashboard';
import ProjectSiteDashboard from './pages/dashboards/ProjectSiteDashboard';
import ClientDashboard from './pages/dashboards/ClientDashboard';
import Login from './pages/Login';
import Chatbot from './components/Chatbot';
import GlobalReports from './pages/GlobalReports';
import BillingAndPlans from './pages/BillingAndPlans';
import Settings from './pages/Settings';
import LeadsAnalytics from './pages/LeadsAnalytics';
import SiteVisits from './pages/SiteVisits';
import ManageAttendance from './pages/dashboards/ManageAttendance';
import ManageSchedule from './pages/dashboards/ManageSchedule';
import { authService } from './services/api';
import socketService from './services/socket';
import axios from 'axios';
import { API_BASE_URL } from './config/api';
import { Gear, Warning, Clock } from '@phosphor-icons/react';
import './App.css';

function DashboardApp() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [isLoaded, setIsLoaded] = useState(false);
  const [user, setUser] = useState(authService.getCurrentUser());
  const [theme, setTheme] = useState(localStorage.getItem('aiauto_theme') || 'glass');
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [settings, setSettings] = useState(null);
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const fetchMaintenanceStatus = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/settings`);
        setSettings(res.data);
        setMaintenanceMode(res.data.maintenanceMode);
      } catch (err) {
        console.warn("Failed to fetch maintenance status");
      }
    };
    fetchMaintenanceStatus();

    const socket = socketService.getSocket();
    if (socket) {
      socket.on('settingsUpdated', (data) => {
        setSettings(data);
        setMaintenanceMode(data.maintenanceMode);
      });
    }

    return () => {
      if (socket) socket.off('settingsUpdated');
    };
  }, []);

  // Countdown Logic
  useEffect(() => {
    if (maintenanceMode && settings?.maintenanceWindow?.endTime) {
      const timer = setInterval(() => {
        const end = new Date(settings.maintenanceWindow.endTime);
        const now = new Date();
        const diff = end - now;

        if (diff <= 0) {
          setTimeLeft("Window Expired");
          clearInterval(timer);
        } else {
          const hours = Math.floor(diff / (1000 * 60 * 60));
          const mins = Math.floor((diff / (1000 * 60)) % 60);
          const secs = Math.floor((diff / 1000) % 60);
          setTimeLeft(`${hours}h ${mins}m ${secs}s`);
        }
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [maintenanceMode, settings]);

  useEffect(() => {
    // Simple entrance delay for glassmorphic effect
    setTimeout(() => setIsLoaded(true), 100);
  }, []);

  useEffect(() => {
    if (user) {
      socketService.connect();
    } else {
      socketService.disconnect();
    }
  }, [user]);

  useEffect(() => {
    document.body.className = `${theme}-mode`;
    localStorage.setItem('aiauto_theme', theme);
  }, [theme]);

  const handleLogout = () => {
    console.log("[AUTH] Logging out user...");
    authService.logout();
    setUser(null);
    // Force a reload to clear any residual state/cache
    window.location.href = '/';
  };

  const renderPage = () => {
    if (currentPage === 'settings') return <Settings theme={theme} setTheme={setTheme} />;
    if (currentPage === 'reports') return <GlobalReports setCurrentPage={setCurrentPage} />;
    if (currentPage === 'billing') return <BillingAndPlans setCurrentPage={setCurrentPage} />;
    if (currentPage === 'leads') return <LeadsAnalytics />;
    if (currentPage === 'visits') return <SiteVisits />;
    if (currentPage === 'projects') return <Projects />;
    if (currentPage === 'manage-attendance') return <ManageAttendance setCurrentPage={setCurrentPage} />;
    if (currentPage === 'manage-schedule') return <ManageSchedule setCurrentPage={setCurrentPage} />;

    // Default to role-based dashboard if current page is 'dashboard' or unknown
    switch (user?.role?.toLowerCase()) {
      case 'admin': return <AdminDashboard setCurrentPage={setCurrentPage} />;
      case 'builder': return <BuilderDashboard />;
      case 'civil_engineer': return <CivilEngineerDashboard />;
      case 'project_site': return <ProjectSiteDashboard setCurrentPage={setCurrentPage} />;
      case 'client': return <ClientDashboard />;
      default: return <Dashboard setCurrentPage={setCurrentPage} />;
    }
  };


  if (!user) {
    return <Login onLogin={setUser} />;
  }

  // ENFORCE MAINTENANCE MODE (Admins are immune)
  if (maintenanceMode && user.role?.toLowerCase() !== 'admin') {
    return (
      <div style={{
        height: '100vh', width: '100vw', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: 'white', position: 'fixed', zIndex: 99999
      }}>
        <div style={{ textAlign: 'center', maxWidth: '400px', padding: '2rem' }}>
          <div style={{ position: 'relative', marginBottom: '2rem' }}>
            <Gear size={80} color="#64748b" weight="duotone" style={{ animation: 'spin 4s linear infinite' }} />
            <Warning size={32} color="#ef4444" weight="fill" style={{ position: 'absolute', bottom: 0, right: 'calc(50% - 40px)' }} />
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '1rem' }}>Under Maintenance</h1>
          <p style={{ color: '#94a3b8', lineHeight: '1.6', marginBottom: '2rem' }}>
            {settings?.maintenanceNotice || "The AI-AUTO platform is currently undergoing scheduled updates to improve your experience."}
          </p>

          {timeLeft && (
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              padding: '12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)',
              borderRadius: '12px', marginBottom: '2rem', color: '#fca5a5'
            }}>
              <Clock size={20} weight="bold" />
              <span style={{ fontWeight: 800, fontSize: '1.1rem', letterSpacing: '1px' }}>
                REMAINING: {timeLeft}
              </span>
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <button
              onClick={() => window.location.reload()}
              style={{
                padding: '12px', background: '#0047AB', color: 'white', border: 'none', borderRadius: '10px',
                fontWeight: 700, cursor: 'pointer'
              }}
            >
              Refresh Status
            </button>
            <button
              onClick={handleLogout}
              style={{ background: 'transparent', color: '#64748b', border: 'none', fontWeight: 600, cursor: 'pointer' }}
            >
              Log Out
            </button>
          </div>
        </div>
        <style>{`
          @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  return (
    <div className={`app-container ${isLoaded ? 'loaded' : ''}`} style={{ display: 'flex', minHeight: '100vh', opacity: isLoaded ? 1 : 0, transition: 'opacity 0.8s ease' }}>
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} onLogout={handleLogout} />

      <main style={{ flex: 1, marginLeft: '260px', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Header user={user} onLogout={handleLogout} />
        <div className="content-area" style={{ flex: 1 }}>
          {renderPage()}
        </div>
      </main>

      {/* Decorative Background Shapes */}
      <div className="bg-decoration" style={{
        position: 'fixed', zIndex: -1, top: '20%', left: '80%',
        width: '100px', height: '100px',
        background: 'linear-gradient(135deg, var(--pivot-blue-light), transparent)',
        clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)',
        filter: 'blur(20px)', opacity: 0.2
      }}></div>
      <Chatbot user={user} />
    </div>
  );
}

export default DashboardApp;
