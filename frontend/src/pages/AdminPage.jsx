import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  LayoutDashboard,
  UserCheck,
  Lightbulb,
  Mail,
  Calendar,
  Users,
  LogOut,
  CheckCircle2,
  Clock,
  XCircle,
  Star,
  Plus,
  Trash2,
  Camera,
  ExternalLink,
  AlertCircle,
  RefreshCw,
  Pencil,
  X,
  Eye,
} from 'lucide-react';
import { AdminOverviewCharts } from '../components/admin/AdminOverviewCharts';

const ADMIN_TOKEN_KEY = 'shaivika-admin-token';

const EMPTY_EVENT_FORM = {
  title: '',
  event_date: '',
  registration_close_date: '',
  event_type: 'Workshop',
  location: 'Online / Virtual',
  registration_url: '',
  description: '',
  bannerFile: null,
  bannerPreview: '',
  is_published: true,
};

function countWords(text) {
  return String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function toDatetimeLocal(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function adminRequest(path, { method = 'GET', body, token, isFormData = false } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });

  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('application/json') ? await res.json() : await res.text();
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'applications', label: 'Join Now Applications', icon: UserCheck },
  { id: 'ideas', label: 'Ideas', icon: Lightbulb },
  { id: 'contacts', label: 'Contact Inbox', icon: Mail },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'members', label: 'Members & Team', icon: Users },
];

