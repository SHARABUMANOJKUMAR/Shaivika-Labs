import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FileText, Calendar, Eye, Users, ExternalLink } from 'lucide-react';

export function IdeaDetailModal({ idea, onClose }) {
  return (
    <AnimatePresence>
      {idea && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 95,
            background: 'rgba(6, 23, 58, 0.56)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card-strong modal-card-pad"
            style={{
              width: '100%',
              maxWidth: 620,
              position: 'relative',
              maxHeight: '92dvh',
              overflowY: 'auto',
            }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close idea details"
              style={{
                position: 'absolute',
                top: 18,
                right: 18,
                width: 36,
                height: 36,
                borderRadius: '50%',
                border: '1px solid var(--glass-border-blue)',
                background: 'var(--surface-subtle)',
                color: 'var(--navy-text)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
              <span className="eyebrow-pill" style={{ fontSize: '0.78rem' }}>
                {idea.submission_type}
              </span>
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 999,
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  background: 'var(--status-review-bg)',
                  color: 'var(--status-review-text)',
                }}
              >
                {idea.status}
              </span>
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 999,
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  background: 'var(--surface-subtle-solid)',
                  color: 'var(--navy-text)',
                }}
              >
                {idea.domain}
              </span>
            </div>

            <h2 style={{ fontSize: 'clamp(1.25rem, 2.8vw, 1.5rem)', marginBottom: 10 }}>{idea.title}</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: 18 }}>{idea.description}</p>

            {idea.supporting_info && (
              <div
                style={{
                  padding: '14px 16px',
                  borderRadius: 14,
                  background: 'var(--surface-subtle)',
                  border: '1px solid var(--glass-border-blue)',
                  marginBottom: 18,
                }}
              >
                <div style={{ fontWeight: 600, fontSize: '0.84rem', marginBottom: 4 }}>Supporting Details</div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{idea.supporting_info}</p>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                gap: 18,
                flexWrap: 'wrap',
                fontSize: '0.85rem',
                color: 'var(--text-muted)',
                marginBottom: 18,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={15} /> {new Date(idea.created_at).toLocaleDateString()}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Eye size={15} /> {idea.reach_count || 0} Reach
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Users size={15} /> {idea.collaborators_count || 0} Collaborators
              </span>
            </div>

            {idea.idea_files?.length > 0 && (
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 10 }}>Attached Files</div>
                <div style={{ display: 'grid', gap: 8 }}>
                  {idea.idea_files.map((file) => (
                    <a
                      key={file.id}
                      href={file.signed_url || file.file_url}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        borderRadius: 12,
                        background: 'var(--surface-tile)',
                        border: '1px solid var(--glass-border-blue)',
                        color: 'var(--blue-primary)',
                        fontWeight: 500,
                        fontSize: '0.88rem',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <FileText size={16} />
                        {file.file_name}
                      </span>
                      <ExternalLink size={15} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
