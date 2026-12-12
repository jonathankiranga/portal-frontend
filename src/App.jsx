import React, { useEffect, useRef } from 'react';
import { Routes, Route, Navigate, NavLink, useLocation } from 'react-router-dom';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import SchoolsPage from './pages/SchoolsPage.jsx';
import SchoolDetailPage from './pages/SchoolDetailPage.jsx';
import SetupSchoolPage from './pages/SetupSchoolPage.jsx';
import RevenuePage from './pages/RevenuePage.jsx';
import PremiumPage from './pages/PremiumPage.jsx';
import SalesRepsPage from './pages/SalesRepsPage.jsx';
import CommissionPage from './pages/CommissionPage.jsx';
import EmailTemplatesPage from './pages/EmailTemplatesPage.jsx';
import DestructiveActionsPage from './pages/DestructiveActionsPage.jsx';
import ParentsContactsPage from './pages/ParentsContactsPage.jsx';

function isAuthed() {
  return Boolean(sessionStorage.getItem('admin_token'));
}

function RequireAuth({ children }) {
  if (!isAuthed()) return <Navigate to="/login" replace />;
  return children;
}

function Layout() {
  const location = useLocation();
  const hideNav = location.pathname === '/login';
  const navRef = useRef(null);

  useEffect(() => {
    function closeMenusOnOutsideClick(event) {
      if (navRef.current && !navRef.current.contains(event.target)) {
        navRef.current.querySelectorAll('details[open]').forEach(menu => menu.removeAttribute('open'));
      }
    }
    document.addEventListener('pointerdown', closeMenusOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeMenusOnOutsideClick);
  }, []);

  useEffect(() => {
    if (navRef.current) {
      navRef.current.querySelectorAll('details[open]').forEach(menu => menu.removeAttribute('open'));
    }
  }, [location.pathname]);

  function logout() {
    sessionStorage.removeItem('admin_token');
    sessionStorage.removeItem('admin_email');
    window.location.hash = '#/login';
  }

  if (hideNav) return <Routes><Route path="/login" element={<LoginPage />} /></Routes>;

  return (
    <div className="min-h-screen">
      <header className="bg-white sticky top-0 z-50" style={{ boxShadow: '0 1px 0 rgba(0,0,0,0.08)' }}>
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#7B4F9B' }}>
              <span className="font-bold text-white text-sm">E</span>
            </div>
            <span className="font-bold">Admin Portal</span>
          </div>
          <nav ref={navRef} className="flex flex-wrap items-center justify-end gap-2 text-sm" aria-label="Admin navigation">
            <details className="relative">
              <summary className="cursor-pointer list-none px-3 py-2 rounded-lg hover:bg-gray-100 font-medium">Overview ▾</summary>
              <div className="absolute right-0 mt-1 min-w-48 rounded-lg bg-white p-2 shadow-lg border z-50">
                <NavLink to="/" end className="block px-3 py-2 rounded hover:bg-purple-50">Dashboard</NavLink>
              </div>
            </details>
            <details className="relative">
              <summary className="cursor-pointer list-none px-3 py-2 rounded-lg hover:bg-gray-100 font-medium">School Management ▾</summary>
              <div className="absolute right-0 mt-1 min-w-48 rounded-lg bg-white p-2 shadow-lg border z-50">
                <NavLink to="/schools" className="block px-3 py-2 rounded hover:bg-purple-50">Schools</NavLink>
                <NavLink to="/parents" className="block px-3 py-2 rounded hover:bg-purple-50">Parents &amp; Contacts</NavLink>
              </div>
            </details>
            <details className="relative">
              <summary className="cursor-pointer list-none px-3 py-2 rounded-lg hover:bg-gray-100 font-medium">Finance ▾</summary>
              <div className="absolute right-0 mt-1 min-w-48 rounded-lg bg-white p-2 shadow-lg border z-50">
                <NavLink to="/revenue" className="block px-3 py-2 rounded hover:bg-purple-50">Revenue</NavLink>
                <NavLink to="/premium" className="block px-3 py-2 rounded hover:bg-purple-50">Premium</NavLink>
                <NavLink to="/commission" className="block px-3 py-2 rounded hover:bg-purple-50">Commissions</NavLink>
              </div>
            </details>
            <details className="relative">
              <summary className="cursor-pointer list-none px-3 py-2 rounded-lg hover:bg-gray-100 font-medium">Sales &amp; CRM ▾</summary>
              <div className="absolute right-0 mt-1 min-w-48 rounded-lg bg-white p-2 shadow-lg border z-50">
                <NavLink to="/sales-reps" className="block px-3 py-2 rounded hover:bg-purple-50">Sales Reps</NavLink>
              </div>
            </details>
            <details className="relative">
              <summary className="cursor-pointer list-none px-3 py-2 rounded-lg hover:bg-gray-100 font-medium">System ▾</summary>
              <div className="absolute right-0 mt-1 min-w-48 rounded-lg bg-white p-2 shadow-lg border z-50">
                <NavLink to="/email-templates" className="block px-3 py-2 rounded hover:bg-purple-50">Email Templates</NavLink>
                <div className="px-3 pt-3 pb-1 text-xs font-semibold uppercase tracking-wide" style={{ color: "#991B1B" }}>Restricted administration</div>
                <NavLink to="/destructive-actions" className="block px-3 py-2 rounded hover:bg-red-50" style={{ color: "#991B1B" }}>Destructive Actions</NavLink>
              </div>
            </details>
            <button onClick={logout} className="px-3 py-2 rounded-lg" style={{ color: '#C62828' }}>Logout</button>
          </nav>
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<RequireAuth><DashboardPage /></RequireAuth>} />
          <Route path="/schools" element={<RequireAuth><SchoolsPage /></RequireAuth>} />
          <Route path="/parents" element={<RequireAuth><ParentsContactsPage /></RequireAuth>} />
          <Route path="/schools/setup" element={<RequireAuth><SetupSchoolPage /></RequireAuth>} />
          <Route path="/schools/:schoolId" element={<RequireAuth><SchoolDetailPage /></RequireAuth>} />
          <Route path="/revenue" element={<RequireAuth><RevenuePage /></RequireAuth>} />
          <Route path="/premium" element={<RequireAuth><PremiumPage /></RequireAuth>} />
          <Route path="/sales-reps" element={<RequireAuth><SalesRepsPage /></RequireAuth>} />
          <Route path="/commission" element={<RequireAuth><CommissionPage /></RequireAuth>} />
          <Route path="/email-templates" element={<RequireAuth><EmailTemplatesPage /></RequireAuth>} />
          <Route path="/destructive-actions" element={<RequireAuth><DestructiveActionsPage /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return <Layout />;
}
