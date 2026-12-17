import { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import DestinasiPage from './pages/DestinasiPage';
import PengelolaPage from './pages/PengelolaPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { clearAuth, getUser, isAuthenticated } from './services/auth';

const navLinkStyle = ({ isActive }) => ({
  color: isActive ? '#38bdf8' : '#e2e8f0',
  textDecoration: 'none',
  fontWeight: isActive ? 700 : 500,
  fontSize: '14px',
});

function ProtectedRoute({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  const [, setAuthTick] = useState(0);
  const user = getUser();
  const loggedIn = isAuthenticated();

  const refreshAuth = () => setAuthTick((t) => t + 1);

  const handleLogout = () => {
    clearAuth();
    refreshAuth();
  };

  return (
    <BrowserRouter>
      <nav
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          padding: '14px 24px',
          background: '#0f172a',
          color: '#fff',
          display: 'flex',
          gap: '20px',
          alignItems: 'center',
          boxShadow: '0 2px 10px rgba(0,0,0,0.12)',
        }}
      >
        <strong style={{ marginRight: 'auto', fontSize: '16px', letterSpacing: '0.3px' }}>
          Pariwisata PAW2
        </strong>
        <NavLink to="/" style={navLinkStyle} end>Home</NavLink>
        <NavLink to="/destinasi" style={navLinkStyle}>Destinasi</NavLink>
        <NavLink to="/pengelola" style={navLinkStyle}>Pengelola</NavLink>
        {loggedIn ? (
          <>
            <span style={{ fontSize: '13px', color: '#94a3b8' }}>
              {user?.nama} ({user?.role})
            </span>
            <button
              onClick={handleLogout}
              style={{
                padding: '6px 12px',
                background: '#ef4444',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" style={navLinkStyle}>Login</NavLink>
            <NavLink to="/register" style={navLinkStyle}>Register</NavLink>
          </>
        )}
      </nav>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage onAuthChange={refreshAuth} />} />
        <Route path="/register" element={<RegisterPage onAuthChange={refreshAuth} />} />
        <Route
          path="/destinasi"
          element={
            <ProtectedRoute>
              <DestinasiPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pengelola"
          element={
            <ProtectedRoute>
              <PengelolaPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
