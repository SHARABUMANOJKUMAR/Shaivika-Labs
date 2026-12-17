import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

/**
 * Displays a transparent reference illustration with subtle Framer Motion float
 * and layered ambient cyan-indigo glow in dark mode.
 */
export function IllustrationFrame({
  src,
  alt,
  maxWidth = 460,
  tight = false,
  floatDistance = 9,
}) {
  const { isDark } = useTheme();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth,
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Multi-tone Ambient Cyan & Indigo Aurora Glow Backdrop */}
      <div
        aria-hidden="true"
        className="animate-pulse-aura"
        style={{
          position: 'absolute',
          inset: isDark ? '8%' : '14%',
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(circle at 46% 44%, rgba(56, 189, 248, 0.28) 0%, rgba(99, 102, 241, 0.16) 46%, transparent 74%)'
            : 'radial-gradient(circle, rgba(66, 178, 255, 0.2) 0%, rgba(20, 110, 245, 0.03) 65%, transparent 100%)',
          filter: isDark ? 'blur(34px)' : 'blur(24px)',
          pointerEvents: 'none',
        }}
      />

      <motion.img
        src={src}
        alt={alt}
        className={tight ? 'illustration-blend-tight' : 'illustration-blend'}
        animate={{ y: [0, -floatDistance, 0] }}
        transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut' }}
        style={{ position: 'relative', zIndex: 2 }}
      />
    </motion.div>
  );
}
