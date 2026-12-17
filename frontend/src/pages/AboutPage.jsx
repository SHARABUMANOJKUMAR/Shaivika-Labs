import React from 'react';
import { motion } from 'framer-motion';
import aiBrainImg from '../assets/illustrations/ai-brain.png';
import { IllustrationFrame } from '../components/common/IllustrationFrame';
import { FloatingParticles } from '../components/common/FloatingParticles';
import { VisionPillarsGrid } from '../components/common/VisionPillarsGrid';

export function AboutPage() {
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
        {/* Top Split Hero matching 02_about.png */}
        <div className="about-hero-grid">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h1
              style={{
                fontSize: 'clamp(1.95rem, 4vw, 3.3rem)',
                fontWeight: 800,
                lineHeight: 1.12,
                marginBottom: 16,
              }}
            >
              About <br />
              Shaivika Labs
            </h1>

            <p
              style={{
                color: 'var(--text-secondary)',
                fontSize: 'clamp(0.96rem, 1.5vw, 1.08rem)',
                maxWidth: 470,
                lineHeight: 1.65,
              }}
            >
              A hub for AI innovation, learning and collaboration. We empower curious minds to explore, experiment and
              grow together.
            </p>
          </motion.div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <IllustrationFrame src={aiBrainImg} alt="3D AI Brain on microchip pedestal" maxWidth={450} />
          </div>
        </div>

        {/* Bottom 3 Glassmorphic Flip Cards */}
        <div style={{ marginTop: 42 }}>
          <VisionPillarsGrid />
        </div>
      </div>

      <style>{`
        .about-hero-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          gap: 36px;
        }
        @media (max-width: 900px) {
          .about-hero-grid {
            grid-template-columns: 1fr;
            gap: 24px;
            text-align: center;
          }
          .about-hero-grid p {
            margin-left: auto;
            margin-right: auto;
          }
        }
      `}</style>
    </section>
  );
}
