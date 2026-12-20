import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  Lightbulb,
  Users,
  Infinity as InfinityIcon,
} from 'lucide-react';
import heroRobotImg from '../assets/illustrations/hero-robot.png';
import ecosystemGlobeImg from '../assets/illustrations/ecosystem-globe.png';
import aiBrainImg from '../assets/illustrations/ai-brain.png';
import { IllustrationFrame } from '../components/common/IllustrationFrame';
import { FloatingParticles } from '../components/common/FloatingParticles';
import { VisionPillarsGrid } from '../components/common/VisionPillarsGrid';
import { apiRequest } from '../lib/api';
import { DomainDetailModal } from '../components/modals/DomainDetailModal';
import { MAIN_ECOSYSTEM_DOMAINS } from '../data/ecosystemDomains';

export function HomePage() {
  const [stats, setStats] = useState({
    loading: true,
    configured: false,
    eventsCount: null,
    innovators: null,
    communityMembers: null,
  });
  const [activeDomain, setActiveDomain] = useState(null);

  useEffect(() => {
    let active = true;
    apiRequest('/api/stats')
      .then((res) => {
        if (!active) return;
        setStats({
          loading: false,
          configured: Boolean(res.configured && res.schemaReady !== false),
          eventsCount: res.eventsCount,
          innovators: res.innovators,
          communityMembers: res.communityMembers,
        });
      })
      .catch(() => {
        if (!active) return;
        setStats((prev) => ({ ...prev, loading: false }));
      });
    return () => {
      active = false;
    };
  }, []);

  const statItems = [
    {
      icon: CalendarDays,
      value: stats.loading ? '...' : stats.eventsCount !== null ? String(stats.eventsCount) : '—',
      label: 'Events',
    },
    {
      icon: Lightbulb,
      value: stats.loading ? '...' : stats.innovators !== null ? String(stats.innovators) : '—',
      label: 'Innovators',
    },
    {
      icon: Users,
      value: stats.loading ? '...' : stats.communityMembers !== null ? String(stats.communityMembers) : '—',
      label: 'Community Members',
    },
    {
      icon: InfinityIcon,
      value: '∞',
      label: 'Possibilities',
    },
  ];

  return (
    <div>
      {/* HERO SECTION (Exact Reference Composition 01_home.png) */}
      <section
        style={{
          position: 'relative',
          background: 'var(--bg-sky-hero)',
          paddingTop: 34,
          paddingBottom: 60,
          overflow: 'hidden',
        }}
      >
        <FloatingParticles />

        {/* Subtle Futuristic Skyline Silhouette behind stats bar matching 01_home.png */}
        <svg
          viewBox="0 0 1200 220"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          style={{
            position: 'absolute',
            bottom: 135,
            left: '50%',
            transform: 'translateX(-50%)',
            width: '100%',
            maxWidth: 1180,
            opacity: 0.45,
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          <defs>
            <linearGradient id="skylineGrad" x1="0" y1="0" x2="0" y2="220" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.58" />
              <stop offset="55%" stopColor="#2563EB" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M320 220V165H352V132H380V172H412V112H445V148H470V74L486 42L502 74V136H526V92H556V150H582V104H618V162H648V126H685V178H720V220H320Z"
            fill="url(#skylineGrad)"
          />
        </svg>

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="hero-grid">
            {/* Hero Left */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
            >
              <span className="eyebrow-pill" style={{ marginBottom: 18 }}>
                Innovate &bull; Explore &bull; Evolve
              </span>

              <h1
                style={{
                  fontSize: 'clamp(1.95rem, 4.4vw, 3.65rem)',
                  fontWeight: 800,
                  lineHeight: 1.09,
                  marginBottom: 16,
                }}
              >
                Where Enthusiasm <br />
                Meets <span className="text-gradient-blue">Technology</span>
              </h1>

              <p
                style={{
                  fontSize: 'clamp(0.98rem, 1.5vw, 1.12rem)',
                  color: 'var(--text-secondary)',
                  maxWidth: 460,
                }}
              >
                Building a Smarter, Innovative and Collaborative Future
              </p>
            </motion.div>

            {/* Hero Right: Exact Reference Robot with Laptop */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <IllustrationFrame
                src={heroRobotImg}
                alt="Shaivika Labs AI Robot sitting with laptop"
                maxWidth={510}
                withLottie
              />
            </div>
          </div>

          {/* FLOATING STATISTICS BAR (Connected to Real DB Counts) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="glass-card-strong stats-bar"
            style={{ marginTop: 26 }}
          >
            {statItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`stats-cell${idx < statItems.length - 1 ? ' stats-divider' : ''}`}
                >
                  <div className="icon-circle-badge" style={{ width: 46, height: 46 }}>
                    <Icon size={21} />
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', fontWeight: 800, marginTop: 6 }}>
                    {item.value}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                    {item.label}
                  </div>
                </div>
              );
            })}
          </motion.div>

          {!stats.loading && !stats.configured && (
            <p
              style={{
                textAlign: 'center',
                fontSize: '0.78rem',
                color: 'var(--text-muted)',
                marginTop: 10,
              }}
            >
              Live database counters ready — configure Firebase environment variables to display live community counts.
            </p>
          )}
        </div>

        {/* EXPLORE OUR ECOSYSTEM SECTION (Bottom part of Page 1 in 01_home.png) */}
        <div className="container" style={{ position: 'relative', zIndex: 2, marginTop: 54 }}>
          <div className="ecosystem-preview-grid">
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <h2 style={{ fontSize: 'clamp(1.7rem, 2.8vw, 2.2rem)', fontWeight: 800, marginBottom: 10 }}>
                Explore Our Ecosystem
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: 420, marginBottom: 22 }}>
                A unified platform for learning, innovation and collaboration
              </p>
              <Link to="/ecosystem" className="btn-primary-pill">
                Explore Domains <ArrowRight size={16} />
              </Link>
            </motion.div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <IllustrationFrame
                src={ecosystemGlobeImg}
                alt="Shaivika Labs Global AI Ecosystem"
                maxWidth={410}
                withLottie
              />
            </div>
          </div>
        </div>
      </section>

      {/* CONTINUATION: ABOUT PREVIEW */}
      <section className="page-section" style={{ background: 'var(--bg-section-alt-1)' }}>
        <div className="container">
          <div className="split-showcase-grid">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 style={{ fontSize: 'clamp(1.9rem, 3vw, 2.55rem)', fontWeight: 800, marginBottom: 12 }}>
                About <br />
                Shaivika Labs
              </h2>
              <p style={{ color: 'var(--text-secondary)', maxWidth: 460 }}>
                A hub for AI innovation, learning and collaboration. We empower curious minds to explore, experiment
                and grow together.
              </p>
            </motion.div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <IllustrationFrame src={aiBrainImg} alt="3D AI Brain Illustration" maxWidth={380} withLottie />
            </div>
          </div>

          <div style={{ marginTop: 34 }}>
            <VisionPillarsGrid />
          </div>
        </div>
      </section>

      {/* CONTINUATION: INTERACTIVE ECOSYSTEM DOMAINS STRIP */}
      <section className="page-section" style={{ background: 'var(--bg-section-alt-2)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto 32px' }}>
            <h2 style={{ fontSize: 'clamp(1.85rem, 3vw, 2.45rem)', fontWeight: 800, marginBottom: 8 }}>
              Bridging AI with Every Industry
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              From education to healthcare, our ecosystem connects diverse domains through AI. Click any domain to explore.
            </p>
          </div>

          <div className="glass-card domain-bar">
            {MAIN_ECOSYSTEM_DOMAINS.map((domain) => {
              const Icon = domain.icon;
              return (
                <button
                  key={domain.id}
                  type="button"
                  onClick={() => setActiveDomain(domain)}
                  className="domain-tile"
                >
                  <span className="icon-circle-badge domain-tile-badge">
                    <Icon size={24} />
                  </span>
                  <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy-text)' }}>
                    {domain.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <DomainDetailModal
        domain={activeDomain}
        onSelectDomain={(next) => setActiveDomain(next)}
        onClose={() => setActiveDomain(null)}
      />

      <style>{`
        .hero-grid {
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          align-items: center;
          gap: 32px;
        }
        .stats-bar {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          padding: 20px 12px;
        }
        .stats-cell {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 8px 14px;
        }
        .stats-divider {
          border-right: 1px solid rgba(20, 110, 245, 0.14);
        }
        .ecosystem-preview-grid,
        .split-showcase-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          gap: 32px;
        }
        .three-col-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }
        .domain-bar {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 14px;
          padding: 24px 20px;
        }
        .domain-tile {
          background: var(--surface-tile);
          border: 1px solid var(--surface-tile-border);
          border-radius: 18px;
          padding: 20px 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          transition: transform 0.22s ease, box-shadow 0.22s ease, background 0.22s ease;
        }
        .domain-tile:hover {
          transform: translateY(-5px);
          background: var(--surface-tile-hover);
          border-color: var(--blue-primary);
          box-shadow: var(--shadow-card-hover);
        }
        .join-banner {
          padding: 36px 40px;
          display: grid;
          grid-template-columns: 1.15fr 0.85fr;
          align-items: center;
          gap: 28px;
        }
        @media (max-width: 960px) {
          .hero-grid,
          .ecosystem-preview-grid,
          .split-showcase-grid,
          .join-banner {
            grid-template-columns: 1fr;
            text-align: center;
          }
          .hero-grid p,
          .ecosystem-preview-grid p,
          .split-showcase-grid p,
          .join-banner p {
            margin-left: auto;
            margin-right: auto;
          }
          .hero-grid > div:first-child > div,
          .join-banner > div:first-child > div {
            justify-content: center;
          }
          .stats-bar {
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
          }
          .stats-divider:nth-child(2) {
            border-right: none;
          }
          .three-col-grid {
            grid-template-columns: 1fr;
          }
          .domain-bar {
            grid-template-columns: repeat(2, 1fr);
          }
          .domain-bar > :last-child {
            grid-column: 1 / -1;
          }
        }
        @media (max-width: 540px) {
          .stats-bar {
            grid-template-columns: 1fr;
            padding: 16px 12px;
          }
          .stats-divider {
            border-right: none;
            border-bottom: 1px solid rgba(20, 110, 245, 0.12);
            padding-bottom: 14px;
          }
          .domain-bar {
            padding: 16px 14px;
            gap: 10px;
          }
          .domain-tile {
            padding: 16px 10px;
          }
          .join-banner {
            padding: 24px 18px;
          }
        }
      {/* FAQ SECTION FOR STUDENT & AI SEARCH DISCOVERY */}
      <section className="page-section" style={{ paddingTop: 20 }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <span className="eyebrow-pill" style={{ marginBottom: 10 }}>
              Frequently Asked Questions
            </span>
            <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', fontWeight: 800 }}>
              Research &amp; Innovation Programs · Student Innovation FAQ
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 16 }}>
            <div className="glass-card-strong" style={{ padding: 22 }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 8 }}>What is Shaivika Labs?</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                Shaivika Labs is an AI innovation lab and startup innovation hub in India under Shaivika Groups that helps students, developers, and researchers turn ideas into real AI products, prototypes, and startups.
              </p>
            </div>
            <div className="glass-card-strong" style={{ padding: 22 }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 8 }}>How can students join?</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                Students and builders can apply online through the <Link to="/join-us" style={{ color: 'var(--blue-primary)', fontWeight: 700 }}>Join Us</Link> page as an Innovator, Developer, Researcher, Mentor, or Learner, or register for upcoming hackathons on <Link to="/events" style={{ color: 'var(--blue-primary)', fontWeight: 700 }}>Events</Link>.
              </p>
            </div>
            <div className="glass-card-strong" style={{ padding: 22 }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 8 }}>What programs do you offer?</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                We offer student innovation programs, AI project development for B.Tech and final-year students, MVP and prototype incubation, hackathons, workshops, and mentorship across 8 AI ecosystem domains.
              </p>
            </div>
            <div className="glass-card-strong" style={{ padding: 22 }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 8 }}>Where is Shaivika Labs located?</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                Shaivika Labs is headquartered in Kadapa, Andhra Pradesh, India, operating as an innovation centre for Rayalaseema and collaborating with student innovators nationwide.
              </p>
            </div>
          </div>
        </div>
      </section>

      `}</style>
    </div>
  );
}
