import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, Shield, Server, Sun, Moon } from 'lucide-react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { apiRequest } from '../lib/api';

export function SettingsPage() {
  const { profile, updatePassword, refreshProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [communityAlerts, setCommunityAlerts] = useState(true);
  const [newPassword, setNewPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [health, setHealth] = useState(null);

  useEffect(() => {
    if (profile) {
      setEmailUpdates(profile.notification_email_updates !== false);
      setCommunityAlerts(profile.notification_community_alerts !== false);
    }
    apiRequest('/api/health')
      .then(setHealth)
      .catch(() => {});
  }, [profile]);

  async function savePreferences(e) {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    try {
      await apiRequest('/api/profile/me', {
        method: 'PATCH',
        body: {
          notification_email_updates: emailUpdates,
          notification_community_alerts: communityAlerts,
        },
        requireAuthToken: true,
      });
      await refreshProfile();
      setStatusMsg('Notification preferences updated.');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handlePasswordUpdate(e) {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    try {
      await updatePassword(newPassword);
      setNewPassword('');
      setStatusMsg('Password updated successfully.');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <DashboardLayout title="Settings" subtitle="Account security, preferences, and connection diagnostics">
      <div style={{ display: 'grid', gap: 20, maxWidth: 760 }}>
        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', borderRadius: 12, background: 'var(--status-error-bg)', color: 'var(--status-error-text)' }}>
            <AlertCircle size={17} /> {error}
          </div>
        )}
        {statusMsg && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', borderRadius: 12, background: 'var(--status-success-bg)', color: 'var(--status-success-text)' }}>
            <CheckCircle2 size={17} /> {statusMsg}
          </div>
        )}

        <div className="glass-card-strong" style={{ padding: 'clamp(18px, 3vw, 24px)', display: 'grid', gap: 14 }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Appearance</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Switch between Shaivika Sky Light Mode and Midnight AI Dark Mode.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={theme === 'light' ? 'btn-primary-pill' : 'btn-outline-pill'}
            >
              <Sun size={16} /> Light Mode
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={theme === 'dark' ? 'btn-primary-pill' : 'btn-outline-pill'}
            >
              <Moon size={16} /> Dark Mode
            </button>
          </div>
        </div>

        <form onSubmit={savePreferences} className="glass-card-strong" style={{ padding: 'clamp(18px, 3vw, 24px)', display: 'grid', gap: 14 }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Notification Preferences</h2>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <input type="checkbox" checked={emailUpdates} onChange={(e) => setEmailUpdates(e.target.checked)} />
            <span>Receive email updates on idea review progress</span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <input type="checkbox" checked={communityAlerts} onChange={(e) => setCommunityAlerts(e.target.checked)} />
            <span>Receive community connection and event alerts</span>
          </label>
          <div>
            <button type="submit" className="btn-primary-pill">Save Preferences</button>
          </div>
        </form>

        <form onSubmit={handlePasswordUpdate} className="glass-card-strong" style={{ padding: 'clamp(18px, 3vw, 24px)', display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={18} color="var(--blue-primary)" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Security &amp; Password</h2>
          </div>
          <input
            type="password"
            className="field-input"
            placeholder="Enter new password (min 8 chars)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <div>
            <button type="submit" className="btn-outline-pill">Update Password</button>
          </div>
        </form>

        {health && (
          <div className="glass-card" style={{ padding: '20px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Server size={18} color="var(--blue-primary)" />
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Backend &amp; Firebase Status</h3>
            </div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', display: 'grid', gap: 4 }}>
              <div>API Service: <strong>{health.ok ? 'Online' : 'Offline'}</strong></div>
              <div>Firebase Configured: <strong>{health.firebaseConfigured ? 'Yes' : 'Pending'}</strong></div>
              <div>Firestore Connected: <strong>{health.databaseConnected ? 'Connected' : 'Pending'}</strong></div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
