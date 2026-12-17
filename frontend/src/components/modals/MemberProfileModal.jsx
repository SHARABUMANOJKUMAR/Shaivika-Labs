import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  X,
  MapPin,
  Calendar,
  FolderGit2,
  UserPlus,
  Check,
  Clock,
  Briefcase,
  Sparkles,
  ExternalLink,
  Pencil,
} from 'lucide-react';
import { getDisplayName, getInitials } from '../../lib/displayName';

function formatJoinedDate(iso) {
  if (!iso) return 'Shaivika Member';
  try {
    return `Joined ${new Date(iso).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    })}`;
  } catch {
    return 'Shaivika Member';
  }
}

function normalizeSafeUrl(url = '') {
  const trimmed = String(url).trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function MemberProfileModal({ member, busy, onConnect, onClose }) {
  useEffect(() => {
    if (!member) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [member, onClose]);

  const memberName = member ? getDisplayName(member, null) || 'Shaivika Member' : '';
  const initials = getInitials(memberName);
  const conn = member?.connection;
  const isConnected = conn?.status === 'connected';
  const isPendingOut = conn?.status === 'pending' && conn?.direction === 'outgoing';
  const isPendingIn = conn?.status === 'pending' && conn?.direction === 'incoming';

  const linkedinHref = normalizeSafeUrl(member?.linkedin_url);
  const githubHref = normalizeSafeUrl(member?.github_url);
  const skills = Array.isArray(member?.skills) ? member.skills.filter(Boolean) : [];

  return (
    <AnimatePresence>
      {member && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`${memberName} profile`}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 110,
            background: 'rgba(4, 15, 42, 0.58)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card-strong member-modal-sheet"
            style={{
              width: '100%',
              maxWidth: 660,
              maxHeight: '92dvh',
              overflowY: 'auto',
              overflowX: 'hidden',
              padding: 0,
              position: 'relative',
              borderRadius: 24,
            }}
          >
            {/* LinkedIn-style Shaivika Cover Banner */}
            <div
              className="member-modal-cover"
              style={{
                height: 120,
                position: 'relative',
                background:
                  'linear-gradient(125deg, #06183d 0%, #0d47a1 45%, #146ef5 75%, #2cc7ff 100%)',
              }}
            >
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundImage:
                    'radial-gradient(rgba(255, 255, 255, 0.16) 1px, transparent 1px)',
                  backgroundSize: '20px 20px',
                  opacity: 0.55,
                }}
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close profile modal"
                style={{
                  position: 'absolute',
                  top: 14,
                  right: 14,
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  background: 'rgba(4, 15, 42, 0.45)',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  backdropFilter: 'blur(6px)',
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div style={{ padding: '0 clamp(16px, 4vw, 28px) clamp(20px, 4vw, 28px)' }}>
              {/* Overlapping Avatar + Top Action */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  gap: 14,
                  flexWrap: 'wrap',
                  marginTop: -42,
                  marginBottom: 16,
                  position: 'relative',
                  zIndex: 2,
                }}
              >
                {member.avatar_url ? (
                  <img
                    src={member.avatar_url}
                    alt={memberName}
                    className="member-modal-avatar"
                    style={{
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '4px solid var(--surface-input-focus)',
                      boxShadow: '0 10px 28px rgba(20, 110, 245, 0.25)',
                      background: 'var(--surface-subtle-solid)',
                    }}
                  />
                ) : (
                  <div
                    className="member-modal-avatar"
                    style={{
                      borderRadius: '50%',
                      background: 'linear-gradient(145deg, #218bff, #0d54d4)',
                      color: '#ffffff',
                      fontSize: 'clamp(1.45rem, 3vw, 1.9rem)',
                      fontWeight: 800,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '4px solid var(--surface-input-focus)',
                      boxShadow: '0 10px 28px rgba(20, 110, 245, 0.28)',
                    }}
                  >
                    {initials}
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  {member.isSelf ? (
                    <Link
                      to="/dashboard/profile"
                      onClick={onClose}
                      className="btn-outline-pill"
                      style={{ padding: '8px 16px', fontSize: '0.84rem' }}
                    >
                      <Pencil size={14} /> Edit My Profile
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled={busy || isConnected || isPendingOut}
                      onClick={() => onConnect(member)}
                      className={isConnected || isPendingIn ? 'btn-primary-pill' : 'btn-primary-pill'}
                      style={{
                        padding: '9px 20px',
                        fontSize: '0.86rem',
                        opacity: isConnected || isPendingOut ? 0.85 : 1,
                      }}
                    >
                      {isConnected ? (
                        <>
                          <Check size={15} /> Connected
                        </>
                      ) : isPendingOut ? (
                        <>
                          <Clock size={15} /> Request Sent
                        </>
                      ) : isPendingIn ? (
                        <>
                          <UserPlus size={15} /> Accept Connection
                        </>
                      ) : (
                        <>
                          <UserPlus size={15} /> Connect
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Name, Headline & Metadata */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <h2 style={{ fontSize: 'clamp(1.32rem, 3vw, 1.65rem)', fontWeight: 800, lineHeight: 1.15 }}>
                    {memberName}
                  </h2>
                  {member.isSelf && (
                    <span className="eyebrow-pill" style={{ fontSize: '0.72rem', padding: '3px 10px' }}>
                      You
                    </span>
                  )}
                </div>

                <p
                  style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    color: 'var(--blue-primary)',
                    marginTop: 4,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 7,
                  }}
                >
                  <Briefcase size={16} />
                  <span>{member.role || 'Community Member'}</span>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>· Shaivika Labs</span>
                </p>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    flexWrap: 'wrap',
                    marginTop: 10,
                    fontSize: '0.85rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Sparkles size={14} color="var(--blue-primary)" />
                    {member.category || 'Innovators'}
                  </span>
                  {member.location && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <MapPin size={14} color="var(--blue-primary)" />
                      {member.location}
                    </span>
                  )}
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Calendar size={14} color="var(--blue-primary)" />
                    {formatJoinedDate(member.created_at)}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <FolderGit2 size={14} color="var(--blue-primary)" />
                    {member.projects_count || 0} {member.projects_count === 1 ? 'Project' : 'Projects'}
                  </span>
                </div>

                {(linkedinHref || githubHref) && (
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
                    {linkedinHref && (
                      <a
                        href={linkedinHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline-pill"
                        style={{ padding: '6px 13px', fontSize: '0.8rem' }}
                      >
                        LinkedIn <ExternalLink size={13} />
                      </a>
                    )}
                    {githubHref && (
                      <a
                        href={githubHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline-pill"
                        style={{ padding: '6px 13px', fontSize: '0.8rem' }}
                      >
                        GitHub <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* LinkedIn-style About Card */}
              <div
                style={{
                  background: 'var(--surface-subtle)',
                  border: '1px solid var(--glass-border-blue)',
                  borderRadius: 18,
                  padding: '16px 18px',
                  marginBottom: 14,
                }}
              >
                <div
                  style={{
                    fontSize: '0.86rem',
                    fontWeight: 800,
                    color: 'var(--navy-text)',
                    marginBottom: 6,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  About
                </div>
                <p
                  style={{
                    fontSize: '0.93rem',
                    lineHeight: 1.6,
                    color: member.bio ? 'var(--text-secondary)' : 'var(--text-muted)',
                  }}
                >
                  {member.bio || `${memberName} is a registered member of the Shaivika Labs community.`}
                </p>
              </div>

              {/* LinkedIn-style Skills Section */}
              <div
                style={{
                  background: 'var(--surface-subtle)',
                  border: '1px solid var(--glass-border-blue)',
                  borderRadius: 18,
                  padding: '16px 18px',
                }}
              >
                <div
                  style={{
                    fontSize: '0.86rem',
                    fontWeight: 800,
                    color: 'var(--navy-text)',
                    marginBottom: 10,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  Skills & Focus
                </div>
                {skills.length > 0 ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        style={{
                          padding: '5px 12px',
                          borderRadius: 999,
                          background: 'var(--blue-soft)',
                          border: '1px solid var(--glass-border-blue)',
                          color: 'var(--blue-primary)',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    No skills listed yet — {member.category || 'Innovators'} track.
                  </p>
                )}
              </div>
            </div>
            <style>{`
              .member-modal-avatar {
                width: 92px;
                height: 92px;
              }
              @media (max-width: 540px) {
                .member-modal-cover {
                  height: 96px !important;
                }
                .member-modal-avatar {
                  width: 76px;
                  height: 76px;
                }
              }
            `}</style>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
