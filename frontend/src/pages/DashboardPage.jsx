import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Lightbulb,
  ShieldCheck,
  Eye,
  Users,
  ArrowRight,
  Bell,
  CheckCheck,
  Clock,
  Sparkles,
} from 'lucide-react';
import dashboardLaptopImg from '../assets/illustrations/dashboard-laptop.png';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { IdeaDetailModal } from '../components/modals/IdeaDetailModal';
import { EmptyState } from '../components/common/EmptyState';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { getDisplayName } from '../lib/displayName';

export function DashboardPage() {
  const { isPreviewSession, profile, user } = useAuth();
  const displayName = getDisplayName(profile, user);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedIdea, setSelectedIdea] = useState(null);

  const loadDashboard = useCallback(async () => {
    if (isPreviewSession) {
      setData({
        summary: {
          submittedIdeasCount: 0,
          currentStatus: null,
          totalReach: 0,
          collaboratorsCount: 0,
        },
        latestIdea: null,
        ideas: [],
        notifications: [],
      });
      setError('');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/api/dashboard', { requireAuthToken: true });
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [isPreviewSession]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function markNotificationRead(id) {
    try {
      await apiRequest(`/api/notifications/${id}/read`, { method: 'PATCH', requireAuthToken: true });
      setData((prev) =>
        prev
          ? {
              ...prev,
              notifications: prev.notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
            }
          : prev
      );
    } catch {
      // ignore
    }
  }

  async function markAllRead() {
    try {
      await apiRequest('/api/notifications/read-all', { method: 'PATCH', requireAuthToken: true });
      setData((prev) =>
        prev
          ? {
              ...prev,
              notifications: prev.notifications.map((n) => ({ ...n, is_read: true })),
            }
          : prev
      );
    } catch {
      // ignore
    }
  }

  const notifications = data?.notifications || [];
  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const summary = data?.summary || {
    submittedIdeasCount: 0,
    currentStatus: null,
    totalReach: 0,
    collaboratorsCount: 0,
  };
  const latestIdea = data?.latestIdea || null;
  const ideas = data?.ideas || [];

  const kpis = [
    {
      label: summary.submittedIdeasCount === 1 ? 'Submitted Idea' : 'Submitted Ideas',
      value: loading ? '...' : String(summary.submittedIdeasCount),
      icon: Lightbulb,
      tintBg: 'rgba(20, 110, 245, 0.15)',
      tintColor: 'var(--blue-primary)',
    },
    {
      label: 'Status',
      value: loading ? '...' : summary.currentStatus || 'No Submissions',
      icon: ShieldCheck,
      tintBg: 'rgba(139, 92, 246, 0.18)',
      tintColor: '#8b5cf6',
    },
    {
      label: 'Reach',
      value: loading ? '...' : String(summary.totalReach),
      icon: Eye,
      tintBg: 'rgba(14, 165, 233, 0.18)',
      tintColor: '#0ea5e9',
    },
    {
      label: 'Collaborators',
      value: loading ? '...' : String(summary.collaboratorsCount),
      icon: Users,
      tintBg: 'rgba(99, 102, 241, 0.18)',
      tintColor: '#6366f1',
    },
  ];

  return (
    <DashboardLayout
      title="Dashboard"
      subtitle="Track your journey in Shaivika Labs"
      unreadCount={unreadCount}
    >
      {/* Animated Welcome Banner Below Dashboard Bar */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="glass-card-strong"
        style={{
          padding: 'clamp(14px, 2.5vw, 18px) clamp(16px, 3vw, 22px)',
          marginBottom: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
          flexWrap: 'wrap',
          borderColor: 'var(--glass-border-blue)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <motion.span
            aria-hidden="true"
            animate={{
              rotate: [0, -14, 14, -10, 10, 0],
              y: [0, -3, 0, -2, 0],
              scale: [1, 1.14, 1, 1.08, 1],
            }}
            transition={{
              duration: 2.1,
              repeat: Infinity,
              repeatDelay: 1.4,
              ease: 'easeInOut',
            }}
            style={{
              width: 42,
              height: 42,
              borderRadius: '50%',
              background: 'var(--surface-badge-circle)',
              border: '1px solid var(--glass-border-blue)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.35rem',
              flexShrink: 0,
              boxShadow: 'var(--shadow-pill)',
            }}
          >
            🤝
          </motion.span>
          <div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.08rem',
                fontWeight: 800,
                color: 'var(--navy-text)',
                lineHeight: 1.25,
              }}
            >
              Welcome to <span className="text-gradient-blue">Shaivika World</span>!
            </div>
            <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 2 }}>
              Glad to have you here, <strong style={{ color: 'var(--navy-text)' }}>{displayName}</strong>. Explore ideas, connect with Minds Together, and build the future.
            </div>
          </div>
        </div>
      </motion.div>

      {error && (
        <div
          className="glass-card"
          style={{
            padding: '16px 20px',
            marginBottom: 20,
            background: 'var(--surface-warn-bg)',
            borderColor: 'var(--surface-warn-border)',
            color: 'var(--surface-warn-text)',
          }}
        >
          <strong>Unable to load live dashboard data:</strong> {error}
        </div>
      )}

      {/* 4 KPI Cards Row matching 07_dashboard.png */}
      <div className="dash-kpi-grid">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              whileHover={{ y: -3 }}
              className="glass-card-strong"
              style={{
                padding: '18px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <span
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: '50%',
                  background: kpi.tintBg,
                  color: kpi.tintColor,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={21} />
              </span>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 800 }}>
                  {kpi.value}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                  {kpi.label}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Lower 2-Column Grid matching 07_dashboard.png */}
      <div className="dash-lower-grid" style={{ marginTop: 22 }}>
        {/* Left: Your Latest Idea */}
        <div className="glass-card-strong" style={{ padding: 'clamp(18px, 3vw, 24px)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Your Latest Idea</h2>
            <Link
              to="/dashboard/innovation"
              style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--blue-primary)' }}
            >
              + Submit New
            </Link>
          </div>

          {loading ? (
            <p style={{ color: 'var(--text-muted)' }}>Loading your ideas...</p>
          ) : latestIdea ? (
            <div className="latest-idea-split">
              <div style={{ maxWidth: 200, margin: '0 auto' }}>
                <img
                  src={dashboardLaptopImg}
                  alt="Analytics Laptop Illustration"
                  className="illustration-blend-tight"
                />
              </div>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 6 }}>{latestIdea.title}</h3>
                <p
                  style={{
                    color: 'var(--text-secondary)',
                    fontSize: '0.9rem',
                    marginBottom: 12,
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {latestIdea.description}
                </p>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '5px 12px',
                      borderRadius: 999,
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      background: 'var(--status-review-bg)',
                      color: 'var(--status-review-text)',
                    }}
                  >
                    <Sparkles size={13} /> {latestIdea.status}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{latestIdea.domain}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedIdea(latestIdea)}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: 'var(--blue-primary)',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    cursor: 'pointer',
                  }}
                >
                  View Details <ArrowRight size={15} />
                </button>
              </div>
            </div>
          ) : (
            <div className="latest-idea-split">
              <div style={{ maxWidth: 190, margin: '0 auto' }}>
                <img
                  src={dashboardLaptopImg}
                  alt="Analytics Laptop Illustration"
                  className="illustration-blend-tight"
                />
              </div>
              <div>
                <h3 style={{ fontSize: '1.12rem', fontWeight: 700, marginBottom: 6 }}>No Ideas Submitted Yet</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 14 }}>
                  Share an AI concept, image prototype, or research paper in the Innovation Hub to start tracking your
                  impact.
                </p>
                <Link to="/dashboard/innovation" className="btn-primary-pill" style={{ padding: '10px 20px' }}>
                  Submit Your Idea <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          )}

          {ideas.length > 1 && (
            <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid rgba(20, 110, 245, 0.12)' }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 10 }}>
                All Your Submissions ({ideas.length})
              </div>
              <div style={{ display: 'grid', gap: 8 }}>
                {ideas.slice(1).map((idea) => (
                  <button
                    key={idea.id}
                    type="button"
                    onClick={() => setSelectedIdea(idea)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: 'var(--surface-subtle)',
                      border: '1px solid var(--glass-border-blue)',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--navy-text)' }}>
                      {idea.title}
                    </span>
                    <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--blue-primary)' }}>
                      {idea.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Recent Notifications */}
        <div className="glass-card-strong" style={{ padding: 'clamp(18px, 3vw, 24px)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Recent Notifications</h2>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--blue-primary)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <CheckCheck size={14} /> Mark all read
              </button>
            )}
          </div>

          {loading ? (
            <p style={{ color: 'var(--text-muted)' }}>Loading notifications...</p>
          ) : notifications.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No Notifications"
              description="Updates on your ideas, community connections, and applications will appear here."
            />
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {notifications.map((notif) => (
                <button
                  key={notif.id}
                  type="button"
                  onClick={() => !notif.is_read && markNotificationRead(notif.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 14,
                    background: notif.is_read ? 'var(--surface-notif-read)' : 'var(--surface-notif-unread)',
                    border: notif.is_read
                      ? '1px solid var(--glass-border)'
                      : '1px solid var(--glass-border-blue)',
                    textAlign: 'left',
                    cursor: notif.is_read ? 'default' : 'pointer',
                  }}
                >
                  <span
                    className="icon-circle-badge"
                    style={{ width: 36, height: 36, flexShrink: 0 }}
                  >
                    <Bell size={16} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '0.75rem',
                        color: 'var(--text-muted)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        marginBottom: 2,
                      }}
                    >
                      <Clock size={11} />
                      {new Date(notif.created_at).toLocaleDateString()}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--navy-text)' }}>
                      {notif.title}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                      {notif.message}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <IdeaDetailModal idea={selectedIdea} onClose={() => setSelectedIdea(null)} />

      <style>{`
        .dash-kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 18px;
        }
        .dash-lower-grid {
          display: grid;
          grid-template-columns: 1.45fr 1fr;
          gap: 20px;
          align-items: start;
        }
        .latest-idea-split {
          display: grid;
          grid-template-columns: 0.85fr 1.15fr;
          align-items: center;
          gap: 20px;
        }
        @media (max-width: 1120px) {
          .dash-kpi-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .dash-lower-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 600px) {
          .dash-kpi-grid,
          .latest-idea-split {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </DashboardLayout>
  );
}
