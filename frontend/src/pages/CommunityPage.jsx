import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  Users,
  UserPlus,
  Check,
  Clock,
  FolderGit2,
} from 'lucide-react';
import communityTeamImg from '../assets/illustrations/community-team.png';
import { IllustrationFrame } from '../components/common/IllustrationFrame';
import { TeamSpotlightShowcase } from '../components/common/TeamSpotlightShowcase';
import { MemberProfileModal } from '../components/modals/MemberProfileModal';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { EmptyState } from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { getDisplayName, getInitials } from '../lib/displayName';

const CATEGORY_FILTERS = ['All', 'Innovators', 'Developers', 'Researchers', 'Mentors'];

export function CommunityPage({ insideDashboard = false }) {
  const { user, isPreviewSession } = useAuth();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category && category !== 'All') params.set('category', category);
      if (user?.id) params.set('viewerId', user.id);
      const res = await apiRequest(`/api/community?${params.toString()}`);
      const list = res.members || [];
      setMembers(list);
      setSelectedMember((prev) => (prev ? list.find((m) => m.id === prev.id) || prev : null));
    } catch (err) {
      if (err.code !== 'FIREBASE_NOT_CONFIGURED' && err.code !== 'SUPABASE_NOT_CONFIGURED') {
        setError(err.message);
      }
      setMembers([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, user?.id]);

  useEffect(() => {
    const timer = setTimeout(fetchMembers, 180);
    return () => clearTimeout(timer);
  }, [fetchMembers]);

  useEffect(() => {
    const handleCommunitySync = () => fetchMembers();
    window.addEventListener('shaivika-community-updated', handleCommunitySync);
    return () => window.removeEventListener('shaivika-community-updated', handleCommunitySync);
  }, [fetchMembers]);

  async function handleConnect(member) {
    if (!user) {
      navigate('/dig-in', { state: { from: '/minds-together' } });
      return;
    }

    setBusyId(member.id);
    try {
      if (member.connection?.direction === 'incoming' && member.connection?.status === 'pending') {
        const res = await apiRequest(`/api/community/connections/${member.connection.connectionId}`, {
          method: 'PATCH',
          body: { status: 'connected' },
          requireAuthToken: !isPreviewSession,
        });
        const updateConn = (m) =>
          m.id === member.id
            ? { ...m, connection: { ...m.connection, status: res.connection.status } }
            : m;
        setMembers((prev) => prev.map(updateConn));
        setSelectedMember((prev) => (prev ? updateConn(prev) : null));
      } else if (!member.connection) {
        const res = await apiRequest('/api/community/connections', {
          method: 'POST',
          body: { requester_id: user.id, recipient_id: member.id },
          requireAuthToken: !isPreviewSession,
        });
        const updateConn = (m) =>
          m.id === member.id
            ? {
                ...m,
                connection: {
                  connectionId: res.connection.id,
                  status: res.connection.status,
                  direction: 'outgoing',
                },
              }
            : m;
        setMembers((prev) => prev.map(updateConn));
        setSelectedMember((prev) => (prev ? updateConn(prev) : null));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const content = (
    <div className={insideDashboard ? '' : 'container'}>
      {/* Public Minds Together Hero + Spotlight vs Logged-In Dashboard Directory Bar */}
      {!insideDashboard ? (
        <>
          <div className="community-hero-grid">
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
              <h1 style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3rem)', fontWeight: 800, lineHeight: 1.12, marginBottom: 8 }}>
                Minds <br />
                Together
              </h1>
              <p style={{ fontWeight: 600, color: 'var(--navy-text)', marginBottom: 18 }}>
                Connect. Collaborate. Grow.
              </p>

              {/* Search input */}
              <div style={{ position: 'relative', maxWidth: 420 }}>
                <Search
                  size={18}
                  color="var(--text-muted)"
                  style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type="text"
                  className="field-input"
                  placeholder="Search members..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    paddingLeft: 44,
                    borderRadius: 999,
                    background: 'var(--surface-input-focus)',
                    boxShadow: 'var(--shadow-pill)',
                  }}
                />
              </div>
            </motion.div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <IllustrationFrame
                src={communityTeamImg}
                alt="Community team working together on laptops"
                maxWidth={430}
                tight
              />
            </div>
          </div>

          {/* Animated Team Spotlight Showcase (Public Minds Together only) */}
          <TeamSpotlightShowcase />
        </>
      ) : (
        <div
          className="glass-card-strong"
          style={{
            padding: '18px 22px',
            marginBottom: 22,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 400 }}>
            <Search
              size={18}
              color="var(--text-muted)"
              style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              className="field-input"
              placeholder="Search Shaivika Labs profiles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                paddingLeft: 44,
                borderRadius: 999,
                background: 'var(--surface-input-focus)',
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {CATEGORY_FILTERS.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={active ? 'btn-primary-pill' : 'btn-outline-pill'}
                  style={{ padding: '7px 14px', fontSize: '0.82rem' }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {error && (
        <div
          className="glass-card"
          style={{
            padding: '14px 18px',
            marginBottom: 20,
            background: 'var(--surface-warn-bg)',
            borderColor: 'var(--surface-warn-border)',
            color: 'var(--surface-warn-text)',
            fontSize: '0.9rem',
          }}
        >
          {error}
        </div>
      )}

      {/* Registered Members Directory (All Signed-Up Users Visible to Everyone) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 16,
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>
            {insideDashboard ? 'Shaivika Labs Members' : 'Community Members'}
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 2 }}>
            Click any profile card to view full details, skills, and links
          </p>
        </div>
        <span className="eyebrow-pill" style={{ fontSize: '0.8rem', padding: '5px 14px' }}>
          <Users size={14} /> {members.length} {members.length === 1 ? 'Profile' : 'Profiles'}
        </span>
      </div>

      {loading ? (
        <div className="community-cards-grid">
          {[1, 2, 3].map((n) => (
            <div key={n} className="glass-card" style={{ height: 170, opacity: 0.55 }} />
          ))}
        </div>
      ) : members.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Registered Members Found"
          description={
            search || category !== 'All'
              ? 'Try clearing your search or category filter to view registered community members.'
              : 'Community profiles appear here automatically as members create accounts in Shaivika Labs.'
          }
          ctaLabel={user ? 'Update Your Profile' : 'Sign Up & Join'}
          ctaTo={user ? '/dashboard/profile' : '/sign-up'}
        />
      ) : (
        <div className="community-cards-grid">
          {members.map((member) => {
            const memberName = getDisplayName(member, null) || 'Shaivika Member';
            const initials = getInitials(memberName);

            const conn = member.connection;
            const isConnected = conn?.status === 'connected';
            const isPendingOut = conn?.status === 'pending' && conn?.direction === 'outgoing';
            const isPendingIn = conn?.status === 'pending' && conn?.direction === 'incoming';

            return (
              <motion.div
                key={member.id}
                role="button"
                tabIndex={0}
                aria-label={`Open ${memberName} profile`}
                onClick={() => setSelectedMember(member)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedMember(member);
                  }
                }}
                whileHover={{ y: -4 }}
                className="glass-card-strong member-horizontal-card"
                style={{ cursor: 'pointer' }}
              >
                {/* Photo Left */}
                {member.avatar_url ? (
                  <img
                    src={member.avatar_url}
                    alt={memberName}
                    className="member-avatar-side"
                  />
                ) : (
                  <div className="member-initials-side">{initials}</div>
                )}

                {/* Role & Designation Beside Image */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>
                      {memberName}
                    </h3>
                    {member.isSelf && (
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: 999,
                          background: 'var(--blue-soft)',
                          color: 'var(--blue-primary)',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                        }}
                      >
                        You
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--blue-primary)', fontWeight: 600 }}>
                    {member.role || 'Community Member'}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
                    {member.category || 'Shaivika Labs'}
                    {member.location ? ` · ${member.location}` : ''}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '3px 10px',
                        borderRadius: 999,
                        background: 'var(--surface-subtle)',
                        color: 'var(--blue-primary)',
                        fontSize: '0.76rem',
                        fontWeight: 700,
                      }}
                    >
                      <FolderGit2 size={13} />
                      {member.projects_count || 0} Projects
                    </span>

                    {!member.isSelf && (
                      <button
                        type="button"
                        disabled={busyId === member.id || isConnected || isPendingOut}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleConnect(member);
                        }}
                        className={isConnected || isPendingIn ? 'btn-primary-pill' : 'btn-outline-pill'}
                        style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                      >
                        {isConnected ? (
                          <>
                            <Check size={13} /> Connected
                          </>
                        ) : isPendingOut ? (
                          <>
                            <Clock size={13} /> Pending
                          </>
                        ) : isPendingIn ? (
                          <>
                            <UserPlus size={13} /> Accept
                          </>
                        ) : (
                          'Connect'
                        )}
                      </button>
                    )}

                    <span
                      style={{
                        marginLeft: 'auto',
                        fontSize: '0.76rem',
                        fontWeight: 600,
                        color: 'var(--text-muted)',
                      }}
                    >
                      View Profile →
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <MemberProfileModal
        member={selectedMember}
        busy={busyId === selectedMember?.id}
        onConnect={handleConnect}
        onClose={() => setSelectedMember(null)}
      />

      <style>{`
        .community-hero-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          gap: 28px;
        }
        .community-cards-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
        }
        .member-horizontal-card {
          padding: 20px 22px;
          display: flex;
          align-items: center;
          gap: 18px;
        }
        .member-avatar-side {
          width: 82px;
          height: 82px;
          border-radius: 18px;
          object-fit: cover;
          flex-shrink: 0;
          border: 2px solid var(--surface-avatar-ring);
          box-shadow: 0 8px 20px rgba(20, 110, 245, 0.18);
        }
        .member-initials-side {
          width: 82px;
          height: 82px;
          border-radius: 18px;
          flex-shrink: 0;
          background: linear-gradient(145deg, #218bff, #0d54d4);
          color: #fff;
          font-weight: 800;
          font-size: 1.45rem;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 2px solid var(--surface-avatar-ring);
          box-shadow: 0 8px 20px rgba(20, 110, 245, 0.18);
        }
        @media (max-width: 900px) {
          .community-hero-grid,
          .community-cards-grid {
            grid-template-columns: 1fr;
          }
          .community-hero-grid {
            text-align: center;
          }
          .community-hero-grid > div:first-child > div {
            margin-left: auto;
            margin-right: auto;
          }
        }
        @media (max-width: 540px) {
          .member-horizontal-card {
            padding: 16px;
            gap: 14px;
            align-items: flex-start;
          }
          .member-avatar-side,
          .member-initials-side {
            width: 64px;
            height: 64px;
            border-radius: 15px;
            font-size: 1.2rem;
          }
        }
      `}</style>
    </div>
  );

  if (insideDashboard) {
    return (
      <DashboardLayout title="Minds Together" subtitle="Connect. Collaborate. Grow.">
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
