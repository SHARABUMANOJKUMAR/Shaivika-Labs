import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  Plus,
  X,
  Camera,
  Trash2,
} from 'lucide-react';
import saniaShaikImg from '../../assets/team/sania-shaik.jpg';
import { useTheme } from '../../context/ThemeContext';

const TEAM_STORAGE_KEY = 'shaivika-minds-team-spotlight-v1';

const DEFAULT_TEAM_MEMBERS = [
  {
    id: 'sania-shaik',
    name: 'Sania Shaik',
    role: 'Developer · Shaivika Groups',
    photoUrl: saniaShaikImg,
    greeting: "Hi! I'm Sania Shaik, a Developer at Shaivika Groups.",
    description:
      "I'm passionate about building intelligent solutions, collaborating across ideas, and turning bold concepts into real impact. Welcome to Minds Together!",
    isDefault: true,
  },
];

function formatIndex(num) {
  return String(num).padStart(2, '0');
}

export function TeamSpotlightShowcase() {
  const { isDark } = useTheme();

  const [customMembers, setCustomMembers] = useState(() => {
    try {
      const saved = localStorage.getItem(TEAM_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const members = [...DEFAULT_TEAM_MEMBERS, ...customMembers];

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [motionKey, setMotionKey] = useState(0);
  const [showAddModal, setShowAddModal] = useState(false);

  const [draft, setDraft] = useState({
    name: '',
    role: '',
    description: '',
    photoUrl: '',
  });
  const [formError, setFormError] = useState('');

  const safeIndex = activeIndex >= members.length ? 0 : activeIndex;
  const activeMember = members[safeIndex];

  useEffect(() => {
    try {
      localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(customMembers));
    } catch {
      // ignore storage quota errors
    }
  }, [customMembers]);

  useEffect(() => {
    if (isPaused || members.length <= 1) return undefined;
    const timer = setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % members.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [isPaused, members.length]);

  function handlePrev() {
    if (members.length <= 1) {
      setMotionKey((k) => k + 1);
      return;
    }
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + members.length) % members.length);
  }

  function handleNext() {
    if (members.length <= 1) {
      setMotionKey((k) => k + 1);
      return;
    }
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % members.length);
  }

  function handleSelectDot(idx) {
    if (idx === safeIndex) {
      setMotionKey((k) => k + 1);
      return;
    }
    setDirection(idx > safeIndex ? 1 : -1);
    setActiveIndex(idx);
  }

  function handlePhotoPick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setDraft((prev) => ({ ...prev, photoUrl: String(reader.result || '') }));
      setFormError('');
    };
    reader.readAsDataURL(file);
  }

  function handleAddMember(e) {
    e.preventDefault();
    if (!draft.name.trim() || !draft.role.trim()) {
      setFormError('Please enter both name and role.');
      return;
    }

    const cleanName = draft.name.trim();
    const cleanRole = draft.role.trim();
    const cleanDesc =
      draft.description.trim() ||
      `I'm excited to collaborate, share ideas, and build meaningful innovations with the Shaivika Labs community. Welcome to Minds Together!`;

    const newMember = {
      id: `member-${Date.now()}`,
      name: cleanName,
      role: cleanRole,
      photoUrl: draft.photoUrl || saniaShaikImg,
      greeting: `Hi! I'm ${cleanName}, ${cleanRole}.`,
      description: cleanDesc,
      isDefault: false,
    };

    const nextTotal = members.length + 1;
    setCustomMembers((prev) => [...prev, newMember]);
    setDirection(1);
    setActiveIndex(nextTotal - 1);
    setDraft({ name: '', role: '', description: '', photoUrl: '' });
    setFormError('');
    setShowAddModal(false);
  }

  function handleRemoveMember(id) {
    setCustomMembers((prev) => prev.filter((m) => m.id !== id));
    setActiveIndex(0);
  }

  return (
    <div className="team-spotlight-wrapper glass-card-strong">
      {/* Ambient Shaivika Blue & Cyan Backdrop Glow */}
      <div aria-hidden="true" className="team-spotlight-aura-right" />
      <div aria-hidden="true" className="team-spotlight-aura-left" />

      {/* Top Subtle Action */}
      <div className="team-spotlight-topbar">
        <span className="eyebrow-pill" style={{ fontSize: '0.74rem', padding: '5px 12px' }}>
          Shaivika Team Spotlight
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {!activeMember.isDefault && (
            <button
              type="button"
              onClick={() => handleRemoveMember(activeMember.id)}
              className="btn-outline-pill"
              style={{ padding: '6px 12px', fontSize: '0.78rem' }}
              title="Remove custom member"
            >
              <Trash2 size={13} /> Remove
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="btn-outline-pill"
            style={{ padding: '6px 14px', fontSize: '0.8rem' }}
          >
            <Plus size={14} /> Add Member
          </button>
        </div>
      </div>

      {/* Main Split Stage Matching Reference Layout */}
      <div className="team-spotlight-grid">
        {/* Left Column: Animated Portrait + Orbital Rings + Glowing Pedestal */}
        <div className="team-portrait-stage">
          {/* Concentric Orbital Ellipses (Centered Wrapper) */}
          <div aria-hidden="true" className="team-orbital-wrap">
            <motion.svg
              viewBox="0 0 440 280"
              className="team-orbital-svg"
              animate={
                isPaused
                  ? { rotate: 0, scale: 1 }
                  : { rotate: [-1.5, 1.5, -1.5], scale: [0.985, 1.015, 0.985] }
              }
              transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ellipse
                cx="220"
                cy="140"
                rx="206"
                ry="84"
                fill="none"
                stroke={isDark ? 'rgba(56, 189, 248, 0.24)' : 'rgba(20, 110, 245, 0.16)'}
                strokeWidth="1.25"
                strokeDasharray="6 6"
              />
              <ellipse
                cx="220"
                cy="140"
                rx="160"
                ry="62"
                fill="none"
                stroke={isDark ? 'rgba(103, 232, 249, 0.22)' : 'rgba(44, 199, 255, 0.24)'}
                strokeWidth="1.2"
              />
            </motion.svg>
          </div>

          {/* Floating Glowing Shaivika Orbs */}
          <motion.span
            aria-hidden="true"
            className="team-orb team-orb-1"
            animate={
              isPaused
                ? {}
                : { y: [0, -14, 0], x: [0, 6, 0], scale: [1, 1.18, 1], opacity: [0.7, 1, 0.7] }
            }
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.span
            aria-hidden="true"
            className="team-orb team-orb-2"
            animate={
              isPaused
                ? {}
                : { y: [0, 12, 0], x: [0, -8, 0], scale: [1, 1.25, 1], opacity: [0.55, 0.95, 0.55] }
            }
            transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
          />
          <motion.span
            aria-hidden="true"
            className="team-orb team-orb-3"
            animate={
              isPaused
                ? {}
                : { y: [0, -10, 0], opacity: [0.45, 0.9, 0.45] }
            }
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
          />

          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={`${activeMember.id}-${motionKey}`}
              custom={direction}
              initial={{ opacity: 0, y: 24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -18, scale: 0.94 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="team-portrait-motion-group"
            >
              {/* Floating Full Uncropped Image Frame */}
              <motion.div
                className="team-portrait-float-wrap"
                animate={isPaused ? { y: 0 } : { y: [0, -10, 0] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                whileHover={{ scale: 1.025, y: -6 }}
              >
                <div className="team-portrait-ring">
                  <div className="team-portrait-frame">
                    <img
                      src={activeMember.photoUrl}
                      alt={activeMember.name}
                      className="team-portrait-img"
                    />
                    {!isPaused && <div aria-hidden="true" className="team-portrait-sheen" />}
                  </div>
                </div>
              </motion.div>

              {/* Dynamic Contact Shadow Synced with Float */}
              <motion.div
                aria-hidden="true"
                className="team-pedestal-shadow"
                animate={
                  isPaused
                    ? { scaleX: 1, opacity: 0.4 }
                    : { scaleX: [1, 0.86, 1], opacity: [0.44, 0.25, 0.44] }
                }
                transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
              />

              {/* Illuminated Elliptical Shaivika Pedestal */}
              <div aria-hidden="true" className="team-pedestal-disc">
                <span className="team-pedestal-inner-ring" />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right Column: Eyebrow, Name, Role & Frosted Description Card */}
        <div className="team-info-stage">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeMember.id}-info-${motionKey}`}
              initial={{ opacity: 0, x: direction * 22 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -18 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="team-eyebrow-row">
                <span className="team-eyebrow-line" />
                <span className="team-eyebrow-text">MEET OUR TEAM</span>
              </div>

              <h2 className="team-member-name">{activeMember.name}</h2>

              <p className="team-member-role">{activeMember.role}</p>

              <motion.div
                className="team-desc-card"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.08 }}
                whileHover={{ y: -2 }}
              >
                <motion.span
                  className="team-wave-hand"
                  aria-hidden="true"
                  animate={
                    isPaused
                      ? { rotate: 0 }
                      : { rotate: [0, 18, -10, 18, -6, 0] }
                  }
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    repeatDelay: 2.8,
                    ease: 'easeInOut',
                  }}
                >
                  👋
                </motion.span>
                <p className="team-desc-text">
                  <strong style={{ color: 'var(--navy-text)', fontWeight: 700 }}>
                    {activeMember.greeting}
                  </strong>{' '}
                  {activeMember.description}
                </p>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Carousel & Animation Controls Matching Reference */}
      <div className="team-controls-wrap">
        <div className="team-controls-row">
          <button
            type="button"
            onClick={handlePrev}
            className="team-circle-btn"
            aria-label="Previous team member"
            title={members.length > 1 ? 'Previous member' : 'Replay entrance animation'}
          >
            <ArrowLeft size={17} />
          </button>

          <div className="team-dots-row" role="tablist" aria-label="Team spotlight slides">
            {members.map((m, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`View ${m.name}`}
                  onClick={() => handleSelectDot(idx)}
                  className={`team-dot${isActive ? ' active' : ''}`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="team-circle-btn"
            aria-label="Next team member"
            title={members.length > 1 ? 'Next member' : 'Replay entrance animation'}
          >
            <ArrowRight size={17} />
          </button>

          <span aria-hidden="true" className="team-controls-divider" />

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="team-pause-btn"
            aria-pressed={isPaused}
          >
            {isPaused ? <Play size={14} /> : <Pause size={14} />}
            <span>{isPaused ? 'Play' : 'Pause'}</span>
          </button>
        </div>

        <div className="team-counter">
          <span>{formatIndex(safeIndex + 1)}</span>
          <span className="team-counter-sep">/</span>
          <span className="team-counter-total">{formatIndex(members.length)}</span>
        </div>
      </div>

      {/* Optional Add Member Modal */}
      {showAddModal && (
        <div className="team-modal-backdrop" role="dialog" aria-modal="true" aria-label="Add team member">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="glass-card-strong team-modal-card"
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Add Team Member</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="team-circle-btn"
                style={{ width: 34, height: 34 }}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddMember} style={{ display: 'grid', gap: 14 }}>
              <label className="team-upload-picker">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoPick}
                  style={{ display: 'none' }}
                />
                {draft.photoUrl ? (
                  <img
                    src={draft.photoUrl}
                    alt="Preview"
                    style={{ width: 56, height: 56, borderRadius: 14, objectFit: 'cover' }}
                  />
                ) : (
                  <span className="icon-circle-badge" style={{ width: 46, height: 46 }}>
                    <Camera size={18} />
                  </span>
                )}
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--navy-text)' }}>
                    {draft.photoUrl ? 'Change Photo' : 'Upload Member Photo'}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Portrait or square image
                  </div>
                </div>
              </label>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>
                  Full Name
                </label>
                <input
                  className="field-input"
                  placeholder="e.g. Sania Shaik"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>
                  Role & Organization
                </label>
                <input
                  className="field-input"
                  placeholder="e.g. Developer · Shaivika Groups"
                  value={draft.role}
                  onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>
                  Short Description (optional)
                </label>
                <textarea
                  className="field-textarea"
                  style={{ minHeight: 84 }}
                  placeholder="Brief bio or welcome note..."
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                />
              </div>

              {formError && (
                <p style={{ color: 'var(--status-error-text)', fontSize: '0.84rem', fontWeight: 600 }}>
                  {formError}
                </p>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-outline-pill"
                  style={{ padding: '9px 18px', fontSize: '0.86rem' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary-pill"
                  style={{ padding: '9px 22px', fontSize: '0.86rem' }}
                >
                  Add to Spotlight
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      <style>{`
        .team-spotlight-wrapper {
          position: relative;
          overflow: hidden;
          margin-top: 26px;
          margin-bottom: 30px;
          padding: 26px 34px 28px;
          border-radius: 30px;
          border: 1px solid var(--glass-border-blue);
        }
        .team-spotlight-aura-right {
          position: absolute;
          top: -70px;
          right: -40px;
          width: 420px;
          height: 420px;
          border-radius: 50%;
          pointer-events: none;
          background: radial-gradient(
            circle,
            ${isDark ? 'rgba(56, 189, 248, 0.18)' : 'rgba(44, 199, 255, 0.2)'} 0%,
            ${isDark ? 'rgba(37, 99, 235, 0.08)' : 'rgba(20, 110, 245, 0.06)'} 48%,
            transparent 72%
          );
          filter: blur(26px);
          z-index: 0;
        }
        .team-spotlight-aura-left {
          position: absolute;
          bottom: -80px;
          left: -40px;
          width: 360px;
          height: 360px;
          border-radius: 50%;
          pointer-events: none;
          background: radial-gradient(
            circle,
            ${isDark ? 'rgba(99, 102, 241, 0.16)' : 'rgba(20, 110, 245, 0.13)'} 0%,
            transparent 70%
          );
          filter: blur(30px);
          z-index: 0;
        }
        .team-spotlight-topbar {
          position: relative;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 10px;
        }
        .team-spotlight-grid {
          position: relative;
          z-index: 2;
          display: grid;
          grid-template-columns: 0.92fr 1.08fr;
          align-items: center;
          gap: 36px;
          padding: 12px 0 8px;
        }
        .team-portrait-stage {
          position: relative;
          min-height: 460px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px 0 12px;
        }
        .team-orbital-wrap {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          z-index: 1;
        }
        .team-orbital-svg {
          width: 100%;
          max-width: 440px;
          height: auto;
        }
        .team-orb {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          z-index: 3;
          background: ${
            isDark
              ? 'radial-gradient(circle, #67e8f9 0%, #38bdf8 55%, #1d4ed8 100%)'
              : 'radial-gradient(circle, #8ae3ff 0%, #2cc7ff 55%, #146ef5 100%)'
          };
          box-shadow: ${
            isDark
              ? '0 0 18px rgba(56, 189, 248, 0.85)'
              : '0 0 16px rgba(20, 110, 245, 0.55)'
          };
        }
        .team-orb-1 {
          width: 11px;
          height: 11px;
          top: 16%;
          left: 14%;
        }
        .team-orb-2 {
          width: 8px;
          height: 8px;
          top: 32%;
          right: 11%;
        }
        .team-orb-3 {
          width: 7px;
          height: 7px;
          bottom: 24%;
          left: 10%;
        }
        .team-portrait-motion-group {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .team-portrait-float-wrap {
          position: relative;
          z-index: 3;
          cursor: pointer;
        }
        .team-portrait-ring {
          padding: 4px;
          border-radius: 22px;
          background: ${
            isDark
              ? 'linear-gradient(145deg, rgba(103, 232, 249, 0.88), rgba(56, 189, 248, 0.38), rgba(129, 140, 248, 0.8))'
              : 'linear-gradient(145deg, rgba(44, 199, 255, 0.9), rgba(20, 110, 245, 0.45), rgba(14, 84, 216, 0.85))'
          };
          box-shadow: ${
            isDark
              ? '0 22px 54px rgba(14, 165, 233, 0.34), 0 0 36px rgba(56, 189, 248, 0.22)'
              : '0 22px 48px rgba(20, 110, 245, 0.22), 0 0 28px rgba(44, 199, 255, 0.18)'
          };
        }
        .team-portrait-frame {
          position: relative;
          border-radius: 18px;
          overflow: hidden;
          background: var(--surface-subtle-solid);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .team-portrait-img {
          width: auto;
          height: auto;
          max-width: 240px;
          max-height: 430px;
          object-fit: contain;
          display: block;
        }
        .team-portrait-sheen {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            115deg,
            transparent 25%,
            rgba(255, 255, 255, 0.26) 48%,
            transparent 68%
          );
          transform: translateX(-120%);
          animation: teamSheenSweep 5.8s ease-in-out infinite;
          pointer-events: none;
        }
        @keyframes teamSheenSweep {
          0%, 55% {
            transform: translateX(-130%);
          }
          85%, 100% {
            transform: translateX(130%);
          }
        }
        .team-pedestal-shadow {
          width: 170px;
          height: 18px;
          margin-top: 8px;
          border-radius: 50%;
          background: radial-gradient(
            ellipse at center,
            ${isDark ? 'rgba(56, 189, 248, 0.52)' : 'rgba(14, 79, 214, 0.34)'} 0%,
            transparent 72%
          );
          filter: blur(6px);
          z-index: 2;
        }
        .team-pedestal-disc {
          position: relative;
          width: 290px;
          height: 46px;
          margin-top: -12px;
          border-radius: 50%;
          background: ${
            isDark
              ? 'radial-gradient(ellipse at 50% 42%, rgba(56, 189, 248, 0.26) 0%, rgba(15, 42, 98, 0.85) 68%, rgba(7, 22, 58, 0.95) 100%)'
              : 'radial-gradient(ellipse at 50% 40%, #ffffff 0%, #e7f2ff 56%, #c6e0ff 100%)'
          };
          border: 1.5px solid ${isDark ? 'rgba(103, 232, 249, 0.65)' : 'rgba(20, 110, 245, 0.45)'};
          box-shadow: ${
            isDark
              ? '0 14px 36px rgba(14, 165, 233, 0.32), inset 0 2px 10px rgba(186, 230, 253, 0.26)'
              : '0 12px 28px rgba(20, 110, 245, 0.18), inset 0 2px 8px rgba(255, 255, 255, 0.9)'
          };
          z-index: 1;
        }
        .team-pedestal-inner-ring {
          position: absolute;
          inset: 5px 14px;
          border-radius: 50%;
          border: 1px solid ${isDark ? 'rgba(125, 211, 252, 0.3)' : 'rgba(20, 110, 245, 0.22)'};
        }
        .team-info-stage {
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .team-eyebrow-row {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }
        .team-eyebrow-line {
          width: 34px;
          height: 2px;
          border-radius: 999px;
          background: var(--btn-primary-gradient);
        }
        .team-eyebrow-text {
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--blue-primary);
        }
        .team-member-name {
          font-size: clamp(1.65rem, 3.8vw, 2.95rem);
          font-weight: 800;
          line-height: 1.08;
          color: var(--navy-text);
          letter-spacing: -0.03em;
        }
        .team-member-role {
          margin-top: 8px;
          margin-bottom: 24px;
          font-size: clamp(0.95rem, 1.5vw, 1.06rem);
          font-weight: 700;
          color: var(--blue-primary);
        }
        .team-desc-card {
          position: relative;
          display: flex;
          align-items: flex-start;
          gap: 14px;
          padding: 26px 28px;
          border-radius: 4px 24px 24px 24px;
          background: ${
            isDark
              ? 'linear-gradient(145deg, rgba(12, 31, 74, 0.88) 0%, rgba(8, 22, 54, 0.94) 100%)'
              : 'linear-gradient(145deg, rgba(255, 255, 255, 0.95) 0%, rgba(242, 248, 255, 0.9) 100%)'
          };
          border: 1px solid var(--glass-border-blue);
          box-shadow: var(--shadow-card);
          max-width: 540px;
          transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
        }
        .team-desc-card:hover {
          border-color: var(--blue-primary);
          box-shadow: var(--shadow-card-hover);
        }
        .team-wave-hand {
          display: inline-flex;
          font-size: 1.4rem;
          line-height: 1.2;
          transform-origin: 70% 70%;
          flex-shrink: 0;
          margin-top: 2px;
        }
        .team-desc-text {
          font-size: 1rem;
          line-height: 1.7;
          color: var(--text-secondary);
        }
        .team-controls-wrap {
          position: relative;
          z-index: 2;
          margin-top: 22px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        .team-controls-row {
          display: inline-flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
          justify-content: center;
        }
        .team-circle-btn {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          border: 1px solid var(--glass-border-blue);
          background: var(--surface-pill-btn);
          color: var(--navy-text);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: var(--shadow-pill);
          transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease, color 0.2s ease;
        }
        .team-circle-btn:hover {
          transform: translateY(-2px);
          border-color: var(--blue-primary);
          background: var(--surface-pill-hover);
          color: var(--blue-primary);
        }
        .team-dots-row {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 0 4px;
        }
        .team-dot {
          width: 8px;
          height: 8px;
          padding: 0;
          border: none;
          border-radius: 999px;
          background: ${isDark ? 'rgba(148, 163, 184, 0.4)' : 'rgba(104, 127, 163, 0.35)'};
          cursor: pointer;
          transition: width 0.28s ease, background 0.28s ease, box-shadow 0.28s ease;
        }
        .team-dot.active {
          width: 28px;
          background: var(--btn-primary-gradient);
          box-shadow: 0 0 12px rgba(20, 110, 245, 0.45);
        }
        .team-controls-divider {
          width: 1px;
          height: 24px;
          background: var(--glass-border-blue);
        }
        .team-pause-btn {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 9px 18px;
          border-radius: 999px;
          border: 1px solid var(--glass-border-blue);
          background: var(--surface-pill-btn);
          color: var(--navy-text);
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          box-shadow: var(--shadow-pill);
          transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease;
        }
        .team-pause-btn:hover {
          transform: translateY(-1px);
          border-color: var(--blue-primary);
          background: var(--surface-pill-hover);
        }
        .team-counter {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 0.82rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: var(--navy-text);
          font-variant-numeric: tabular-nums;
        }
        .team-counter-sep,
        .team-counter-total {
          color: var(--text-muted);
          font-weight: 600;
        }
        .team-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 120;
          background: rgba(2, 8, 24, 0.56);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .team-modal-card {
          width: 100%;
          max-width: 460px;
          padding: clamp(20px, 4vw, 26px);
          max-height: 92dvh;
          overflow-y: auto;
        }
        .team-upload-picker {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px 14px;
          border-radius: 16px;
          border: 1.5px dashed var(--glass-border-blue);
          background: var(--surface-subtle);
          cursor: pointer;
          transition: border-color 0.2s ease;
        }
        .team-upload-picker:hover {
          border-color: var(--blue-primary);
        }
        @media (max-width: 900px) {
          .team-spotlight-wrapper {
            padding: 22px 20px 24px;
          }
          .team-spotlight-grid {
            grid-template-columns: 1fr;
            gap: 24px;
            text-align: center;
          }
          .team-portrait-stage {
            min-height: 390px;
          }
          .team-portrait-img {
            max-width: 205px;
            max-height: 365px;
          }
          .team-pedestal-disc {
            width: 256px;
            height: 40px;
          }
          .team-eyebrow-row {
            justify-content: center;
          }
          .team-desc-card {
            margin: 0 auto;
            text-align: left;
            padding: 20px 22px;
          }
        }
        @media (max-width: 540px) {
          .team-spotlight-wrapper {
            padding: 18px 14px 22px;
            border-radius: 22px;
          }
          .team-portrait-stage {
            min-height: 330px;
            padding: 10px 0 6px;
          }
          .team-orbital-svg {
            max-width: 310px;
          }
          .team-portrait-img {
            max-width: 182px;
            max-height: 315px;
          }
          .team-pedestal-disc {
            width: 220px;
            height: 34px;
          }
          .team-member-role {
            margin-bottom: 16px;
          }
          .team-desc-card {
            padding: 16px 16px;
            gap: 10px;
          }
          .team-desc-text {
            font-size: 0.92rem;
            line-height: 1.6;
          }
          .team-controls-row {
            gap: 10px;
          }
        }
      `}</style>
    </div>
  );
}
