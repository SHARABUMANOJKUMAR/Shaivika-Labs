import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Lightbulb,
  Users,
  CalendarDays,
  UserCircle,
  Settings,
  LogOut,
  Bell,
  Menu,
  X,
  Home,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { ThemeToggle } from '../common/ThemeToggle';
import { useAuth } from '../../context/AuthContext';
import { getDisplayName, getInitials } from '../../lib/displayName';

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Innovation Hub', to: '/dashboard/innovation', icon: Lightbulb },
  { label: 'Community', to: '/dashboard/community', icon: Users },
  { label: 'Events', to: '/dashboard/events', icon: CalendarDays },
  { label: 'Profile', to: '/dashboard/profile', icon: UserCircle },
  { label: 'Settings', to: '/dashboard/settings', icon: Settings },
];

export function DashboardLayout({ title, subtitle, unreadCount = 0, children }) {
  const { profile, user, signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleLogout() {
    await signOut();
    navigate('/dig-in');
  }

  const displayName = getDisplayName(profile, user);
  const initials = getInitials(displayName);

  return (
    <div className="dash-shell">
      {sidebarOpen && (
        <div
          className="dash-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Deep Navy Left Sidebar matching 07_dashboard.png */}
      <aside className={`dash-sidebar${sidebarOpen ? ' open' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
          <Link to="/">
            <BrandLogo variant="dark" compact />
          </Link>
          <button
            type="button"
            className="dash-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `dash-nav-item${isActive ? ' active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div style={{ borderTop: '1px solid rgba(191, 219, 254, 0.14)', paddingTop: 14, display: 'grid', gap: 6 }}>
          <Link to="/" className="dash-nav-item">
            <Home size={18} />
            <span>Public Site</span>
          </Link>
          <button type="button" onClick={handleLogout} className="dash-nav-item dash-logout-btn">
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="dash-main">
        <header className="dash-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="dash-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 style={{ fontSize: 'clamp(1.28rem, 2.5vw, 1.65rem)', fontWeight: 800, lineHeight: 1.15 }}>{title}</h1>
              {subtitle && (
                <p style={{ color: 'var(--text-secondary)', fontSize: 'clamp(0.8rem, 1.4vw, 0.9rem)', marginTop: 2 }}>{subtitle}</p>
              )}
            </div>
          </div>

          <div className="dash-topbar-actions" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ThemeToggle compact />

            <Link
              to="/dashboard"
              aria-label="Notifications"
              style={{
                position: 'relative',
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: 'var(--surface-pill-btn)',
                border: '1px solid var(--glass-border-blue)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--navy-text)',
                boxShadow: 'var(--shadow-pill)',
              }}
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: 6,
                    right: 7,
                    width: 9,
                    height: 9,
                    borderRadius: '50%',
                    background: '#ef4444',
                    border: '2px solid var(--surface-avatar-ring)',
                  }}
                />
              )}
            </Link>

            <Link
              to="/dashboard/profile"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                padding: '4px 12px 4px 4px',
                borderRadius: 999,
                background: 'var(--surface-pill-btn)',
                border: '1px solid var(--glass-border-blue)',
                boxShadow: 'var(--shadow-pill)',
              }}
            >
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={displayName}
                  style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    background: 'var(--btn-primary-gradient)',
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: '0.82rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {initials || 'SL'}
                </span>
              )}
              <span className="dash-user-name" style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--navy-text)' }}>
                {displayName}
              </span>
            </Link>
          </div>
        </header>

        <main className="dash-content">{children}</main>
      </div>

      <style>{`
        .dash-shell {
          display: flex;
          min-height: 100vh;
          background: var(--bg-dash-main);
        }
        .dash-sidebar {
          width: 256px;
          flex-shrink: 0;
          background: var(--bg-sidebar);
          color: #FFFFFF;
          padding: 24px 16px;
          display: flex;
          flex-direction: column;
          box-shadow: 8px 0 32px rgba(4, 21, 56, 0.28);
          border-right: 1px solid rgba(84, 168, 255, 0.14);
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          height: 100dvh;
          overflow-y: auto;
          z-index: 60;
        }
        .dash-sidebar-backdrop {
          display: none;
        }
        .dash-nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 11px 14px;
          border-radius: 12px;
          color: rgba(226, 240, 255, 0.82);
          font-size: 0.92rem;
          font-weight: 500;
          transition: background 0.2s ease, color 0.2s ease, transform 0.2s ease;
          border: none;
          background: transparent;
          width: 100%;
          text-align: left;
          cursor: pointer;
        }
        .dash-nav-item:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #FFFFFF;
        }
        .dash-nav-item.active {
          background: linear-gradient(90deg, #1b88ff 0%, #0f5be6 100%);
          color: #FFFFFF;
          font-weight: 600;
          box-shadow: 0 8px 20px rgba(17, 108, 246, 0.42);
        }
        .dash-logout-btn:hover {
          background: rgba(239, 68, 68, 0.16);
          color: #fecaca;
        }
        .dash-main {
          flex: 1;
          min-width: 0;
          margin-left: 256px;
          padding: 28px 36px 48px;
        }
        .dash-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }
        .dash-menu-btn,
        .dash-close-btn {
          display: none;
          align-items: center;
          justify-content: center;
          width: 38px;
          height: 38px;
          border-radius: 10px;
          border: 1px solid var(--glass-border-blue);
          background: var(--surface-pill-btn);
          color: var(--navy-text);
          cursor: pointer;
        }
        .dash-close-btn {
          background: rgba(255, 255, 255, 0.12);
          color: #fff;
          border-color: rgba(255, 255, 255, 0.2);
        }
        @media (max-width: 960px) {
          .dash-sidebar-backdrop {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(2, 8, 24, 0.52);
            backdrop-filter: blur(4px);
            z-index: 55;
          }
          .dash-sidebar {
            position: fixed;
            left: -276px;
            top: 0;
            bottom: 0;
            transition: left 0.25s ease;
          }
          .dash-sidebar.open {
            left: 0;
          }
          .dash-menu-btn,
          .dash-close-btn {
            display: inline-flex;
          }
          .dash-main {
            margin-left: 0;
            padding: 18px 16px 36px;
          }
        }
        @media (max-width: 540px) {
          .dash-main {
            padding: 14px 14px 32px;
          }
          .dash-topbar {
            gap: 12px;
            margin-bottom: 18px;
          }
          .dash-topbar-actions {
            width: 100%;
            justify-content: flex-end;
            gap: 8px !important;
          }
          .dash-user-name {
            max-width: 120px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }
      `}</style>
    </div>
  );
}
