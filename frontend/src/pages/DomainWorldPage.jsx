import React, { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Search,
  Sparkles,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import {
  ALL_AI_DOMAINS,
  EXTRA_ECOSYSTEM_DOMAINS,
  getDomainById,
} from '../data/ecosystemDomains';
import { FloatingParticles } from '../components/common/FloatingParticles';
import { DomainDetailModal } from '../components/modals/DomainDetailModal';

export function DomainWorldPage() {
  const { domainId } = useParams();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [modalDomain, setModalDomain] = useState(null);

  const domain = getDomainById(domainId) || ALL_AI_DOMAINS[0];
  const isMoreHub = domain?.id === 'more';

  const filteredPlatforms = useMemo(() => {
    const list = domain?.platforms || [];
    const term = search.trim().toLowerCase();
    if (!term) return list;
    return list.filter((p) => {
      const hay = [p.name, p.category, p.summary, ...(p.capabilities || [])]
        .join(' ')
        .toLowerCase();
      return hay.includes(term);
    });
  }, [domain, search]);

  const otherDomains = ALL_AI_DOMAINS.filter((d) => d.id !== domain.id);
  const DomainIcon = domain.icon;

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
        {/* Top Back Navigation + Quick Switcher */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
            marginBottom: 24,
          }}
        >
          <Link to="/ecosystem" className="btn-outline-pill" style={{ padding: '8px 16px', fontSize: '0.86rem' }}>
            <ArrowLeft size={16} /> Back to Ecosystem
          </Link>

          <div className="domain-switcher-row">
            {ALL_AI_DOMAINS.map((d) => {
              const active = d.id === domain.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setSearch('');
                    navigate(`/ecosystem/${d.id}`);
                  }}
                  className={active ? 'btn-primary-pill' : 'btn-outline-pill'}
                  style={{ padding: '7px 14px', fontSize: '0.8rem', minHeight: 36 }}
                >
                  {d.shortTitle}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hero Split Banner with AI-Generated Illustration */}
        <motion.div
          key={domain.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="glass-card-strong domain-world-hero"
        >
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
              <span className="icon-circle-badge" style={{ width: 46, height: 46 }}>
                <DomainIcon size={22} />
              </span>
              <span className="eyebrow-pill" style={{ fontSize: '0.78rem', padding: '5px 13px' }}>
                <Sparkles size={13} /> {isMoreHub ? 'Extended AI Frontiers' : `${domain.title} in AI`}
              </span>
            </div>

            <h1
              style={{
                fontSize: 'clamp(1.75rem, 3.6vw, 2.85rem)',
                fontWeight: 800,
                lineHeight: 1.12,
                marginBottom: 12,
              }}
            >
              {domain.worldTitle}
            </h1>

            <p
              style={{
                color: 'var(--text-secondary)',
                fontSize: 'clamp(0.95rem, 1.4vw, 1.05rem)',
                lineHeight: 1.65,
                maxWidth: 580,
                marginBottom: 20,
              }}
            >
              {domain.worldSubtitle}
            </p>

            {/* Key AI Focus Areas */}
            <div style={{ display: 'grid', gap: 8 }}>
              {domain.focusAreas.map((area) => (
                <div
                  key={area}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: '0.9rem',
                    color: 'var(--navy-text)',
                    fontWeight: 500,
                  }}
                >
                  <CheckCircle2 size={16} color="var(--blue-primary)" style={{ flexShrink: 0 }} />
                  <span>{area}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Animated AI-Generated Illustration */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
              className="domain-ai-art-card"
            >
              <img
                src={domain.image}
                alt={`${domain.title} AI illustration`}
                className="domain-ai-art-img"
              />
            </motion.div>
          </div>
        </motion.div>

        {/* Either More+ Extra Domains Grid OR Curated AI Platforms Grid */}
        {isMoreHub ? (
          <div style={{ marginTop: 34 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
                marginBottom: 18,
              }}
            >
              <div>
                <h2 style={{ fontSize: 'clamp(1.35rem, 2.5vw, 1.8rem)', fontWeight: 800 }}>
                  Explore Additional AI Domains
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginTop: 3 }}>
                  Select any domain below to view its AI focus areas and real-world platforms built on it.
                </p>
              </div>
              <span className="eyebrow-pill" style={{ fontSize: '0.8rem' }}>
                <Layers size={14} /> {EXTRA_ECOSYSTEM_DOMAINS.length} Extra Domains
              </span>
            </div>

            <div className="extra-domains-grid">
              {EXTRA_ECOSYSTEM_DOMAINS.map((extra) => {
                const ExtraIcon = extra.icon;
                return (
                  <motion.div
                    key={extra.id}
                    whileHover={{ y: -5 }}
                    className="glass-card-strong extra-domain-card"
                  >
                    <div
                      onClick={() => setModalDomain(extra)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setModalDomain(extra);
                        }
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="extra-domain-art-wrap">
                        <img
                          src={extra.image}
                          alt={`${extra.title} AI illustration`}
                          className="extra-domain-art-img"
                        />
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14, marginBottom: 8 }}>
                        <span className="icon-circle-badge" style={{ width: 42, height: 42, flexShrink: 0 }}>
                          <ExtraIcon size={20} />
                        </span>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{extra.title}</h3>
                      </div>

                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: 14 }}>
                        {extra.fullDescription}
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 'auto' }}>
                      <button
                        type="button"
                        onClick={() => navigate(`/ecosystem/${extra.id}`)}
                        className="btn-primary-pill"
                        style={{ flex: '1 1 200px', padding: '10px 16px', fontSize: '0.86rem' }}
                      >
                        {extra.ctaLabel} <ArrowRight size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setModalDomain(extra)}
                        className="btn-outline-pill"
                        style={{ padding: '10px 14px', fontSize: '0.84rem' }}
                      >
                        Overview
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ) : (
          <div style={{ marginTop: 34 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
                flexWrap: 'wrap',
                marginBottom: 20,
              }}
            >
              <div>
                <h2 style={{ fontSize: 'clamp(1.35rem, 2.5vw, 1.85rem)', fontWeight: 800 }}>
                  AI Platforms Built for {domain.title}
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginTop: 3 }}>
                  Leading real-world AI systems transforming {domain.title.toLowerCase()} today
                </p>
              </div>

              <div style={{ position: 'relative', width: 'min(100%, 300px)' }}>
                <Search
                  size={17}
                  color="var(--text-muted)"
                  style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type="text"
                  className="field-input"
                  placeholder={`Search ${domain.shortTitle} platforms...`}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ paddingLeft: 40, borderRadius: 999 }}
                />
              </div>
            </div>

            {filteredPlatforms.length === 0 ? (
              <div className="glass-card" style={{ padding: '28px', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-secondary)' }}>
                  No platforms matched &ldquo;{search}&rdquo;. Try clearing your search filter.
                </p>
              </div>
            ) : (
              <div className="platforms-grid">
                {filteredPlatforms.map((platform, idx) => (
                  <motion.div
                    key={platform.name}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: idx * 0.04 }}
                    whileHover={{ y: -4 }}
                    className="glass-card-strong platform-card"
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        flexWrap: 'wrap',
                      }}
                    >
                      <span className="eyebrow-pill" style={{ fontSize: '0.74rem', padding: '4px 11px' }}>
                        {platform.category}
                      </span>
                      <span
                        style={{
                          fontSize: '0.76rem',
                          fontWeight: 700,
                          color: 'var(--text-muted)',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        #{String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-text)' }}>
                      {platform.name}
                    </h3>

                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.91rem', lineHeight: 1.62, flex: 1 }}>
                      {platform.summary}
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {(platform.capabilities || []).map((cap) => (
                        <span
                          key={cap}
                          style={{
                            padding: '4px 10px',
                            borderRadius: 999,
                            background: 'var(--surface-subtle)',
                            border: '1px solid var(--glass-border-blue)',
                            color: 'var(--navy-text)',
                            fontSize: '0.76rem',
                            fontWeight: 600,
                          }}
                        >
                          {cap}
                        </span>
                      ))}
                    </div>

                    <div style={{ paddingTop: 6 }}>
                      <a
                        href={platform.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline-pill"
                        style={{ width: '100%', padding: '9px 14px', fontSize: '0.85rem' }}
                      >
                        Visit {platform.name} <ExternalLink size={14} />
                      </a>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Bottom Strip: Explore Other AI Worlds */}
        <div style={{ marginTop: 42 }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 14 }}>
            Explore Other AI Domains
          </h3>
          <div className="other-domains-strip">
            {otherDomains.map((other) => {
              const Icon = other.icon;
              return (
                <button
                  key={other.id}
                  type="button"
                  onClick={() => setModalDomain(other)}
                  className="glass-card other-domain-chip"
                >
                  <span className="icon-circle-badge" style={{ width: 40, height: 40, flexShrink: 0 }}>
                    <Icon size={18} />
                  </span>
                  <div style={{ textAlign: 'left', minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--navy-text)' }}>
                      {other.shortTitle}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--blue-primary)', fontWeight: 600 }}>
                      Explore AI World →
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <DomainDetailModal
        domain={modalDomain}
        onSelectDomain={(nextDomain) => setModalDomain(nextDomain)}
        onClose={() => setModalDomain(null)}
      />

      <style>{`
        .domain-switcher-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .domain-world-hero {
          padding: clamp(22px, 3.8vw, 38px);
          display: grid;
          grid-template-columns: 1.15fr 0.85fr;
          align-items: center;
          gap: 30px;
        }
        .domain-ai-art-card {
          width: 100%;
          max-width: 340px;
          padding: 14px;
          border-radius: 28px;
          background: #ffffff;
          border: 1px solid var(--glass-border-blue);
          box-shadow: 0 22px 48px rgba(20, 110, 245, 0.18);
        }
        .domain-ai-art-img {
          width: 100%;
          height: auto;
          display: block;
          border-radius: 20px;
          object-fit: contain;
        }
        .platforms-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 310px), 1fr));
          gap: 20px;
        }
        .platform-card {
          padding: clamp(18px, 2.8vw, 24px);
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .extra-domains-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 22px;
        }
        .extra-domain-card {
          padding: clamp(18px, 3vw, 24px);
          display: flex;
          flex-direction: column;
        }
        .extra-domain-art-wrap {
          background: #ffffff;
          border-radius: 20px;
          padding: 12px;
          border: 1px solid var(--glass-border-blue);
          display: flex;
          align-items: center;
          justify-content: center;
          height: 210px;
          overflow: hidden;
        }
        .extra-domain-art-img {
          max-height: 100%;
          max-width: 100%;
          object-fit: contain;
          display: block;
        }
        .other-domains-strip {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr));
          gap: 12px;
        }
        .other-domain-chip {
          padding: 12px 14px;
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          border: 1px solid var(--glass-border-blue);
          transition: transform 0.2s ease, border-color 0.2s ease;
        }
        .other-domain-chip:hover {
          transform: translateY(-2px);
          border-color: var(--blue-primary);
        }
        @media (max-width: 900px) {
          .domain-world-hero,
          .extra-domains-grid {
            grid-template-columns: 1fr;
          }
          .domain-world-hero {
            text-align: left;
          }
          .domain-ai-art-card {
            max-width: 280px;
          }
        }
        @media (max-width: 540px) {
          .domain-ai-art-card {
            max-width: 230px;
          }
          .extra-domain-art-wrap {
            height: 180px;
          }
        }
      `}</style>
    </section>
  );
}
