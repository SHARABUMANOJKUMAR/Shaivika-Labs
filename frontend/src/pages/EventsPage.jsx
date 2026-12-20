import React, { useState, useEffect, useCallback } from 'react';
import { CalendarDays, MapPin, User, CheckCircle2, Clock, X, AlertCircle, ArrowRight } from 'lucide-react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { EmptyState } from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

export function EventsPage({ insideDashboard = false }) {
  const { user, profile } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applyModal, setApplyModal] = useState({ open: false, event: null });
  const [applyForm, setApplyForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    organization: '',
    motivation: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [applySuccess, setApplySuccess] = useState(false);
  const [appliedIds, setAppliedIds] = useState(() => new Set());

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/events');
      setEvents(res.events || []);
      setError('');
    } catch (err) {
      setError(err.message);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  function openApplyModal(ev) {
    setApplyForm({
      full_name: profile?.full_name || user?.user_metadata?.full_name || '',
      email: user?.email || '',
      phone: '',
      organization: '',
      motivation: '',
    });
    setApplyError('');
    setApplySuccess(false);
    setApplyModal({ open: true, event: ev });
  }

  async function handleApplySubmit(e) {
    e.preventDefault();
    if (!applyModal.event) return;
    setSubmitting(true);
    setApplyError('');
    try {
      await apiRequest(`/api/events/${applyModal.event.id}/apply`, {
        method: 'POST',
        body: applyForm,
      });
      setApplySuccess(true);
      setAppliedIds((prev) => new Set([...prev, applyModal.event.id]));
      setEvents((prev) =>
        prev.map((item) =>
          item.id === applyModal.event.id ? { ...item, isRegistered: true } : item
        )
      );
    } catch (err) {
      setApplyError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const content = (
    <div className={insideDashboard ? '' : 'container'}>
      {!insideDashboard && (
        <div style={{ marginBottom: 24 }}>
          <span className="eyebrow-pill" style={{ marginBottom: 10 }}>
            Community Events
          </span>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3.6vw, 2.9rem)', fontWeight: 800, marginBottom: 8 }}>
            Workshops, Hackathons &amp; Talks
          </h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 560 }}>
            Join live sessions and collaborative build sprints across the Shaivika Labs community.
          </p>
        </div>
      )}

      {error && (
        <div
          className="glass-card"
          style={{
            padding: '14px 18px',
            marginBottom: 20,
            color: 'var(--surface-warn-text)',
            background: 'var(--surface-warn-bg)',
            borderColor: 'var(--surface-warn-border)',
          }}
        >
          {error}
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading events...</p>
      ) : events.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No Upcoming Events Scheduled"
          description="Events added to the Firebase Firestore events collection will appear here with instant candidate application."
          ctaLabel="Explore Community"
          ctaTo="/community"
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 20 }}>
          {events.map((ev) => {
            const hasApplied = ev.isRegistered || appliedIds.has(ev.id);
            return (
              <div
                key={ev.id}
                className="glass-card-strong"
                style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
              >
                {ev.banner_url && (
                  <img
                    src={ev.banner_url}
                    alt={ev.title}
                    style={{ width: '100%', height: 170, objectFit: 'cover', display: 'block' }}
                  />
                )}
                <div style={{ padding: 'clamp(18px, 3vw, 24px)', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span className="eyebrow-pill" style={{ fontSize: '0.75rem', padding: '4px 10px' }}>
                      {ev.category || ev.event_type || 'Event'}
                    </span>
                    <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--blue-primary)' }}>
                      {new Date(ev.event_date).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{ev.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', flex: 1 }}>{ev.description}</p>

                  <div style={{ display: 'grid', gap: 6, fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <MapPin size={14} /> {ev.location}
                    </span>
                    {ev.registration_close_date && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Clock size={14} /> Closes: {new Date(ev.registration_close_date).toLocaleDateString()}
                      </span>
                    )}
                    {ev.speaker_name && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <User size={14} /> {ev.speaker_name}
                      </span>
                    )}
                  </div>

                  {hasApplied ? (
                    <button
                      type="button"
                      disabled
                      className="btn-outline-pill"
                      style={{ marginTop: 8, width: '100%', justifyContent: 'center' }}
                    >
                      <CheckCircle2 size={16} /> Applied
                    </button>
                  ) : ev.registration_open ? (
                    <button
                      type="button"
                      onClick={() => openApplyModal(ev)}
                      className="btn-primary-pill"
                      style={{ marginTop: 8, width: '100%', justifyContent: 'center' }}
                    >
                      Apply Now <ArrowRight size={15} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="btn-outline-pill"
                      style={{ marginTop: 8, width: '100%', justifyContent: 'center', opacity: 0.72 }}
                    >
                      Registration Closed (Closed)
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Candidate Apply Now Modal */}
      {applyModal.open && (
        <div
          onClick={() => setApplyModal({ open: false, event: null })}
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
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-card-strong modal-card-pad"
            style={{ width: '100%', maxWidth: 520, maxHeight: '90dvh', overflowY: 'auto', position: 'relative' }}
          >
            <button
              type="button"
              onClick={() => setApplyModal({ open: false, event: null })}
              aria-label="Close event application form"
              className="btn-outline-pill"
              style={{ position: 'absolute', top: 16, right: 16, padding: '6px 10px' }}
            >
              <X size={16} />
            </button>

            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: 4, paddingRight: 36 }}>
              Apply for {applyModal.event?.title}
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 18 }}>
              Fill out your details below to apply for this event.
            </p>

            {applySuccess ? (
              <div style={{ textAlign: 'center', padding: '20px 10px', display: 'grid', gap: 12, justifyItems: 'center' }}>
                <div className="icon-circle-badge" style={{ width: 58, height: 58, color: '#15803d' }}>
                  <CheckCircle2 size={28} />
                </div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Application Submitted!</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Your application for {applyModal.event?.title} has been recorded.
                </p>
                <button
                  type="button"
                  onClick={() => setApplyModal({ open: false, event: null })}
                  className="btn-primary-pill"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} style={{ display: 'grid', gap: 12 }}>
                {applyError && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: 'var(--status-error-bg)',
                      color: 'var(--status-error-text)',
                      fontSize: '0.86rem',
                    }}
                  >
                    <AlertCircle size={16} />
                    <span>{applyError}</span>
                  </div>
                )}

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>Full Name *</label>
                  <input
                    className="field-input"
                    required
                    placeholder="Your full name"
                    value={applyForm.full_name}
                    onChange={(e) => setApplyForm({ ...applyForm, full_name: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>Email Address *</label>
                  <input
                    type="email"
                    className="field-input"
                    required
                    placeholder="you@example.com"
                    value={applyForm.email}
                    onChange={(e) => setApplyForm({ ...applyForm, email: e.target.value })}
                  />
                </div>

                <div className="grid-2-col">
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>Phone (optional)</label>
                    <input
                      className="field-input"
                      placeholder="+91 ..."
                      value={applyForm.phone}
                      onChange={(e) => setApplyForm({ ...applyForm, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>College / Organization</label>
                    <input
                      className="field-input"
                      placeholder="Organization or college"
                      value={applyForm.organization}
                      onChange={(e) => setApplyForm({ ...applyForm, organization: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>Why do you want to join? (optional)</label>
                  <textarea
                    className="field-textarea"
                    style={{ minHeight: 80 }}
                    placeholder="Share your interest or skills..."
                    value={applyForm.motivation}
                    onChange={(e) => setApplyForm({ ...applyForm, motivation: e.target.value })}
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn-primary-pill" style={{ justifyContent: 'center' }}>
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );

  if (insideDashboard) {
    return (
      <DashboardLayout title="Events" subtitle="Register for upcoming labs, sprints, and showcases">
        {content}
      </DashboardLayout>
    );
  }

  return (
    <section className="page-section" style={{ background: 'var(--bg-sky-hero)', minHeight: 'calc(100vh - 150px)' }}>
      {content}
    </section>
  );
}
