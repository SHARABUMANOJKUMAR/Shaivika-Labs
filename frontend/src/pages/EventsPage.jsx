import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, MapPin, User, CheckCircle2 } from 'lucide-react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { EmptyState } from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

export function EventsPage({ insideDashboard = false }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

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

  async function toggleRegistration(ev) {
    if (!user) {
      navigate('/dig-in', { state: { from: '/events' } });
      return;
    }

    setBusyId(ev.id);
    try {
      if (ev.isRegistered) {
        await apiRequest(`/api/events/${ev.id}/register`, { method: 'DELETE', requireAuthToken: true });
      } else {
        await apiRequest(`/api/events/${ev.id}/register`, { method: 'POST', requireAuthToken: true });
      }
      setEvents((prev) =>
        prev.map((item) => (item.id === ev.id ? { ...item, isRegistered: !item.isRegistered } : item))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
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
        <div className="glass-card" style={{ padding: '14px 18px', marginBottom: 20, color: 'var(--surface-warn-text)', background: 'var(--surface-warn-bg)', borderColor: 'var(--surface-warn-border)' }}>
          {error}
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading events...</p>
      ) : events.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No Upcoming Events Scheduled"
          description="Events added to the Firebase Firestore events collection will appear here with instant member RSVP registration."
          ctaLabel="Explore Community"
          ctaTo="/community"
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: 20 }}>
          {events.map((ev) => (
            <div key={ev.id} className="glass-card-strong" style={{ padding: 'clamp(18px, 3vw, 24px)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="eyebrow-pill" style={{ fontSize: '0.75rem', padding: '4px 10px' }}>
                  {ev.category}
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
                {ev.speaker_name && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <User size={14} /> {ev.speaker_name}
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={busyId === ev.id || !ev.registration_open}
                onClick={() => toggleRegistration(ev)}
                className={ev.isRegistered ? 'btn-outline-pill' : 'btn-primary-pill'}
                style={{ marginTop: 8, width: '100%' }}
              >
                {ev.isRegistered ? (
                  <>
                    <CheckCircle2 size={16} /> Registered (Click to Cancel)
                  </>
                ) : ev.registration_open ? (
                  'Register Now'
                ) : (
                  'Registration Closed'
                )}
              </button>
            </div>
          ))}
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
