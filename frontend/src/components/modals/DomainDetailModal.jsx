import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, Sparkles, CheckCircle2, Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EXTRA_ECOSYSTEM_DOMAINS } from '../../data/ecosystemDomains';

export function DomainDetailModal({ domain, onSelectDomain, onClose }) {
  const navigate = useNavigate();
  const [internalDomain, setInternalDomain] = useState(domain);

  useEffect(() => {
    setInternalDomain(domain);
  }, [domain]);

  const activeDomain = onSelectDomain ? domain : internalDomain;

  function handleSelectExtra(extra) {
    if (onSelectDomain) {
      onSelectDomain(extra);
    } else {
      setInternalDomain(extra);
    }
  }

  function handleExploreWorld() {
    if (!activeDomain) return;
    const targetId = activeDomain.id;
    onClose();
    navigate(`/ecosystem/${targetId}`);
  }

  return (
    <AnimatePresence>
      {activeDomain && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            background: 'rgba(6, 23, 58, 0.54)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <motion.div
            key={activeDomain.id}
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card-strong modal-card-pad"
            style={{
              width: '100%',
              maxWidth: activeDomain.isMoreHub ? 640 : 600,
              maxHeight: '92dvh',
              overflowY: 'auto',
              position: 'relative',
            }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close domain modal"
              style={{
                position: 'absolute',
                top: 18,
                right: 18,
                width: 36,
                height: 36,
                borderRadius: '50%',
                border: '1px solid var(--glass-border-blue)',
                background: 'var(--surface-subtle)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--navy-text)',
                zIndex: 3,
              }}
            >
              <X size={18} />
            </button>

            {/* Header with AI-Generated Preview Image */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                flexWrap: 'wrap',
                marginBottom: 16,
                paddingRight: 34,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: '1 1 260px' }}>
                <div className="icon-circle-badge" style={{ width: 54, height: 54, flexShrink: 0 }}>
                  <activeDomain.icon size={25} />
                </div>
                <div>
                  <span className="eyebrow-pill" style={{ fontSize: '0.74rem', padding: '3px 10px' }}>
                    <Sparkles size={12} /> Ecosystem Domain
                  </span>
                  <h2 style={{ fontSize: 'clamp(1.28rem, 2.8vw, 1.62rem)', marginTop: 4 }}>
                    {activeDomain.title}
                  </h2>
                </div>
              </div>

              {activeDomain.image && (
                <div
                  style={{
                    width: 88,
                    height: 88,
                    borderRadius: 20,
                    background: '#ffffff',
                    padding: 6,
                    border: '1px solid var(--glass-border-blue)',
                    boxShadow: '0 10px 24px rgba(20, 110, 245, 0.16)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <img
                    src={activeDomain.image}
                    alt={`${activeDomain.title} AI illustration`}
                    style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 14 }}
                  />
                </div>
              )}
            </div>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.97rem', lineHeight: 1.6, marginBottom: 18 }}>
              {activeDomain.fullDescription}
            </p>

            {/* Either Extra Domains Picker for More+ OR Key AI Focus Areas */}
            {activeDomain.isMoreHub ? (
              <div
                style={{
                  background: 'var(--surface-subtle)',
                  borderRadius: 18,
                  padding: '16px',
                  border: '1px solid var(--glass-border-blue)',
                  marginBottom: 22,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    marginBottom: 12,
                    color: 'var(--navy-text)',
                  }}
                >
                  <Layers size={16} color="var(--blue-primary)" />
                  <span>Select an Extra AI Domain to Explore</span>
                </div>

                <div className="grid-2-col" style={{ gap: 10 }}>
                  {EXTRA_ECOSYSTEM_DOMAINS.map((extra) => {
                    const ExtraIcon = extra.icon;
                    return (
                      <button
                        key={extra.id}
                        type="button"
                        onClick={() => handleSelectExtra(extra)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          padding: '11px 12px',
                          borderRadius: 14,
                          background: 'var(--surface-tile-hover)',
                          border: '1px solid var(--glass-border-blue)',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'transform 0.18s ease, border-color 0.18s ease',
                        }}
                      >
                        <div
                          style={{
                            width: 48,
                            height: 48,
                            borderRadius: 12,
                            background: '#ffffff',
                            padding: 4,
                            border: '1px solid var(--glass-border-blue)',
                            flexShrink: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <img
                            src={extra.image}
                            alt={extra.title}
                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                          />
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 5,
                              fontWeight: 700,
                              fontSize: '0.88rem',
                              color: 'var(--navy-text)',
                            }}
                          >
                            <ExtraIcon size={14} color="var(--blue-primary)" style={{ flexShrink: 0 }} />
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {extra.shortTitle}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--blue-primary)', fontWeight: 600, marginTop: 2 }}>
                            Open domain &amp; AI platforms →
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div
                style={{
                  background: 'var(--surface-subtle)',
                  borderRadius: 16,
                  padding: '16px 18px',
                  border: '1px solid var(--glass-border-blue)',
                  marginBottom: 22,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 10, color: 'var(--navy-text)' }}>
                  Key AI Focus Areas
                </div>
                <div style={{ display: 'grid', gap: 8 }}>
                  {activeDomain.focusAreas.map((area) => (
                    <div
                      key={area}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: '0.9rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <CheckCircle2 size={16} color="var(--blue-primary)" style={{ flexShrink: 0 }} />
                      <span>{area}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Single Primary Action Button */}
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <button
                type="button"
                onClick={handleExploreWorld}
                className="btn-primary-pill"
                style={{ width: '100%' }}
              >
                <span>{activeDomain.ctaLabel || `Explore World of ${activeDomain.title} System in AI`}</span>
                <ArrowRight size={17} />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
