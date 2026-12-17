import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import ecosystemGlobeImg from '../assets/illustrations/ecosystem-globe.png';
import { IllustrationFrame } from '../components/common/IllustrationFrame';
import { FloatingParticles } from '../components/common/FloatingParticles';
import { DomainDetailModal } from '../components/modals/DomainDetailModal';
import { MAIN_ECOSYSTEM_DOMAINS } from '../data/ecosystemDomains';

export function EcosystemPage() {
  const [selectedDomain, setSelectedDomain] = useState(null);
  const barRef = useRef(null);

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
        {/* Top Split matching 03_ecosystem.png */}
        <div className="eco-hero-grid">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h1
              style={{
                fontSize: 'clamp(1.95rem, 4vw, 3.3rem)',
                fontWeight: 800,
                lineHeight: 1.12,
                marginBottom: 14,
              }}
            >
              Our <br />
              Ecosystem
            </h1>

            <p style={{ fontWeight: 700, fontSize: 'clamp(1rem, 1.6vw, 1.12rem)', color: 'var(--navy-text)', marginBottom: 10 }}>
              Bridging AI with Every Industry.
            </p>

            <p style={{ color: 'var(--text-secondary)', fontSize: 'clamp(0.95rem, 1.4vw, 1.02rem)', maxWidth: 450, marginBottom: 24 }}>
              From education to healthcare, our ecosystem connects diverse domains through AI.
            </p>

            <button
              type="button"
              className="btn-primary-pill"
              onClick={() => barRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
            >
              Explore Domains <ArrowRight size={17} />
            </button>
          </motion.div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <IllustrationFrame
              src={ecosystemGlobeImg}
              alt="3D Global Ecosystem Globe with domain icons"
              maxWidth={460}
              withLottie
            />
          </div>
        </div>

        {/* Bottom Frosted Bar with 5 Floating Circular Badges matching 03_ecosystem.png */}
        <div
          ref={barRef}
          className="glass-card eco-domains-bar"
          style={{ marginTop: 48 }}
        >
          {MAIN_ECOSYSTEM_DOMAINS.map((domain) => {
            const Icon = domain.icon;
            return (
              <motion.button
                key={domain.id}
                type="button"
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedDomain(domain)}
                className="eco-domain-btn"
              >
                <span className="icon-circle-badge eco-badge">
                  <Icon size={25} />
                </span>
                <span style={{ fontWeight: 700, fontSize: '0.96rem', color: 'var(--navy-text)' }}>
                  {domain.title}
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--blue-primary)', fontWeight: 600 }}>
                  Explore details
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <DomainDetailModal
        domain={selectedDomain}
        onSelectDomain={(next) => setSelectedDomain(next)}
        onClose={() => setSelectedDomain(null)}
      />

      <style>{`
        .eco-hero-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          gap: 32px;
        }
        .eco-domains-bar {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 16px;
          padding: 26px 22px;
        }
        .eco-domain-btn {
          background: var(--surface-tile);
          border: 1px solid var(--surface-tile-border);
          border-radius: 20px;
          padding: 20px 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          box-shadow: var(--shadow-soft);
          transition: background 0.2s ease, box-shadow 0.2s ease;
        }
        .eco-domain-btn:hover {
          background: var(--surface-tile-hover);
          border-color: var(--blue-primary);
          box-shadow: var(--shadow-card-hover);
        }
        .eco-badge {
          width: 64px;
          height: 64px;
          margin-top: -8px;
        }
        @media (max-width: 900px) {
          .eco-hero-grid {
            grid-template-columns: 1fr;
            gap: 24px;
            text-align: center;
          }
          .eco-hero-grid p {
            margin-left: auto;
            margin-right: auto;
          }
          .eco-domains-bar {
            grid-template-columns: repeat(2, 1fr);
            padding: 18px 14px;
            gap: 12px;
          }
          .eco-domains-bar > :last-child {
            grid-column: 1 / -1;
          }
        }
      `}</style>
    </section>
  );
}
