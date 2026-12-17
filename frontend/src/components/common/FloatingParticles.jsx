import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

const PARTICLES = [
  { top: '14%', left: '8%', size: 8, delay: 0, dur: 6 },
  { top: '26%', left: '42%', size: 6, delay: 1.2, dur: 7 },
  { top: '18%', left: '82%', size: 9, delay: 0.6, dur: 5.5 },
  { top: '54%', left: '16%', size: 7, delay: 1.8, dur: 6.8 },
  { top: '62%', left: '90%', size: 8, delay: 0.9, dur: 6.2 },
  { top: '78%', left: '34%', size: 5, delay: 2.1, dur: 7.4 },
  { top: '38%', left: '65%', size: 6, delay: 0.4, dur: 6.5, darkOnly: true },
  { top: '85%', left: '76%', size: 7, delay: 1.5, dur: 5.8, darkOnly: true },
];

export function FloatingParticles() {
  const { isDark } = useTheme();

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 0,
      }}
    >
      {/* Subtle Cyber Dot Grid in Dark Mode */}
      <div className="dark-mesh-overlay" />

      {PARTICLES.filter((p) => !p.darkOnly || isDark).map((p, idx) => (
        <motion.span
          key={idx}
          animate={{
            y: [0, -16, 0],
            opacity: isDark ? [0.45, 0.95, 0.45] : [0.35, 0.85, 0.35],
            scale: [1, 1.22, 1],
          }}
          transition={{
            duration: p.dur,
            repeat: Infinity,
            delay: p.delay,
            ease: 'easeInOut',
          }}
          style={{
            position: 'absolute',
            top: p.top,
            left: p.left,
            width: p.size,
            height: p.size,
            borderRadius: '50%',
            background: isDark
              ? idx % 2 === 0
                ? 'radial-gradient(circle, #67e8f9 0%, #0ea5e9 100%)'
                : 'radial-gradient(circle, #a5b4fc 0%, #6366f1 100%)'
              : 'radial-gradient(circle, #65CCFF 0%, #1979F8 100%)',
            boxShadow: isDark
              ? '0 0 18px rgba(56, 189, 248, 0.8)'
              : '0 0 14px rgba(44, 199, 255, 0.65)',
          }}
        />
      ))}
    </div>
  );
}
