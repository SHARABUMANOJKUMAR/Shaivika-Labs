import React from 'react';
import { Link } from 'react-router-dom';

export function EmptyState({ icon: Icon, title, description, ctaLabel, ctaTo, onCtaClick }) {
  return (
    <div
      className="glass-card"
      style={{
        padding: 'clamp(22px, 4vw, 36px) clamp(16px, 3vw, 28px)',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
      }}
    >
      {Icon && (
        <div className="icon-circle-badge" style={{ width: 62, height: 62 }}>
          <Icon size={26} />
        </div>
      )}
      <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{title}</h3>
      <p style={{ color: 'var(--text-secondary)', maxWidth: 440, fontSize: '0.94rem' }}>{description}</p>
      {ctaLabel && ctaTo && (
        <Link to={ctaTo} className="btn-primary-pill" style={{ marginTop: 6 }}>
          {ctaLabel}
        </Link>
      )}
      {ctaLabel && onCtaClick && !ctaTo && (
        <button type="button" onClick={onCtaClick} className="btn-primary-pill" style={{ marginTop: 6 }}>
          {ctaLabel}
        </button>
      )}
    </div>
  );
}
