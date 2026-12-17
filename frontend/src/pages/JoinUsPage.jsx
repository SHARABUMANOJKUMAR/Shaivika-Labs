import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Users, Lightbulb, Sprout, CheckCircle2 } from 'lucide-react';
import joinTeamImg from '../assets/illustrations/join-team.png';
import { IllustrationFrame } from '../components/common/IllustrationFrame';
import { FloatingParticles } from '../components/common/FloatingParticles';
import { ApplicationModal } from '../components/modals/ApplicationModal';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

const PILLARS = [
  { icon: BookOpen, label: 'Learn' },
  { icon: Users, label: 'Collaborate' },
  { icon: Lightbulb, label: 'Innovate' },
  { icon: Sprout, label: 'Grow' },
];

export function JoinUsPage() {
  const { user } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [myApplications, setMyApplications] = useState([]);

  useEffect(() => {
    if (!user) {
      setMyApplications([]);
      return;
    }
    apiRequest('/api/applications', { requireAuthToken: true })
      .then((res) => setMyApplications(res.applications || []))
      .catch(() => {});
  }, [user]);

  return (
    <section
      className="page-section"
      style={{
        background: 'var(--bg-sky-hero)',
        minHeight: 'calc(100vh - 150px)',
      }}
    >
      <FloatingParticles />
      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="join-hero-grid">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h1
              style={{
                fontSize: 'clamp(1.95rem, 4vw, 3.3rem)',
                fontWeight: 800,
                lineHeight: 1.12,
                marginBottom: 14,
              }}
            >
              Join Us
            </h1>

            <h2 style={{ fontSize: 'clamp(1.2rem, 2.2vw, 1.6rem)', fontWeight: 700, marginBottom: 12 }}>
              Be a Part of <br />
              Shaivika Labs
            </h2>

            <p style={{ color: 'var(--text-secondary)', fontSize: 'clamp(0.95rem, 1.4vw, 1.04rem)', maxWidth: 440, marginBottom: 24 }}>
              Apply to join our community, contribute your skills and ideas.
            </p>

            <button type="button" onClick={() => setModalOpen(true)} className="btn-primary-pill">
              Apply Now <ArrowRight size={17} />
            </button>
          </motion.div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <IllustrationFrame
              src={joinTeamImg}
              alt="Team collaborating and raising flag on mountain summit"
              maxWidth={460}
              withLottie={false}
            />
          </div>
        </div>

        {/* Bottom 4 Pillars Bar matching 04_join.png */}
        <div className="glass-card join-pillars-bar" style={{ marginTop: 46 }}>
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.label}
                whileHover={{ y: -5 }}
                className="join-pillar-card"
              >
                <span className="icon-circle-badge" style={{ width: 62, height: 62, marginTop: -8 }}>
                  <Icon size={25} />
                </span>
                <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--navy-text)' }}>{item.label}</span>
              </motion.div>
            );
          })}
        </div>

        {/* User's Real Application Status (if signed in and applied) */}
        {myApplications.length > 0 && (
          <div className="glass-card" style={{ marginTop: 28, padding: '22px 24px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: 12 }}>Your Submitted Applications</h3>
            <div style={{ display: 'grid', gap: 10 }}>
              {myApplications.map((app) => (
                <div
                  key={app.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 10,
                    padding: '12px 16px',
                    borderRadius: 14,
                    background: 'var(--surface-tile)',
                    border: '1px solid var(--glass-border-blue)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>
                      {app.role_interest} &bull; {app.domain_interest}
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      Submitted {new Date(app.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '5px 12px',
                      borderRadius: 999,
                      background: 'var(--status-review-bg)',
                      color: 'var(--status-review-text)',
                      fontWeight: 600,
                      fontSize: '0.82rem',
                    }}
                  >
                    <CheckCircle2 size={14} />
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <ApplicationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmitted={(app) => {
          if (user && app) {
            setMyApplications((prev) => [app, ...prev]);
          }
        }}
      />

      <style>{`
        .join-hero-grid {
          display: grid;
          grid-template-columns: 1fr 1.05fr;
          align-items: center;
          gap: 32px;
        }
        .join-pillars-bar {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 18px;
          padding: 26px 22px;
        }
        .join-pillar-card {
          background: var(--surface-tile);
          border: 1px solid var(--surface-tile-border);
          border-radius: 20px;
          padding: 20px 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          box-shadow: var(--shadow-soft);
        }
        @media (max-width: 900px) {
          .join-hero-grid {
            grid-template-columns: 1fr;
            gap: 24px;
            text-align: center;
          }
          .join-hero-grid p {
            margin-left: auto;
            margin-right: auto;
          }
          .join-pillars-bar {
            grid-template-columns: repeat(2, 1fr);
            padding: 18px 14px;
            gap: 12px;
          }
        }
      `}</style>
    </section>
  );
}
