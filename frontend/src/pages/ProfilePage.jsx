import React, { useState, useEffect } from 'react';
import { Camera, CheckCircle2, AlertCircle } from 'lucide-react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { getDisplayName, getInitials } from '../lib/displayName';

export function ProfilePage() {
  const { profile, user, isPreviewSession, refreshProfile, updateLocalProfile } = useAuth();
  const [form, setForm] = useState({
    full_name: '',
    role: 'AI Enthusiast',
    category: 'Innovators',
    bio: '',
    skills: '',
    location: '',
    linkedin_url: '',
    github_url: '',
    is_public: true,
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        role: profile.role || 'AI Enthusiast',
        category: profile.category || 'Innovators',
        bio: profile.bio || '',
        skills: Array.isArray(profile.skills) ? profile.skills.join(', ') : '',
        location: profile.location || '',
        linkedin_url: profile.linkedin_url || '',
        github_url: profile.github_url || '',
        is_public: profile.is_public !== false,
      });
    }
  }, [profile]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    setError('');
    try {
      if (isPreviewSession) {
        await updateLocalProfile(form);
        setSavedMsg('Profile updated successfully.');
        return;
      }
      await apiRequest('/api/profile/me', {
        method: 'PATCH',
        body: form,
        requireAuthToken: true,
      });
      await refreshProfile();
      setSavedMsg('Profile updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleAvatarChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      if (isPreviewSession) {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('Could not read selected image.'));
          reader.readAsDataURL(file);
        });
        await updateLocalProfile({ avatar_url: dataUrl });
        setSavedMsg('Avatar updated.');
        return;
      }
      const fd = new FormData();
      fd.append('avatar', file);
      await apiRequest('/api/profile/avatar', {
        method: 'POST',
        body: fd,
        isFormData: true,
        requireAuthToken: true,
      });
      await refreshProfile();
      setSavedMsg('Avatar updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <DashboardLayout title="Profile" subtitle="Manage your public Shaivika Labs community identity">
      <div className="glass-card-strong" style={{ padding: 'clamp(18px, 3vw, 28px)', maxWidth: 780 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 24, flexWrap: 'wrap' }}>
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={form.full_name}
              style={{ width: 82, height: 82, borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--surface-avatar-ring)' }}
            />
          ) : (
            <div
              style={{
                width: 82,
                height: 82,
                borderRadius: '50%',
                background: 'var(--btn-primary-gradient)',
                color: '#fff',
                fontSize: '1.5rem',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {getInitials(form.full_name || getDisplayName(profile, user))}
            </div>
          )}

          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
              {form.full_name || getDisplayName(profile, user)}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: 8 }}>{user?.email}</p>
            <label className="btn-outline-pill" style={{ padding: '7px 14px', fontSize: '0.82rem', cursor: 'pointer' }}>
              <Camera size={14} /> {uploading ? 'Uploading...' : 'Change Photo'}
              <input type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
            </label>
          </div>
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 12, background: 'var(--status-error-bg)', color: 'var(--status-error-text)', marginBottom: 14 }}>
            <AlertCircle size={17} /> {error}
          </div>
        )}
        {savedMsg && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 12, background: 'var(--status-success-bg)', color: 'var(--status-success-text)', marginBottom: 14 }}>
            <CheckCircle2 size={17} /> {savedMsg}
          </div>
        )}

        <form onSubmit={handleSave} style={{ display: 'grid', gap: 14 }}>
          <div className="grid-2-col">
            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>Full Name</label>
              <input className="field-input" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>Professional Role</label>
              <input className="field-input" placeholder="e.g. ML Engineer" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
            </div>
          </div>

          <div className="grid-2-col">
            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>Community Category</label>
              <select className="field-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="Innovators">Innovators</option>
                <option value="Developers">Developers</option>
                <option value="Researchers">Researchers</option>
                <option value="Mentors">Mentors</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>Location</label>
              <input className="field-input" placeholder="City, Country" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>Skills (comma-separated)</label>
            <input className="field-input" placeholder="React, Python, LLMs, Computer Vision" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>Bio</label>
            <textarea className="field-textarea" placeholder="Tell the community what you are building..." value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.is_public} onChange={(e) => setForm({ ...form, is_public: e.target.checked })} />
            <span>List my profile publicly in Our Community</span>
          </label>

          <div>
            <button type="submit" disabled={saving} className="btn-primary-pill">
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
