import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, CheckCircle2, AlertCircle, Camera } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export function ApplicationModal({ open, onClose, onSubmitted }) {
  const { user, profile } = useAuth();
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    role_interest: 'Innovator',
    domain_interest: 'AI & Machine Learning',
    custom_domain: '',
    skills: '',
    portfolio_url: '',
    motivation: '',
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (open) {
      setForm((prev) => ({
        ...prev,
        full_name: profile?.full_name || prev.full_name,
        email: user?.email || prev.email,
      }));
      setPhotoFile(null);
      setPhotoPreview('');
      setError('');
      setSuccess(false);
    }
  }, [open, profile, user]);

  function handlePhotoPick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const resolvedDomain =
      form.domain_interest === 'Others' ? form.custom_domain.trim() : form.domain_interest;
    if (!resolvedDomain) {
      setError('Please enter your custom primary domain.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('full_name', form.full_name);
      fd.append('email', form.email);
      fd.append('role_interest', form.role_interest);
      fd.append('domain_interest', resolvedDomain);
      fd.append('skills', form.skills);
      fd.append('portfolio_url', form.portfolio_url);
      fd.append('motivation', form.motivation);
      if (photoFile) {
        fd.append('profile_photo', photoFile);
      }

      const result = await apiRequest('/api/applications', {
        method: 'POST',
        body: fd,
        isFormData: true,
      });
      setSuccess(true);
      window.dispatchEvent(new CustomEvent('shaivika-community-updated'));
      onSubmitted?.(result.application);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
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
            overflowY: 'auto',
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
              maxWidth: 600,
              position: 'relative',
              maxHeight: '92dvh',
              overflowY: 'auto',
            }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close application form"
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

            <h2 style={{ fontSize: 'clamp(1.28rem, 2.8vw, 1.55rem)', marginBottom: 4, paddingRight: 38 }}>Apply to Join Shaivika Labs</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 20 }}>
              Share your background, skills, and how you want to contribute to the ecosystem.
            </p>

            {success ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '26px 14px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div className="icon-circle-badge" style={{ width: 64, height: 64, color: '#15803d' }}>
                  <CheckCircle2 size={30} />
                </div>
                <h3 style={{ fontSize: '1.25rem' }}>Application Submitted!</h3>
                <p style={{ color: 'var(--text-secondary)', maxWidth: 420 }}>
                  Your application has been saved to our database. If you are signed in, you can track its status from your Dashboard.
                </p>
                <button type="button" onClick={onClose} className="btn-primary-pill">
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
                {error && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: 'var(--status-error-bg)',
                      color: 'var(--status-error-text)',
                      fontSize: '0.88rem',
                    }}
                  >
                    <AlertCircle size={17} />
                    <span>{error}</span>
                  </div>
                )}

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 14px',
                    borderRadius: 14,
                    border: '1px dashed var(--glass-border-blue)',
                    cursor: 'pointer',
                  }}
                >
                  <input type="file" accept="image/*" onChange={handlePhotoPick} style={{ display: 'none' }} />
                  {photoPreview ? (
                    <img
                      src={photoPreview}
                      alt="Profile preview"
                      style={{ width: 50, height: 50, borderRadius: '50%', objectFit: 'cover' }}
                    />
                  ) : (
                    <span className="icon-circle-badge" style={{ width: 44, height: 44 }}>
                      <Camera size={18} />
                    </span>
                  )}
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--navy-text)' }}>
                      {photoPreview ? 'Change Profile Photo' : 'Upload Profile Photo'}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      Optional · JPG or PNG
                    </div>
                  </div>
                </label>

                <div className="grid-2-col">
                  <div>
                    <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>
                      Full Name *
                    </label>
                    <input
                      className="field-input"
                      required
                      placeholder="Your full name"
                      value={form.full_name}
                      onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      className="field-input"
                      required
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid-2-col">
                  <div>
                    <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>
                      Role Interest
                    </label>
                    <select
                      className="field-select"
                      value={form.role_interest}
                      onChange={(e) => setForm({ ...form, role_interest: e.target.value })}
                    >
                      <option value="Innovator">Innovator</option>
                      <option value="Developer">Developer</option>
                      <option value="Researcher">Researcher</option>
                      <option value="Mentor">Mentor</option>
                      <option value="Learner">Learner</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>
                      Primary Domain
                    </label>
                    <select
                      className="field-select"
                      value={form.domain_interest}
                      onChange={(e) => setForm({ ...form, domain_interest: e.target.value })}
                    >
                      <option value="AI & Machine Learning">AI & Machine Learning</option>
                      <option value="Education">Education</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Business">Business</option>
                      <option value="Agriculture">Agriculture</option>
                      <option value="Others">Others</option>
                    </select>
                  </div>
                </div>

                {form.domain_interest === 'Others' && (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>
                      Custom Primary Domain *
                    </label>
                    <input
                      className="field-input"
                      required
                      placeholder="Enter your primary domain (e.g. Robotics, Cybersecurity)"
                      value={form.custom_domain}
                      onChange={(e) => setForm({ ...form, custom_domain: e.target.value })}
                    />
                  </div>
                )}

                <div className="grid-2-col">
                  <div>
                    <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>
                      Skills (comma-separated)
                    </label>
                    <input
                      className="field-input"
                      placeholder="Python, React, PyTorch"
                      value={form.skills}
                      onChange={(e) => setForm({ ...form, skills: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>
                      GitHub / Portfolio URL
                    </label>
                    <input
                      type="url"
                      className="field-input"
                      placeholder="https://github.com/username"
                      value={form.portfolio_url}
                      onChange={(e) => setForm({ ...form, portfolio_url: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>
                    Why do you want to join Shaivika Labs? *
                  </label>
                  <textarea
                    className="field-textarea"
                    required
                    placeholder="Tell us about your interests, ideas, or what you hope to build and learn..."
                    value={form.motivation}
                    onChange={(e) => setForm({ ...form, motivation: e.target.value })}
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn-primary-pill" style={{ width: '100%' }}>
                  {submitting ? 'Submitting Application...' : 'Submit Application'}
                  {!submitting && <ArrowRight size={17} />}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