export function AdminPage() {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(ADMIN_TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [adminUser, setAdminUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(Boolean(token));
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState('');

  const [overview, setOverview] = useState(null);
  const [applications, setApplications] = useState([]);
  const [ideas, setIdeas] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [events, setEvents] = useState([]);
  const [members, setMembers] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);

  const [eventForm, setEventForm] = useState(EMPTY_EVENT_FORM);
  const [editingEventId, setEditingEventId] = useState('');
  const [applicantsModal, setApplicantsModal] = useState({ open: false, event: null, list: [], loading: false });
  const [viewMember, setViewMember] = useState(null);
  const [editMember, setEditMember] = useState(null);
  const [editApp, setEditApp] = useState(null);

  const [teamForm, setTeamForm] = useState({
    name: '',
    role: '',
    description: '',
    photoFile: null,
    photoPreview: '',
  });

  const handleLogout = useCallback(() => {
    try {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
    } catch {
      // ignore
    }
    setToken('');
    setAdminUser(null);
  }, []);

  useEffect(() => {
    if (!token) {
      setCheckingSession(false);
      return;
    }
    adminRequest('/api/admin/session', { token })
      .then((res) => {
        setAdminUser(res.admin);
      })
      .catch(() => {
        handleLogout();
      })
      .finally(() => setCheckingSession(false));
  }, [token, handleLogout]);

  const loadAllAdminData = useCallback(async () => {
    if (!token || !adminUser) return;
    setLoading(true);
    setError('');
    try {
      const [ov, apps, idList, ctList, evList, memList, tmList] = await Promise.all([
        adminRequest('/api/admin/overview', { token }),
        adminRequest('/api/admin/applications', { token }),
        adminRequest('/api/admin/ideas', { token }),
        adminRequest('/api/admin/contacts', { token }),
        adminRequest('/api/admin/events', { token }),
        adminRequest('/api/admin/members', { token }),
        adminRequest('/api/admin/team-members', { token }),
      ]);
      setOverview(ov.overview);
      setApplications(apps.applications || []);
      setIdeas(idList.ideas || []);
      setContacts(ctList.contacts || []);
      setEvents(evList.events || []);
      setMembers(memList.members || []);
      setTeamMembers(tmList.teamMembers || []);
      setLastUpdated(new Date());
    } catch (err) {
      if (err.status === 401) {
        handleLogout();
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, [token, adminUser, handleLogout]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  useEffect(() => {
    if (!token || !adminUser || activeTab !== 'overview') return undefined;
    const timer = setInterval(() => {
      loadAllAdminData();
    }, 15000);
    return () => clearInterval(timer);
  }, [token, adminUser, activeTab, loadAllAdminData]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await adminRequest('/api/admin/login', {
        method: 'POST',
        body: loginForm,
      });
      try {
        localStorage.setItem(ADMIN_TOKEN_KEY, res.token);
      } catch {
        // ignore
      }
      setToken(res.token);
      setAdminUser(res.admin);
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoggingIn(false);
    }
  }

  async function updateApplicationStatus(id, status) {
    setBusyId(id);
    setError('');
    setNotice('');
    try {
      const res = await adminRequest(`/api/admin/applications/${id}`, {
        method: 'PATCH',
        token,
        body: { status },
      });
      if (res.deleted || status === 'Rejected') {
        setApplications((prev) => prev.filter((a) => a.id !== id));
        setNotice('Application rejected and removed from database and Community Members.');
      } else {
        setApplications((prev) => prev.map((a) => (a.id === id ? res.application : a)));
        setNotice(
          status === 'Approved'
            ? 'Application Approved — now visible in Community Members.'
            : `Application status updated to ${status}.`
        );
      }
      window.dispatchEvent(new CustomEvent('shaivika-community-updated'));
      const ov = await adminRequest('/api/admin/overview', { token });
      setOverview(ov.overview);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  function startEditApp(app) {
    setEditApp({
      app,
      full_name: app.full_name || '',
      email: app.email || '',
      role_interest: app.role_interest || 'Innovator',
      domain_interest: app.domain_interest || 'AI & Machine Learning',
      skills: Array.isArray(app.skills) ? app.skills.join(', ') : '',
      portfolio_url: app.portfolio_url || '',
      motivation: app.motivation || '',
      photoFile: null,
      photoPreview: app.avatar_url || '',
    });
  }

  function handleEditAppPhotoPick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setEditApp((prev) =>
        prev ? { ...prev, photoFile: file, photoPreview: String(reader.result || '') } : prev
      );
    };
    reader.readAsDataURL(file);
  }

  async function handleSaveAppEdit(e) {
    e.preventDefault();
    if (!editApp?.app) return;
    const target = editApp.app;
    setBusyId(target.id);
    setError('');
    setNotice('');
    try {
      const fd = new FormData();
      fd.append('full_name', editApp.full_name);
      fd.append('email', editApp.email);
      fd.append('role_interest', editApp.role_interest);
      fd.append('domain_interest', editApp.domain_interest);
      fd.append('skills', editApp.skills);
      fd.append('portfolio_url', editApp.portfolio_url);
      fd.append('motivation', editApp.motivation);
      if (editApp.photoFile) {
        fd.append('profile_photo', editApp.photoFile);
      }

      const res = await adminRequest(`/api/admin/applications/${target.id}`, {
        method: 'PATCH',
        token,
        body: fd,
        isFormData: true,
      });
      setApplications((prev) => prev.map((a) => (a.id === target.id ? res.application : a)));
      window.dispatchEvent(new CustomEvent('shaivika-community-updated'));
      setEditApp(null);
      setNotice('Application updated and saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function updateIdea(id, payload) {
    setBusyId(id);
    try {
      const res = await adminRequest(`/api/admin/ideas/${id}`, {
        method: 'PATCH',
        token,
        body: payload,
      });
      setIdeas((prev) => prev.map((item) => (item.id === id ? res.idea : item)));
      const ov = await adminRequest('/api/admin/overview', { token });
      setOverview(ov.overview);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function updateContactStatus(id, status) {
    setBusyId(id);
    try {
      const res = await adminRequest(`/api/admin/contacts/${id}`, {
        method: 'PATCH',
        token,
        body: { status },
      });
      setContacts((prev) => prev.map((c) => (c.id === id ? res.contact : c)));
      const ov = await adminRequest('/api/admin/overview', { token });
      setOverview(ov.overview);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  function handleEventBannerPick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setEventForm((prev) => ({
        ...prev,
        bannerFile: file,
        bannerPreview: String(reader.result || ''),
      }));
    };
    reader.readAsDataURL(file);
  }

  function startEditEvent(ev) {
    setEditingEventId(ev.id);
    setEventForm({
      title: ev.title || '',
      event_date: toDatetimeLocal(ev.event_date),
      registration_close_date: toDatetimeLocal(ev.registration_close_date),
      event_type: ev.event_type || ev.category || 'Workshop',
      location: ev.location || 'Online / Virtual',
      registration_url: ev.registration_url || '',
      description: ev.description || '',
      bannerFile: null,
      bannerPreview: ev.banner_url || '',
      is_published: ev.is_published !== false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEditEvent() {
    setEditingEventId('');
    setEventForm(EMPTY_EVENT_FORM);
  }

  async function handleSaveEvent(e) {
    e.preventDefault();
    if (countWords(eventForm.description) > 45) {
      setError('Description must be 45 words or fewer.');
      return;
    }
    setBusyId(editingEventId || 'new-event');
    setError('');
    setNotice('');
    try {
      const fd = new FormData();
      fd.append('title', eventForm.title);
      fd.append('event_date', eventForm.event_date);
      fd.append('registration_close_date', eventForm.registration_close_date || '');
      fd.append('event_type', eventForm.event_type);
      fd.append('location', eventForm.location);
      fd.append('description', eventForm.description);
      fd.append('is_published', String(eventForm.is_published));
      if (eventForm.bannerFile) {
        fd.append('banner', eventForm.bannerFile);
      }

      if (editingEventId) {
        const res = await adminRequest(`/api/admin/events/${editingEventId}`, {
          method: 'PATCH',
          token,
          body: fd,
          isFormData: true,
        });
        setEvents((prev) => prev.map((item) => (item.id === editingEventId ? res.event : item)));
        setEditingEventId('');
        setNotice('Event updated and saved to database.');
      } else {
        const res = await adminRequest('/api/admin/events', {
          method: 'POST',
          token,
          body: fd,
          isFormData: true,
        });
        setEvents((prev) => [...prev, res.event]);
        setNotice('Event added and published.');
      }

      setEventForm(EMPTY_EVENT_FORM);
      const ov = await adminRequest('/api/admin/overview', { token });
      setOverview(ov.overview);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function handleEventStatusAction(ev, registration_status) {
    setBusyId(ev.id);
    try {
      const res = await adminRequest(`/api/admin/events/${ev.id}`, {
        method: 'PATCH',
        token,
        body: { is_published: true, registration_status },
      });
      setEvents((prev) => prev.map((item) => (item.id === ev.id ? res.event : item)));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function handleDeleteEvent(id) {
    setBusyId(id);
    try {
      await adminRequest(`/api/admin/events/${id}`, { method: 'DELETE', token });
      setEvents((prev) => prev.filter((item) => item.id !== id));
      if (editingEventId === id) {
        cancelEditEvent();
      }
      const ov = await adminRequest('/api/admin/overview', { token });
      setOverview(ov.overview);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function handleShowApplicants(ev) {
    setApplicantsModal({ open: true, event: ev, list: [], loading: true });
    try {
      const res = await adminRequest(`/api/admin/events/${ev.id}/applicants`, { token });
      setApplicantsModal({ open: true, event: ev, list: res.applicants || [], loading: false });
    } catch (err) {
      setError(err.message);
      setApplicantsModal({ open: false, event: null, list: [], loading: false });
    }
  }

  async function handleToggleAdmin(member) {
    setBusyId(member.id);
    setError('');
    setNotice('');
    try {
      const res = await adminRequest(`/api/admin/members/${member.id}`, {
        method: 'PATCH',
        token,
        body: {
          is_admin: !member.is_admin,
          profile_id: member.profile_id || '',
          team_member_id: member.team_member_id || '',
        },
      });
      setMembers((prev) => prev.map((m) => (m.id === member.id ? res.member : m)));
      const ov = await adminRequest('/api/admin/overview', { token });
      setOverview(ov.overview);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  function startEditMember(member) {
    setEditMember({
      member,
      full_name: member.full_name || '',
      role: member.role || '',
      email: member.email || '',
      description: member.description || '',
      photoFile: null,
      photoPreview: member.photoUrl || '',
    });
  }

  function handleEditMemberPhotoPick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setEditMember((prev) =>
        prev ? { ...prev, photoFile: file, photoPreview: String(reader.result || '') } : prev
      );
    };
    reader.readAsDataURL(file);
  }

  async function handleSaveMemberEdit(e) {
    e.preventDefault();
    if (!editMember?.member) return;
    const target = editMember.member;
    setBusyId(target.id);
    setError('');
    setNotice('');
    try {
      const fd = new FormData();
      fd.append('full_name', editMember.full_name);
      fd.append('role', editMember.role);
      fd.append('email', editMember.email);
      fd.append('description', editMember.description);
      if (target.profile_id) fd.append('profile_id', target.profile_id);
      if (target.team_member_id) fd.append('team_member_id', target.team_member_id);
      if (editMember.photoFile) {
        fd.append('photo', editMember.photoFile);
      }

      const res = await adminRequest(`/api/admin/members/${target.id}`, {
        method: 'PATCH',
        token,
        body: fd,
        isFormData: true,
      });
      setMembers((prev) => prev.map((m) => (m.id === target.id ? res.member : m)));
      const tmList = await adminRequest('/api/admin/team-members', { token });
      setTeamMembers(tmList.teamMembers || []);
      window.dispatchEvent(new CustomEvent('shaivika-team-spotlight-updated'));
      setEditMember(null);
      setNotice('Member details updated and saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function handleDeleteMember(member) {
    setBusyId(member.id);
    setError('');
    setNotice('');
    try {
      const params = new URLSearchParams();
      if (member.profile_id) params.set('profileId', member.profile_id);
      if (member.team_member_id) params.set('teamMemberId', member.team_member_id);
      await adminRequest(`/api/admin/members/${member.id}?${params.toString()}`, {
        method: 'DELETE',
        token,
      });
      setMembers((prev) => prev.filter((m) => m.id !== member.id));
      if (member.team_member_id) {
        setTeamMembers((prev) => prev.filter((t) => t.id !== member.team_member_id));
      }
      window.dispatchEvent(new CustomEvent('shaivika-team-spotlight-updated'));
      const ov = await adminRequest('/api/admin/overview', { token });
      setOverview(ov.overview);
      setNotice('Member deleted from databases.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  function handleTeamPhotoPick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setTeamForm((prev) => ({
        ...prev,
        photoFile: file,
        photoPreview: String(reader.result || ''),
      }));
    };
    reader.readAsDataURL(file);
  }

  async function handleAddTeamMember(e) {
    e.preventDefault();
    setBusyId('new-team');
    setError('');
    try {
      const fd = new FormData();
      fd.append('name', teamForm.name);
      fd.append('role', teamForm.role);
      fd.append('description', teamForm.description);
      if (teamForm.photoFile) {
        fd.append('photo', teamForm.photoFile);
      }
      const res = await adminRequest('/api/admin/team-members', {
        method: 'POST',
        token,
        body: fd,
        isFormData: true,
      });
      setTeamMembers((prev) => [res.teamMember, ...prev]);
      setTeamForm({ name: '', role: '', description: '', photoFile: null, photoPreview: '' });
      window.dispatchEvent(new CustomEvent('shaivika-team-spotlight-updated'));
      const ov = await adminRequest('/api/admin/overview', { token });
      setOverview(ov.overview);
      setNotice('Team member added to Team Spotlight.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function handleDeleteTeamMember(id) {
    setBusyId(id);
    try {
      await adminRequest(`/api/admin/team-members/${id}`, { method: 'DELETE', token });
      setTeamMembers((prev) => prev.filter((t) => t.id !== id));
      window.dispatchEvent(new CustomEvent('shaivika-team-spotlight-updated'));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  if (checkingSession) {
    return (
      <div className="page-section" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <p style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Verifying Admin session...</p>
      </div>
    );
  }

  if (!adminUser) {
    return (
      <section
        className="page-section"
        style={{
          minHeight: '100vh',
          background: 'var(--bg-sky-hero)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
        }}
      >
        <div className="glass-card-strong" style={{ width: '100%', maxWidth: 440, padding: '32px 28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
            <span className="icon-circle-badge" style={{ width: 48, height: 48 }}>
              <ShieldCheck size={22} />
            </span>
            <div>
              <h1 style={{ fontSize: '1.45rem', fontWeight: 800 }}>Shaivika Admin</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                Sign in with admin credentials to manage the platform.
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'grid', gap: 14 }}>
            {loginError && (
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
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>
                Username
              </label>
              <input
                className="field-input"
                placeholder="Enter admin username"
                value={loginForm.username}
                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>
                Password
              </label>
              <input
                type="password"
                className="field-input"
                placeholder="Enter admin password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                required
              />
            </div>

            <button type="submit" disabled={loggingIn} className="btn-primary-pill" style={{ justifyContent: 'center', marginTop: 4 }}>
              {loggingIn ? 'Signing in...' : 'Access Admin Console'}
            </button>
          </form>

          <div style={{ marginTop: 18, textAlign: 'center' }}>
            <Link to="/" style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              ← Back to Shaivika Labs
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-sky-hero)', paddingBottom: 60 }}>
      {/* Top Bar */}
      <header
        className="glass-card"
        style={{
          borderRadius: 0,
          borderLeft: 'none',
          borderRight: 'none',
          borderTop: 'none',
          padding: '14px 24px',
          position: 'sticky',
          top: 0,
          zIndex: 40,
        }}
      >
        <div
          className="container"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="icon-circle-badge" style={{ width: 40, height: 40 }}>
              <ShieldCheck size={19} />
            </span>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.08rem', color: 'var(--navy-text)' }}>
                Shaivika Labs · Admin Console
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Signed in as {adminUser.username}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              onClick={loadAllAdminData}
              className="btn-outline-pill"
              style={{ padding: '7px 14px', fontSize: '0.82rem' }}
              disabled={loading}
            >
              <RefreshCw size={14} /> {loading ? 'Refreshing...' : 'Refresh'}
            </button>
            <Link to="/" className="btn-outline-pill" style={{ padding: '7px 14px', fontSize: '0.82rem' }}>
              Main Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn-primary-pill"
              style={{ padding: '7px 16px', fontSize: '0.82rem' }}
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="container" style={{ marginTop: 26 }}>
        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 22 }}>
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={active ? 'btn-primary-pill' : 'btn-outline-pill'}
                style={{ padding: '9px 16px', fontSize: '0.86rem' }}
              >
                <Icon size={15} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '12px 16px',
              borderRadius: 12,
              background: 'var(--status-error-bg)',
              color: 'var(--status-error-text)',
              marginBottom: 18,
              fontSize: '0.9rem',
            }}
          >
            <AlertCircle size={17} />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '12px 16px',
              borderRadius: 12,
              background: 'rgba(21, 128, 61, 0.12)',
              color: '#15803d',
              marginBottom: 18,
              fontSize: '0.9rem',
              fontWeight: 600,
            }}
          >
            <CheckCircle2 size={17} />
            <span>{notice}</span>
          </div>
        )}

        {/* 1. OVERVIEW */}
        {activeTab === 'overview' && (
          <AdminOverviewCharts
            overview={overview}
            applications={applications}
            ideas={ideas}
            contacts={contacts}
            events={events}
            members={members}
            lastUpdated={lastUpdated}
          />
        )}

        {/* 2. JOIN NOW APPLICATIONS */}
        {activeTab === 'applications' && (
          <div style={{ display: 'grid', gap: 14 }}>
            {applications.length === 0 ? (
              <div className="glass-card" style={{ padding: 28, textAlign: 'center', color: 'var(--text-secondary)' }}>
                No Join Now applications submitted yet.
              </div>
            ) : (
              applications.map((app) => (
                <div key={app.id} className="glass-card-strong" style={{ padding: 20, display: 'grid', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {app.avatar_url ? (
                        <img
                          src={app.avatar_url}
                          alt={app.full_name}
                          style={{ width: 46, height: 46, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                        />
                      ) : (
                        <span className="icon-circle-badge" style={{ width: 46, height: 46, fontWeight: 800, flexShrink: 0 }}>
                          {app.full_name?.[0]?.toUpperCase() || 'A'}
                        </span>
                      )}
                      <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{app.full_name}</h3>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          {app.email} · <strong>{app.role_interest}</strong> · {app.domain_interest}
                        </div>
                      </div>
                    </div>
                    <span className="eyebrow-pill" style={{ fontSize: '0.78rem' }}>
                      {app.status || 'Submitted'}
                    </span>
                  </div>

                  {app.motivation && (
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{app.motivation}</p>
                  )}

                  {Array.isArray(app.skills) && app.skills.length > 0 && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {app.skills.map((s) => (
                        <span key={s} className="eyebrow-pill" style={{ fontSize: '0.72rem', padding: '3px 10px' }}>
                          {s}
                        </span>
                      ))}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                    <button
                      type="button"
                      disabled={busyId === app.id}
                      onClick={() => updateApplicationStatus(app.id, 'Approved')}
                      className={app.status === 'Approved' ? 'btn-primary-pill' : 'btn-outline-pill'}
                      style={{ padding: '7px 14px', fontSize: '0.82rem' }}
                    >
                      <CheckCircle2 size={14} /> Approve
                    </button>
                    <button
                      type="button"
                      disabled={busyId === app.id}
                      onClick={() => updateApplicationStatus(app.id, 'Waitlisted')}
                      className={app.status === 'Waitlisted' ? 'btn-primary-pill' : 'btn-outline-pill'}
                      style={{ padding: '7px 14px', fontSize: '0.82rem' }}
                    >
                      <Clock size={14} /> Waitlist
                    </button>
                    <button
                      type="button"
                      disabled={busyId === app.id}
                      onClick={() => startEditApp(app)}
                      className="btn-outline-pill"
                      style={{ padding: '7px 14px', fontSize: '0.82rem' }}
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      disabled={busyId === app.id}
                      onClick={() => updateApplicationStatus(app.id, 'Rejected')}
                      className="btn-outline-pill"
                      style={{ padding: '7px 14px', fontSize: '0.82rem', color: 'var(--status-error-text)' }}
                    >
                      <XCircle size={14} /> Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Edit Join Now Application Modal */}
        {editApp && (
          <div
            onClick={() => setEditApp(null)}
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
              className="glass-card-strong"
              style={{ width: '100%', maxWidth: 560, padding: 24, maxHeight: '90dvh', overflowY: 'auto' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Edit Application</h3>
                <button type="button" onClick={() => setEditApp(null)} className="btn-outline-pill" style={{ padding: '6px 10px' }}>
                  <X size={16} />
                </button>
              </div>
              <form onSubmit={handleSaveAppEdit} style={{ display: 'grid', gap: 12 }}>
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
                  <input type="file" accept="image/*" onChange={handleEditAppPhotoPick} style={{ display: 'none' }} />
                  {editApp.photoPreview ? (
                    <img src={editApp.photoPreview} alt="Preview" style={{ width: 50, height: 50, borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <span className="icon-circle-badge" style={{ width: 44, height: 44 }}>
                      <Camera size={18} />
                    </span>
                  )}
                  <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                    {editApp.photoPreview ? 'Change Profile Photo' : 'Upload Profile Photo'}
                  </span>
                </label>

                <div className="grid-2-col">
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>Full Name *</label>
                    <input
                      className="field-input"
                      required
                      value={editApp.full_name}
                      onChange={(e) => setEditApp({ ...editApp, full_name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>Email *</label>
                    <input
                      type="email"
                      className="field-input"
                      required
                      value={editApp.email}
                      onChange={(e) => setEditApp({ ...editApp, email: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid-2-col">
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>Role Interest</label>
                    <select
                      className="field-select"
                      value={editApp.role_interest}
                      onChange={(e) => setEditApp({ ...editApp, role_interest: e.target.value })}
                    >
                      <option value="Innovator">Innovator</option>
                      <option value="Developer">Developer</option>
                      <option value="Researcher">Researcher</option>
                      <option value="Mentor">Mentor</option>
                      <option value="Learner">Learner</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>Primary Domain</label>
                    <input
                      className="field-input"
                      value={editApp.domain_interest}
                      onChange={(e) => setEditApp({ ...editApp, domain_interest: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid-2-col">
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>Skills (comma-separated)</label>
                    <input
                      className="field-input"
                      value={editApp.skills}
                      onChange={(e) => setEditApp({ ...editApp, skills: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>GitHub / Portfolio URL</label>
                    <input
                      className="field-input"
                      value={editApp.portfolio_url}
                      onChange={(e) => setEditApp({ ...editApp, portfolio_url: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>Motivation *</label>
                  <textarea
                    className="field-textarea"
                    required
                    style={{ minHeight: 80 }}
                    value={editApp.motivation}
                    onChange={(e) => setEditApp({ ...editApp, motivation: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <button type="button" onClick={() => setEditApp(null)} className="btn-outline-pill">
                    Cancel
                  </button>
                  <button type="submit" disabled={busyId === editApp.app.id} className="btn-primary-pill">
                    {busyId === editApp.app.id ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 3. IDEAS MODERATION + SHOWCASE */}
        {activeTab === 'ideas' && (
          <div style={{ display: 'grid', gap: 14 }}>
            {ideas.length === 0 ? (
              <div className="glass-card" style={{ padding: 28, textAlign: 'center', color: 'var(--text-secondary)' }}>
                No innovation ideas submitted yet.
              </div>
            ) : (
              ideas.map((idea) => (
                <div key={idea.id} className="glass-card-strong" style={{ padding: 20, display: 'grid', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>
                        {idea.title} {idea.is_featured ? '⭐' : ''}
                      </h3>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                        {idea.submission_type} · {idea.domain} · Status: <strong>{idea.status || 'Under Review'}</strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === idea.id}
                      onClick={() => updateIdea(idea.id, { is_featured: !idea.is_featured })}
                      className={idea.is_featured ? 'btn-primary-pill' : 'btn-outline-pill'}
                      style={{ padding: '7px 14px', fontSize: '0.8rem' }}
                    >
                      <Star size={14} /> {idea.is_featured ? 'Featured Showcase' : 'Showcase Best'}
                    </button>
                  </div>

                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{idea.description}</p>

                  {Array.isArray(idea.idea_files) && idea.idea_files.length > 0 && (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {idea.idea_files.map((f) => (
                        <a
                          key={f.id || f.file_url}
                          href={f.file_url}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-outline-pill"
                          style={{ padding: '5px 12px', fontSize: '0.78rem' }}
                        >
                          <ExternalLink size={13} /> {f.file_name || 'Attachment'}
                        </a>
                      ))}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                    {['Under Review', 'Approved', 'In Progress', 'Completed', 'Rejected'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={busyId === idea.id}
                        onClick={() => updateIdea(idea.id, { status: st })}
                        className={idea.status === st ? 'btn-primary-pill' : 'btn-outline-pill'}
                        style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* 4. CONTACT INBOX */}
        {activeTab === 'contacts' && (
          <div style={{ display: 'grid', gap: 14 }}>
            {contacts.length === 0 ? (
              <div className="glass-card" style={{ padding: 28, textAlign: 'center', color: 'var(--text-secondary)' }}>
                No contact messages yet.
              </div>
            ) : (
              contacts.map((c) => (
                <div key={c.id} className="glass-card-strong" style={{ padding: 20, display: 'grid', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{c.name}</h3>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{c.email}</div>
                    </div>
                    <span className="eyebrow-pill" style={{ fontSize: '0.78rem', textTransform: 'capitalize' }}>
                      {c.status || 'new'}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{c.message}</p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={() => updateContactStatus(c.id, 'read')}
                      className={c.status === 'read' ? 'btn-primary-pill' : 'btn-outline-pill'}
                      style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                    >
                      Mark Read
                    </button>
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={() => updateContactStatus(c.id, 'replied')}
                      className={c.status === 'replied' ? 'btn-primary-pill' : 'btn-outline-pill'}
                      style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                    >
                      Mark Replied
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* 5. EVENTS */}
        {activeTab === 'events' && (
          <div style={{ display: 'grid', gap: 20 }}>
            <div className="glass-card-strong" style={{ padding: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                  {editingEventId ? 'Edit Event' : 'Add & Publish Event'}
                </h3>
                {editingEventId && (
                  <button type="button" onClick={cancelEditEvent} className="btn-outline-pill" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
                    Cancel Edit
                  </button>
                )}
              </div>

              <form onSubmit={handleSaveEvent} style={{ display: 'grid', gap: 12 }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: '10px 14px',
                    borderRadius: 14,
                    border: '1px dashed var(--glass-border-blue)',
                    cursor: 'pointer',
                  }}
                >
                  <input type="file" accept="image/*" onChange={handleEventBannerPick} style={{ display: 'none' }} />
                  {eventForm.bannerPreview ? (
                    <img
                      src={eventForm.bannerPreview}
                      alt="Event cover banner preview"
                      style={{ width: 92, height: 52, borderRadius: 10, objectFit: 'cover' }}
                    />
                  ) : (
                    <span className="icon-circle-badge" style={{ width: 44, height: 44 }}>
                      <Camera size={18} />
                    </span>
                  )}
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                      {eventForm.bannerPreview ? 'Change Cover Banner Image' : 'Upload Cover Banner Image'}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      Recommended 16:9 banner image for the event card
                    </div>
                  </div>
                </label>

                <div className="grid-2-col">
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>Title *</label>
                    <input
                      className="field-input"
                      required
                      placeholder="e.g. Shaivika AI Hackathon"
                      value={eventForm.title}
                      onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>Event Date & Time *</label>
                    <input
                      type="datetime-local"
                      className="field-input"
                      required
                      value={eventForm.event_date}
                      onChange={(e) => setEventForm({ ...eventForm, event_date: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid-2-col">
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>Type</label>
                    <input
                      className="field-input"
                      value={eventForm.event_type}
                      onChange={(e) => setEventForm({ ...eventForm, event_type: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>Location</label>
                    <input
                      className="field-input"
                      value={eventForm.location}
                      onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>
                    Registration Close Date
                  </label>
                  <input
                    type="datetime-local"
                    className="field-input"
                    value={eventForm.registration_close_date}
                    onChange={(e) => setEventForm({ ...eventForm, registration_close_date: e.target.value })}
                  />
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>Description (Max 45 words)</label>
                    <span
                      style={{
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        color: countWords(eventForm.description) > 45 ? 'var(--status-error-text)' : 'var(--text-muted)',
                      }}
                    >
                      {countWords(eventForm.description)} / 45 words
                    </span>
                  </div>
                  <textarea
                    className="field-textarea"
                    style={{ minHeight: 80 }}
                    placeholder="Concise summary of the event (up to 45 words)..."
                    value={eventForm.description}
                    onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                  />
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={busyId === (editingEventId || 'new-event') || countWords(eventForm.description) > 45}
                    className="btn-primary-pill"
                  >
                    <Plus size={15} />{' '}
                    {busyId === (editingEventId || 'new-event')
                      ? 'Saving...'
                      : editingEventId
                      ? 'Save Event Changes'
                      : 'Add & Publish Event'}
                  </button>
                </div>
              </form>
            </div>

            <div style={{ display: 'grid', gap: 12 }}>
              {events.map((ev) => {
                const isClosed =
                  ev.registration_status === 'closed' ||
                  ev.registration_open === false ||
                  (ev.registration_close_date && new Date(ev.registration_close_date).getTime() < Date.now());
                return (
                  <div
                    key={ev.id}
                    className="glass-card-strong"
                    style={{ padding: 18, display: 'grid', gap: 12 }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', gap: 14, alignItems: 'center', flex: 1, minWidth: 220 }}>
                        {ev.banner_url && (
                          <img
                            src={ev.banner_url}
                            alt={ev.title}
                            style={{ width: 88, height: 54, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                          />
                        )}
                        <div>
                          <h4 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{ev.title}</h4>
                          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                            {ev.event_type || ev.category} · {ev.location} ·{' '}
                            {ev.event_date ? new Date(ev.event_date).toLocaleString() : ''}
                          </div>
                          {ev.registration_close_date && (
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              Registration closes: {new Date(ev.registration_close_date).toLocaleString()}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className="eyebrow-pill" style={{ fontSize: '0.76rem' }}>
                        {isClosed ? 'Registration Closed' : 'Published · Apply Now Active'}
                      </span>
                    </div>

                    {ev.description && (
                      <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>{ev.description}</p>
                    )}

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        disabled={busyId === ev.id}
                        onClick={() => handleEventStatusAction(ev, 'open')}
                        className={!isClosed ? 'btn-primary-pill' : 'btn-outline-pill'}
                        style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                      >
                        <CheckCircle2 size={14} /> Publish
                      </button>
                      <button
                        type="button"
                        disabled={busyId === ev.id}
                        onClick={() => handleEventStatusAction(ev, 'closed')}
                        className={isClosed ? 'btn-primary-pill' : 'btn-outline-pill'}
                        style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                      >
                        <XCircle size={14} /> Close
                      </button>
                      <button
                        type="button"
                        disabled={busyId === ev.id}
                        onClick={() => startEditEvent(ev)}
                        className="btn-outline-pill"
                        style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        disabled={busyId === ev.id}
                        onClick={() => handleShowApplicants(ev)}
                        className="btn-outline-pill"
                        style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                      >
                        <Users size={14} /> Show Applicants
                      </button>
                      <button
                        type="button"
                        disabled={busyId === ev.id}
                        onClick={() => handleDeleteEvent(ev.id)}
                        className="btn-outline-pill"
                        style={{ padding: '6px 12px', fontSize: '0.8rem', color: 'var(--status-error-text)' }}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Applicants Modal */}
        {applicantsModal.open && (
          <div
            onClick={() => setApplicantsModal({ open: false, event: null, list: [], loading: false })}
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
              className="glass-card-strong"
              style={{ width: '100%', maxWidth: 640, maxHeight: '85dvh', overflowY: 'auto', padding: 24, position: 'relative' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Event Applicants</h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {applicantsModal.event?.title} ({applicantsModal.list.length} applied)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setApplicantsModal({ open: false, event: null, list: [], loading: false })}
                  className="btn-outline-pill"
                  style={{ padding: '6px 10px' }}
                  aria-label="Close applicants modal"
                >
                  <X size={16} />
                </button>
              </div>

              {applicantsModal.loading ? (
                <p style={{ color: 'var(--text-muted)' }}>Loading applicants...</p>
              ) : applicantsModal.list.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '20px 0' }}>
                  No candidates have applied for this event yet.
                </p>
              ) : (
                <div style={{ display: 'grid', gap: 10 }}>
                  {applicantsModal.list.map((app) => (
                    <div key={app.id} className="glass-card" style={{ padding: 14, display: 'grid', gap: 4 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                        <strong>{app.full_name || 'Registered User'}</strong>
                        <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {app.created_at ? new Date(app.created_at).toLocaleString() : ''}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                        {app.email} {app.phone ? `· ${app.phone}` : ''} {app.organization ? `· ${app.organization}` : ''}
                      </div>
                      {app.motivation && (
                        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>{app.motivation}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 6. MEMBERS & TEAM SPOTLIGHT */}
        {activeTab === 'members' && (
          <div style={{ display: 'grid', gap: 22 }}>
            {/* Add Team Spotlight Member (Admin Only) */}
            <div className="glass-card-strong" style={{ padding: 22 }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 6 }}>
                Team Spotlight Members (Minds Together)
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
                Add or remove featured team members shown on the main site&apos;s Minds Together spotlight.
              </p>

              <form onSubmit={handleAddTeamMember} style={{ display: 'grid', gap: 12 }}>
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
                  <input type="file" accept="image/*" onChange={handleTeamPhotoPick} style={{ display: 'none' }} />
                  {teamForm.photoPreview ? (
                    <img src={teamForm.photoPreview} alt="Preview" style={{ width: 52, height: 52, borderRadius: 12, objectFit: 'cover' }} />
                  ) : (
                    <span className="icon-circle-badge" style={{ width: 44, height: 44 }}>
                      <Camera size={18} />
                    </span>
                  )}
                  <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                    {teamForm.photoPreview ? 'Change Team Member Photo' : 'Upload Team Member Photo'}
                  </span>
                </label>

                <div className="grid-2-col">
                  <input
                    className="field-input"
                    required
                    placeholder="Full Name *"
                    value={teamForm.name}
                    onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
                  />
                  <input
                    className="field-input"
                    required
                    placeholder="Role & Organization *"
                    value={teamForm.role}
                    onChange={(e) => setTeamForm({ ...teamForm, role: e.target.value })}
                  />
                </div>

                <textarea
                  className="field-textarea"
                  style={{ minHeight: 74 }}
                  placeholder="Short description / welcome note (optional)"
                  value={teamForm.description}
                  onChange={(e) => setTeamForm({ ...teamForm, description: e.target.value })}
                />

                <div>
                  <button type="submit" disabled={busyId === 'new-team'} className="btn-primary-pill">
                    <Plus size={15} /> {busyId === 'new-team' ? 'Adding...' : 'Add Team Member'}
                  </button>
                </div>
              </form>

              <div style={{ display: 'grid', gap: 10, marginTop: 18 }}>
                {teamMembers.length === 0 ? (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                    No Team Spotlight members added yet.
                  </p>
                ) : (
                  teamMembers.map((tm) => {
                    const asMember = {
                      id: tm.id,
                      profile_id: null,
                      team_member_id: tm.id,
                      full_name: tm.name,
                      email: tm.email || '',
                      role: tm.role,
                      description: tm.description || '',
                      photoUrl: tm.photoUrl || '',
                      is_admin: Boolean(tm.is_admin),
                      is_team_member: true,
                    };
                    return (
                      <div key={tm.id} className="glass-card" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          {tm.photoUrl ? (
                            <img src={tm.photoUrl} alt={tm.name} style={{ width: 44, height: 44, borderRadius: 12, objectFit: 'cover' }} />
                          ) : (
                            <span className="icon-circle-badge" style={{ width: 44, height: 44, fontWeight: 800 }}>
                              {tm.name?.[0]?.toUpperCase() || 'T'}
                            </span>
                          )}
                          <div>
                            <div style={{ fontWeight: 800 }}>{tm.name}</div>
                            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{tm.role}</div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            disabled={busyId === tm.id}
                            onClick={() => setViewMember(asMember)}
                            className="btn-outline-pill"
                            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                          >
                            <Eye size={14} /> View
                          </button>
                          <button
                            type="button"
                            disabled={busyId === tm.id}
                            onClick={() => startEditMember(asMember)}
                            className="btn-outline-pill"
                            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                          >
                            <Pencil size={14} /> Edit
                          </button>
                          <button
                            type="button"
                            disabled={busyId === tm.id}
                            onClick={() => handleDeleteTeamMember(tm.id)}
                            className="btn-outline-pill"
                            style={{ padding: '6px 12px', fontSize: '0.8rem', color: 'var(--status-error-text)' }}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Separate: Registered Users — Admin Access Control */}
            <div className="glass-card-strong" style={{ padding: 22 }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 6 }}>
                Registered Users — Admin Access Control
              </h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
                Manage registered user accounts, assign or revoke Admin access, view, edit, or delete.
              </p>
              {members.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No registered users or team members yet.</p>
              ) : (
                <div style={{ display: 'grid', gap: 10 }}>
                  {members.map((m) => (
                    <div key={m.id} className="glass-card" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 200 }}>
                        {m.photoUrl ? (
                          <img src={m.photoUrl} alt={m.full_name} style={{ width: 44, height: 44, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }} />
                        ) : (
                          <span className="icon-circle-badge" style={{ width: 44, height: 44, fontWeight: 800, flexShrink: 0 }}>
                            {m.full_name?.[0]?.toUpperCase() || 'M'}
                          </span>
                        )}
                        <div>
                          <div style={{ fontWeight: 800 }}>
                            {m.full_name || 'Member'} {m.is_admin ? '· Admin' : ''}
                          </div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            {m.email ? `${m.email} · ` : ''}{m.role || 'Member'}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          disabled={busyId === m.id}
                          onClick={() => handleToggleAdmin(m)}
                          className={m.is_admin ? 'btn-primary-pill' : 'btn-outline-pill'}
                          style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                        >
                          <ShieldCheck size={14} /> {m.is_admin ? 'Revoke Admin' : 'Make Admin'}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === m.id}
                          onClick={() => setViewMember(m)}
                          className="btn-outline-pill"
                          style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                        >
                          <Eye size={14} /> View
                        </button>
                        <button
                          type="button"
                          disabled={busyId === m.id}
                          onClick={() => startEditMember(m)}
                          className="btn-outline-pill"
                          style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                        >
                          <Pencil size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          disabled={busyId === m.id}
                          onClick={() => handleDeleteMember(m)}
                          className="btn-outline-pill"
                          style={{ padding: '6px 12px', fontSize: '0.8rem', color: 'var(--status-error-text)' }}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* View Member Modal */}
        {viewMember && (
          <div
            onClick={() => setViewMember(null)}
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
              className="glass-card-strong"
              style={{ width: '100%', maxWidth: 480, padding: 24, display: 'grid', gap: 12 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Member Details</h3>
                <button type="button" onClick={() => setViewMember(null)} className="btn-outline-pill" style={{ padding: '6px 10px' }}>
                  <X size={16} />
                </button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                {viewMember.photoUrl ? (
                  <img src={viewMember.photoUrl} alt={viewMember.full_name} style={{ width: 64, height: 64, borderRadius: 16, objectFit: 'cover' }} />
                ) : (
                  <span className="icon-circle-badge" style={{ width: 64, height: 64, fontSize: '1.4rem', fontWeight: 800 }}>
                    {viewMember.full_name?.[0]?.toUpperCase() || 'M'}
                  </span>
                )}
                <div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800 }}>{viewMember.full_name}</div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{viewMember.role}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{viewMember.email || 'No email'}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className="eyebrow-pill" style={{ fontSize: '0.76rem' }}>
                  {viewMember.is_admin ? 'Admin' : 'Standard Member'}
                </span>
                {viewMember.is_team_member && (
                  <span className="eyebrow-pill" style={{ fontSize: '0.76rem' }}>Team Spotlight</span>
                )}
              </div>
              {viewMember.description && (
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{viewMember.description}</p>
              )}
            </div>
          </div>
        )}

        {/* Edit Member Modal */}
        {editMember && (
          <div
            onClick={() => setEditMember(null)}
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
              className="glass-card-strong"
              style={{ width: '100%', maxWidth: 520, padding: 24, maxHeight: '90dvh', overflowY: 'auto' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Edit Member</h3>
                <button type="button" onClick={() => setEditMember(null)} className="btn-outline-pill" style={{ padding: '6px 10px' }}>
                  <X size={16} />
                </button>
              </div>
              <form onSubmit={handleSaveMemberEdit} style={{ display: 'grid', gap: 12 }}>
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
                  <input type="file" accept="image/*" onChange={handleEditMemberPhotoPick} style={{ display: 'none' }} />
                  {editMember.photoPreview ? (
                    <img src={editMember.photoPreview} alt="Preview" style={{ width: 52, height: 52, borderRadius: 12, objectFit: 'cover' }} />
                  ) : (
                    <span className="icon-circle-badge" style={{ width: 44, height: 44 }}>
                      <Camera size={18} />
                    </span>
                  )}
                  <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                    {editMember.photoPreview ? 'Change Photo' : 'Upload Photo'}
                  </span>
                </label>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>Full Name *</label>
                  <input
                    className="field-input"
                    required
                    value={editMember.full_name}
                    onChange={(e) => setEditMember({ ...editMember, full_name: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>Role / Designation *</label>
                  <input
                    className="field-input"
                    required
                    value={editMember.role}
                    onChange={(e) => setEditMember({ ...editMember, role: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>Email</label>
                  <input
                    type="email"
                    className="field-input"
                    value={editMember.email}
                    onChange={(e) => setEditMember({ ...editMember, email: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>Bio / Description</label>
                  <textarea
                    className="field-textarea"
                    style={{ minHeight: 80 }}
                    value={editMember.description}
                    onChange={(e) => setEditMember({ ...editMember, description: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <button type="button" onClick={() => setEditMember(null)} className="btn-outline-pill">
                    Cancel
                  </button>
                  <button type="submit" disabled={busyId === editMember.member.id} className="btn-primary-pill">
                    {busyId === editMember.member.id ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
