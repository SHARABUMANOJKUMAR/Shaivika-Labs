import React, { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { ArrowRight, Menu, X, LayoutDashboard } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { ThemeToggle } from './ThemeToggle';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getDisplayName } from '../../lib/displayName';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Ecosystem', to: '/ecosystem' },
  { label: 'Minds Together', to: '/minds-together' },
  { label: 'Events', to: '/events' },
];

export function Navbar() {
  const { user, profile } = useAuth();
  const { isDark } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        padding: '12px 0',
        transition: 'background 0.25s ease, box-shadow 0.25s ease, backdrop-filter 0.25s ease',
        background: scrolled ? 'var(--surface-nav-scrolled)' : 'transparent',
        backdropFilter: scrolled ? 'blur(18px)' : 'none',
        boxShadow: scrolled ? 'var(--shadow-soft)' : 'none',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
        }}
      >
        <Link to="/" aria-label="Shaivika Labs Home">
          <BrandLogo variant={isDark ? 'dark' : 'light'} />
        </Link>

        {/* Center frosted pill menu matching Reference */}
        <nav className="desktop-nav-pill" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-pill-link${isActive ? ' active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right CTA Buttons + Theme Toggle */}
        <div className="desktop-nav-actions">
          <ThemeToggle compact />

          <Link to="/join-us" className="btn-outline-pill" style={{ padding: '9px 17px', fontSize: '0.88rem' }}>
            Join Us <ArrowRight size={15} />
          </Link>

          {user ? (
            <Link to="/dashboard" className="btn-primary-pill" style={{ padding: '9px 17px', fontSize: '0.88rem' }}>
              <LayoutDashboard size={15} />
              {getDisplayName(profile, user).split(' ')[0]}
            </Link>
          ) : (
            <Link to="/dig-in" className="btn-primary-pill" style={{ padding: '9px 17px', fontSize: '0.88rem' }}>
              Dig In <ArrowRight size={15} />
            </Link>
          )}
        </div>

        {/* Mobile actions */}
        <div className="mobile-header-actions">
          <ThemeToggle compact />
          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label="Toggle Menu"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="mobile-nav-drawer glass-card-strong">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `mobile-nav-link${isActive ? ' active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink to="/contact" className={({ isActive }) => `mobile-nav-link${isActive ? ' active' : ''}`}>
              Contact
            </NavLink>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
            <Link to="/join-us" className="btn-outline-pill" style={{ flex: 1 }}>
              Join Us <ArrowRight size={15} />
            </Link>
            {user ? (
              <Link to="/dashboard" className="btn-primary-pill" style={{ flex: 1 }}>
                Dashboard <ArrowRight size={15} />
              </Link>
            ) : (
              <Link to="/dig-in" className="btn-primary-pill" style={{ flex: 1 }}>
                Dig In <ArrowRight size={15} />
              </Link>
            )}
          </div>
        </div>
      )}

      <style>{`
        .desktop-nav-pill {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          padding: 6px 10px;
          border-radius: 9999px;
          background: var(--surface-nav-pill);
          backdrop-filter: blur(18px);
          border: 1px solid var(--glass-border-strong);
          box-shadow: var(--shadow-pill);
        }
        .nav-pill-link {
          padding: 7px 11px;
          border-radius: 9999px;
          font-size: 0.87rem;
          font-weight: 500;
          color: var(--text-secondary);
          transition: background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
        }
        .nav-pill-link:hover {
          color: var(--blue-primary);
          background: rgba(56, 189, 248, 0.12);
        }
        .nav-pill-link.active {
          color: var(--blue-primary);
          background: rgba(56, 189, 248, 0.16);
          font-weight: 600;
          box-shadow: inset 0 0 0 1px rgba(56, 189, 248, 0.24);
        }
        .desktop-nav-actions {
          display: inline-flex;
          align-items: center;
          gap: 10px;
        }
        .mobile-header-actions {
          display: none;
          align-items: center;
          gap: 8px;
        }
        .mobile-menu-toggle {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 12px;
          background: var(--surface-pill-btn);
          border: 1px solid var(--glass-border-blue);
          color: var(--navy-text);
          cursor: pointer;
        }
        .mobile-nav-drawer {
          margin: 10px 14px 0;
          padding: 16px;
          max-height: calc(100dvh - 84px);
          overflow-y: auto;
        }
        .mobile-nav-link {
          display: flex;
          align-items: center;
          min-height: 44px;
          padding: 10px 14px;
          border-radius: 12px;
          font-size: 0.96rem;
          font-weight: 500;
          color: var(--navy-text);
        }
        .mobile-nav-link.active {
          background: rgba(61, 155, 255, 0.16);
          color: var(--blue-primary);
          font-weight: 600;
        }
        @media (max-width: 1120px) {
          .desktop-nav-pill,
          .desktop-nav-actions {
            display: none;
          }
          .mobile-header-actions {
            display: inline-flex;
          }
        }
      `}</style>
    </header>
  );
}
