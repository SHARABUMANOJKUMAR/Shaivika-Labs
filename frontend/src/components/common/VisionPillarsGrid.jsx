import React, { useState } from 'react';
import { Eye, Rocket, Trophy } from 'lucide-react';

const PILLARS = [
  {
    id: 'vision',
    icon: Eye,
    title: 'Our Vision',
    statement: 'To be a leading AI innovation ecosystem.',
  },
  {
    id: 'mission',
    icon: Rocket,
    title: 'Our Mission',
    statement: 'To democratize AI learning and innovation.',
  },
  {
    id: 'goal',
    icon: Trophy,
    title: 'Our Goal',
    statement: 'To inspire breakthroughs.',
  },
];

export function VisionPillarsGrid() {
  const [flippedMap, setFlippedMap] = useState({});

  function toggleCard(id) {
    setFlippedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="pillars-stage">
      {/* Soft ambient blobs behind cards so frosted glassmorphism blur visibly shines */}
      <div aria-hidden="true" className="pillars-blob pillars-blob-left" />
      <div aria-hidden="true" className="pillars-blob pillars-blob-mid" />
      <div aria-hidden="true" className="pillars-blob pillars-blob-right" />

      <div className="pillars-grid">
        {PILLARS.map((item) => {
          const Icon = item.icon;
          const isFlipped = Boolean(flippedMap[item.id]);

          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              aria-pressed={isFlipped}
              aria-label={`${item.title}: click or hover to flip`}
              className={`pillar-flip-card${isFlipped ? ' is-flipped' : ''}`}
              onClick={() => toggleCard(item.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleCard(item.id);
                }
              }}
            >
              <div className="pillar-flip-inner">
                {/* FRONT FACE: Glassmorphism + Icon + Title Only */}
                <div className="pillar-face pillar-front">
                  <div className="icon-circle-badge pillar-icon-badge">
                    <Icon size={26} />
                  </div>
                  <h3 className="pillar-title">{item.title}</h3>
                </div>

                {/* BACK FACE: Glassmorphic Reveal of Vision / Mission / Goal */}
                <div className="pillar-face pillar-back">
                  <span className="pillar-back-pill">{item.title}</span>
                  <p className="pillar-statement">{item.statement}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <style>{`
        .pillars-stage {
          position: relative;
          padding: 10px 0;
        }
        .pillars-blob {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          filter: blur(42px);
          z-index: 0;
        }
        .pillars-blob-left {
          width: 210px;
          height: 210px;
          top: -12px;
          left: 6%;
          background: radial-gradient(circle, rgba(56, 189, 248, 0.36) 0%, transparent 70%);
        }
        .pillars-blob-mid {
          width: 220px;
          height: 220px;
          bottom: -24px;
          left: 42%;
          background: radial-gradient(circle, rgba(99, 102, 241, 0.28) 0%, transparent 70%);
        }
        .pillars-blob-right {
          width: 210px;
          height: 210px;
          top: -6px;
          right: 6%;
          background: radial-gradient(circle, rgba(20, 110, 245, 0.32) 0%, transparent 70%);
        }
        .pillars-grid {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        .pillar-flip-card {
          perspective: 1200px;
          height: 220px;
          cursor: pointer;
          outline: none;
        }
        .pillar-flip-inner {
          position: relative;
          width: 100%;
          height: 100%;
          transform-style: preserve-3d;
          transition: transform 0.68s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .pillar-flip-card:hover .pillar-flip-inner,
        .pillar-flip-card:focus-visible .pillar-flip-inner,
        .pillar-flip-card.is-flipped .pillar-flip-inner {
          transform: rotateY(180deg);
        }
        .pillar-face {
          position: absolute;
          inset: 0;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          border-radius: 24px;
          padding: 28px 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          gap: 12px;
          overflow: hidden;
        }

        /* Light-mode translucent glassmorphism */
        .pillar-front {
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.56) 0%, rgba(232, 244, 255, 0.38) 100%);
          backdrop-filter: blur(22px) saturate(165%);
          -webkit-backdrop-filter: blur(22px) saturate(165%);
          border: 1.5px solid rgba(255, 255, 255, 0.88);
          box-shadow:
            0 18px 42px rgba(17, 74, 174, 0.12),
            inset 0 1px 1px rgba(255, 255, 255, 0.95);
        }
        .pillar-back {
          transform: rotateY(180deg);
          background: linear-gradient(145deg, rgba(22, 118, 248, 0.88) 0%, rgba(12, 72, 206, 0.92) 100%);
          backdrop-filter: blur(22px) saturate(165%);
          -webkit-backdrop-filter: blur(22px) saturate(165%);
          border: 1.5px solid rgba(191, 226, 255, 0.65);
          box-shadow:
            0 22px 48px rgba(14, 88, 224, 0.28),
            inset 0 1px 1px rgba(255, 255, 255, 0.45);
          color: #ffffff;
        }

        /* Dark-mode luminous obsidian glassmorphism */
        [data-theme='dark'] .pillar-front {
          background: linear-gradient(145deg, rgba(16, 39, 92, 0.56) 0%, rgba(7, 20, 52, 0.46) 100%);
          border: 1.5px solid rgba(96, 186, 255, 0.34);
          box-shadow:
            0 22px 50px rgba(1, 5, 18, 0.68),
            inset 0 1px 0 rgba(186, 230, 253, 0.26);
        }
        [data-theme='dark'] .pillar-back {
          background: linear-gradient(145deg, rgba(16, 78, 178, 0.68) 0%, rgba(8, 28, 78, 0.84) 100%);
          border: 1.5px solid rgba(56, 189, 248, 0.52);
          box-shadow:
            0 24px 54px rgba(14, 165, 233, 0.26),
            inset 0 1px 0 rgba(186, 230, 253, 0.35);
        }

        .pillar-icon-badge {
          width: 64px;
          height: 64px;
        }
        .pillar-title {
          font-size: 1.24rem;
          font-weight: 800;
          color: var(--navy-text);
          margin: 0;
        }
        .pillar-back-pill {
          padding: 4px 14px;
          border-radius: 999px;
          font-size: 0.76rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          background: rgba(255, 255, 255, 0.18);
          border: 1px solid rgba(255, 255, 255, 0.35);
          color: #ffffff;
        }
        .pillar-statement {
          font-family: var(--font-display);
          font-size: 1.12rem;
          font-weight: 700;
          line-height: 1.45;
          color: #ffffff;
          max-width: 260px;
          margin: 0;
        }

        @media (max-width: 900px) {
          .pillars-grid {
            grid-template-columns: 1fr;
          }
          .pillar-flip-card {
            height: 200px;
          }
        }
      `}</style>
    </div>
  );
}
