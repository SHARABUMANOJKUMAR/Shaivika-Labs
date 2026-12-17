import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpen, Search, ExternalLink, Clock } from 'lucide-react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { EmptyState } from '../components/common/EmptyState';
import { apiRequest } from '../lib/api';

const DOMAINS = ['All', 'AI & Machine Learning', 'Education', 'Healthcare', 'Business', 'Agriculture'];
const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export function LearningPage({ insideDashboard = false }) {
  const [searchParams] = useSearchParams();
  const [domain, setDomain] = useState(searchParams.get('domain') || 'All');
  const [level, setLevel] = useState('All');
  const [search, setSearch] = useState('');
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      const params = new URLSearchParams();
      if (domain !== 'All') params.set('domain', domain);
      if (level !== 'All') params.set('level', level);
      if (search.trim()) params.set('search', search.trim());

      apiRequest(`/api/learning?${params.toString()}`)
        .then((res) => {
          if (!active) return;
          setResources(res.resources || []);
          setError('');
        })
        .catch((err) => {
          if (!active) return;
          setError(err.message);
          setResources([]);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [domain, level, search]);

  const content = (
    <div className={insideDashboard ? '' : 'container'}>
      {!insideDashboard && (
        <div style={{ marginBottom: 24 }}>
          <span className="eyebrow-pill" style={{ marginBottom: 10 }}>
            Learning Hub
          </span>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3.6vw, 2.9rem)', fontWeight: 800, marginBottom: 8 }}>
            Explore AI Learning Paths
          </h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 560 }}>
            Structured resources, guides, and research tracks published in the Shaivika Labs ecosystem.
          </p>
        </div>
      )}

      <div
        className="glass-card"
        style={{
          padding: '18px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 24,
        }}
      >
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search
            size={17}
            color="var(--text-muted)"
            style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            className="field-input"
            placeholder="Search learning paths..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 40 }}
          />
        </div>

        <select className="field-select" style={{ flex: '1 1 180px', minWidth: 0 }} value={domain} onChange={(e) => setDomain(e.target.value)}>
          {DOMAINS.map((d) => (
            <option key={d} value={d}>
              {d === 'All' ? 'All Domains' : d}
            </option>
          ))}
        </select>

        <select className="field-select" style={{ flex: '1 1 150px', minWidth: 0 }} value={level} onChange={(e) => setLevel(e.target.value)}>
          {LEVELS.map((l) => (
            <option key={l} value={l}>
              {l === 'All' ? 'All Levels' : l}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="glass-card" style={{ padding: '14px 18px', marginBottom: 20, color: 'var(--surface-warn-text)', background: 'var(--surface-warn-bg)', borderColor: 'var(--surface-warn-border)' }}>
          {error}
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading learning resources...</p>
      ) : resources.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No Learning Resources Published Yet"
          description="Published paths from your Firebase Firestore learning_resources collection will appear here automatically."
          ctaLabel="Submit an Idea"
          ctaTo="/innovation"
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 270px), 1fr))', gap: 20 }}>
          {resources.map((item) => (
            <div key={item.id} className="glass-card-strong" style={{ padding: 'clamp(18px, 3vw, 24px)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="eyebrow-pill" style={{ fontSize: '0.75rem', padding: '4px 10px' }}>
                  {item.domain}
                </span>
                <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--blue-primary)' }}>
                  {item.level}
                </span>
              </div>
              <h3 style={{ fontSize: '1.12rem', fontWeight: 700 }}>{item.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', flex: 1 }}>{item.description}</p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Clock size={14} /> {item.duration_label || item.resource_type}
                </span>
                {item.resource_url && (
                  <a
                    href={item.resource_url}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: 'var(--blue-primary)', fontWeight: 600, fontSize: '0.86rem', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  >
                    Open <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (insideDashboard) {
    return (
      <DashboardLayout title="Learning Hub" subtitle="Curated AI learning paths and guides">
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
