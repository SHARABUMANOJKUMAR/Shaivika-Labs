import React from 'react';
import shaivikaLogoImg from '../../assets/shaivika-logo.png';

/**
 * Official Shaivika Labs brand mark using the custom S-flask ribbon emblem
 * paired with stacked SHAIVIKA / LABS typography.
 */
export function BrandLogo({ variant = 'light', compact = false }) {
  const isDarkBg = variant === 'dark';

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: compact ? 10 : 12 }}>
      <img
        src={shaivikaLogoImg}
        alt="Shaivika Labs Logo"
        style={{
          width: compact ? 36 : 42,
          height: compact ? 34 : 40,
          objectFit: 'contain',
          display: 'block',
          filter: isDarkBg
            ? 'brightness(1.22) contrast(1.06) drop-shadow(0 0 10px rgba(64, 188, 255, 0.45))'
            : 'drop-shadow(0 4px 10px rgba(13, 87, 223, 0.16))',
        }}
      />

      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.05 }}>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: compact ? '0.95rem' : '1.08rem',
            letterSpacing: '0.04em',
            color: isDarkBg ? '#FFFFFF' : 'var(--navy-text)',
          }}
        >
          SHAIVIKA
        </span>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: compact ? '0.8rem' : '0.9rem',
            letterSpacing: '0.12em',
            color: isDarkBg ? 'rgba(219, 234, 254, 0.9)' : '#244170',
          }}
        >
          LABS
        </span>
      </div>
    </div>
  );
}
