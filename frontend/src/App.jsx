import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Outlet, useLocation, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { RouteSeo } from './components/common/RouteSeo';

import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { EcosystemPage } from './pages/EcosystemPage';
import { DomainWorldPage } from './pages/DomainWorldPage';
import { JoinUsPage } from './pages/JoinUsPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { InnovationHubPage } from './pages/InnovationHubPage';
import { CommunityPage } from './pages/CommunityPage';
import { ContactPage } from './pages/ContactPage';
import { LearningPage } from './pages/LearningPage';
import { EventsPage } from './pages/EventsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminPage } from './pages/AdminPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function PublicLayout() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
        <RouteSeo />
        <ScrollToTop />
        <Routes>
          {/* Public Pages with Shaivika Top Navbar & Deep Blue Wave Footer */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/ecosystem" element={<EcosystemPage />} />
            <Route path="/ecosystem/:domainId" element={<DomainWorldPage />} />
            <Route path="/learning" element={<LearningPage />} />
            <Route path="/innovation" element={<InnovationHubPage />} />
            <Route path="/minds-together" element={<CommunityPage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/join-us" element={<JoinUsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/dig-in" element={<AuthPage defaultTab="signin" />} />
            <Route path="/sign-up" element={<AuthPage defaultTab="signup" />} />
          </Route>

          {/* Admin Console (/admin) */}
          <Route path="/admin" element={<AdminPage />} />

          {/* Protected User Dashboard Shell matching 07_dashboard.png */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/innovation"
            element={
              <ProtectedRoute>
                <InnovationHubPage insideDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/community"
            element={
              <ProtectedRoute>
                <CommunityPage insideDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/learning"
            element={
              <ProtectedRoute>
                <LearningPage insideDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/events"
            element={
              <ProtectedRoute>
                <EventsPage insideDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </ThemeProvider>
  );
}
