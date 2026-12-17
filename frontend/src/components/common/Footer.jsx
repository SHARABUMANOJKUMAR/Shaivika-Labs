import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

const FOOTER_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Ecosystem', to: '/ecosystem' },
  { label: 'Minds Together', to: '/minds-together' },
  { label: 'Events', to: '/events' },
  { label: 'Contact', to: '/contact' },
];

export function Footer() {
  return (
    <footer
      style={{
        position: 'relative',
        background: 'var(--bg-footer)',
        color: '#FFFFFF',
        overflow: 'hidden',
        padding: '50px 0 32px',
        borderTop: '1px solid rgba(96, 178, 255, 0.2)',
      }}
    >
      {/* Flowing Blue Wave SVG Graphics Matching Reference Footer */}
      <svg
        viewBox="0 0 1440 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          opacity: 0.72,
        }}
      >
        <defs>
          <linearGradient id="footerWave1" x1="500" y1="0" x2="1440" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1D8CFF" stopOpacity="0" />
            <stop offset="48%" stopColor="#26A2FF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#52D1FF" stopOpacity="0.82" />
          </linearGradient>
          <linearGradient id="footerWave2" x1="650" y1="30" x2="1440" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0D57DF" stopOpacity="0" />
            <stop offset="55%" stopColor="#1C7DFF" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#3BC5FF" stopOpacity="0.6" />
          </linearGradient>
        </defs>
        <path
          d="M520 205C760 170 880 90 1080 110C1240 125 1320 45 1440 12V240H520V205Z"
          fill="url(#footerWave2)"
        />
        <path
          d="M640 225C840 185 960 125 1160 135C1300 143 1380 75 1440 42"
          stroke="url(#footerWave1)"
          strokeWidth="2.5"
        />
        <path
          d="M720 232C910 200 1040 150 1210 160C1330 168 1400 105 1440 82"
          stroke="url(#footerWave1)"
          strokeWidth="1.5"
          opacity="0.7"
        />
      </svg>

      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div
          className="footer-inner"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 24,
          }}
        >
          {/* Brand + Tagline */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
            <Link to="/" aria-label="Shaivika Labs">
              <BrandLogo variant="dark" compact />
            </Link>
            <span
              style={{
                height: 30,
                width: 1,
                background: 'rgba(191, 219, 254, 0.35)',
                display: 'inline-block',
              }}
              className="footer-divider"
            />
            <span
              style={{
                fontSize: '0.74rem',
                letterSpacing: '0.09em',
                fontWeight: 600,
                color: 'rgba(226, 240, 255, 0.88)',
                textTransform: 'uppercase',
              }}
            >
              Where Enthusiasm Meets Technology
            </span>
          </div>

          {/* Center Links */}
          <nav className="footer-nav" aria-label="Footer Navigation" style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                style={{
                  fontSize: '0.86rem',
                  color: 'rgba(226, 240, 255, 0.9)',
                  fontWeight: 500,
                  transition: 'color 0.2s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#60C5FF')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(226, 240, 255, 0.9)')}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Socials + Motto matching Reference */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {/* Discord */}
              <a
                href="https://discord.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Discord"
                className="footer-social-icon"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                </svg>
              </a>
              {/* LinkedIn */}
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="footer-social-icon"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              {/* YouTube */}
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="footer-social-icon"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
              {/* X */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="footer-social-icon"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              {/* GitHub */}
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="footer-social-icon"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                </svg>
              </a>
            </div>

            <span
              style={{
                fontSize: '0.74rem',
                letterSpacing: '0.09em',
                fontWeight: 600,
                color: 'rgba(219, 234, 254, 0.86)',
              }}
            >
              INNOVATE. EXPLORE. EVOLVE.
            </span>
          </div>
        </div>

        {/* Bottom Attribution Strip */}
        <div
          className="footer-bottom"
          style={{
            marginTop: 28,
            paddingTop: 18,
            borderTop: '1px solid rgba(191, 219, 254, 0.16)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: '0.82rem',
            color: 'rgba(219, 234, 254, 0.78)',
          }}
        >
          <span>&copy; {new Date().getFullYear()} @shaivikalabs &bull; All rights reserved.</span>
          <span>Building a Smarter, Innovative and Collaborative Future</span>
        </div>
      </div>

      <style>{`
        .footer-social-icon {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(191, 219, 254, 0.24);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #FFFFFF;
          transition: background 0.2s ease, transform 0.2s ease, color 0.2s ease;
        }
        .footer-social-icon:hover {
          background: #1C88FF;
          transform: translateY(-2px);
        }
        @media (max-width: 768px) {
          .footer-divider {
            display: none !important;
          }
          .footer-inner {
            flex-direction: column;
            align-items: flex-start !important;
            gap: 18px !important;
          }
          .footer-nav {
            gap: 12px 18px !important;
          }
          .footer-social-icon {
            width: 38px;
            height: 38px;
          }
          .footer-bottom {
            flex-direction: column;
            align-items: flex-start !important;
            gap: 6px !important;
            font-size: 0.78rem !important;
          }
        }
      `}</style>
    </footer>
  );
}
