import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  UserCheck,
  Lightbulb,
  Mail,
  Calendar,
  Users,
  Activity,
  TrendingUp,
  Layers,
} from 'lucide-react';

const PALETTE = {
  blue: '#2563eb',
  cyan: '#06b6d4',
  emerald: '#10b981',
  amber: '#f59e0b',
  rose: '#f43f5e',
  violet: '#8b5cf6',
  indigo: '#6366f1',
};

function buildLast7DaysActivity({ applications = [], ideas = [], contacts = [], events = [] }) {
  const days = [];
  const now = new Date();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    days.push({ key, label, applications: 0, ideas: 0, contacts: 0, events: 0, total: 0 });
  }

  const byKey = Object.fromEntries(days.map((d) => [d.key, d]));

  const tally = (list, field) => {
    for (const item of list) {
      if (!item?.created_at) continue;
      const key = String(item.created_at).slice(0, 10);
      if (byKey[key]) {
        byKey[key][field] += 1;
        byKey[key].total += 1;
      }
    }
  };

  tally(applications, 'applications');
  tally(ideas, 'ideas');
  tally(contacts, 'contacts');
  tally(events, 'events');

  return days;
}

function DonutChart({ segments, centerValue, centerLabel }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const size = 176;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;

  return (
    <div style={{ position: 'relative', width: size, height: size, margin: '0 auto' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(148, 163, 184, 0.18)"
          strokeWidth={strokeWidth}
        />
        {total > 0 &&
          segments.map((seg) => {
            if (seg.value <= 0) return null;
            const dash = (seg.value / total) * circumference;
            const currentOffset = offset;
            offset += dash;
            return (
              <circle
                key={seg.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-currentOffset}
                strokeLinecap="round"
              />
            );
          })}
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
        }}
      >
        <span style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--navy-text)', lineHeight: 1 }}>
          {centerValue}
        </span>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginTop: 4 }}>
          {centerLabel}
        </span>
      </div>
    </div>
  );
}

export function AdminOverviewCharts({
  overview,
  applications = [],
  ideas = [],
  contacts = [],
  events = [],
  members = [],
  lastUpdated,
}) {
  const kpiCards = [
    {
      title: 'Join Now Applications',
      value: overview?.applications?.total ?? applications.length,
      sub: `${overview?.applications?.approved ?? 0} Approved · ${overview?.applications?.submitted ?? 0} Pending`,
      icon: UserCheck,
      gradient: 'linear-gradient(135deg, #2563eb, #38bdf8)',
    },
    {
      title: 'Innovation Ideas',
      value: overview?.ideas?.total ?? ideas.length,
      sub: `${overview?.ideas?.featured ?? 0} Featured · ${overview?.ideas?.underReview ?? 0} Reviewing`,
      icon: Lightbulb,
      gradient: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
    },
    {
      title: 'Contact Inbox',
      value: overview?.contacts?.total ?? contacts.length,
      sub: `${overview?.contacts?.unread ?? 0} Unread · ${overview?.contacts?.replied ?? 0} Replied`,
      icon: Mail,
      gradient: 'linear-gradient(135deg, #06b6d4, #10b981)',
    },
    {
      title: 'Events',
      value: overview?.events?.total ?? events.length,
      sub: `${overview?.events?.published ?? 0} Published`,
      icon: Calendar,
      gradient: 'linear-gradient(135deg, #f59e0b, #f97316)',
    },
    {
      title: 'Members & Team',
      value: members.length || overview?.members?.totalProfiles || 0,
      sub: `${overview?.members?.admins ?? 0} Admins · ${overview?.members?.teamSpotlight ?? 0} Spotlight`,
      icon: Users,
      gradient: 'linear-gradient(135deg, #10b981, #14b8a6)',
    },
  ];

  const barData = [
    { label: 'Apps', value: overview?.applications?.total ?? applications.length, gradient: 'linear-gradient(180deg, #38bdf8, #2563eb)' },
    { label: 'Ideas', value: overview?.ideas?.total ?? ideas.length, gradient: 'linear-gradient(180deg, #c084fc, #7c3aed)' },
    { label: 'Inbox', value: overview?.contacts?.total ?? contacts.length, gradient: 'linear-gradient(180deg, #2dd4bf, #0d9488)' },
    { label: 'Events', value: overview?.events?.total ?? events.length, gradient: 'linear-gradient(180deg, #fbbf24, #ea580c)' },
    { label: 'Members', value: members.length || overview?.members?.totalProfiles || 0, gradient: 'linear-gradient(180deg, #34d399, #059669)' },
    { label: 'Spotlight', value: overview?.members?.teamSpotlight ?? 0, gradient: 'linear-gradient(180deg, #fb7185, #e11d48)' },
  ];
  const maxBar = Math.max(1, ...barData.map((b) => b.value));

  const appSegments = [
    { label: 'Submitted', value: overview?.applications?.submitted ?? 0, color: PALETTE.blue },
    { label: 'Approved', value: overview?.applications?.approved ?? 0, color: PALETTE.emerald },
    { label: 'Waitlisted', value: overview?.applications?.waitlisted ?? 0, color: PALETTE.amber },
    { label: 'Rejected', value: overview?.applications?.rejected ?? 0, color: PALETTE.rose },
  ];

  const timeline = useMemo(
    () => buildLast7DaysActivity({ applications, ideas, contacts, events }),
    [applications, ideas, contacts, events]
  );
  const maxDaily = Math.max(1, ...timeline.map((d) => d.total));

  const domainCounts = useMemo(() => {
    const map = {};
    for (const idea of ideas) {
      const dom = idea.domain || 'AI & Machine Learning';
      map[dom] = (map[dom] || 0) + 1;
    }
    const entries = Object.entries(map).sort((a, b) => b[1] - a[1]);
    return entries.slice(0, 5);
  }, [ideas]);
  const maxDomainCount = Math.max(1, ...domainCounts.map(([, v]) => v));

  const domainColors = [
    'linear-gradient(90deg, #2563eb, #38bdf8)',
    'linear-gradient(90deg, #8b5cf6, #ec4899)',
    'linear-gradient(90deg, #10b981, #2dd4bf)',
    'linear-gradient(90deg, #f59e0b, #f97316)',
    'linear-gradient(90deg, #6366f1, #a855f7)',
  ];

  // SVG Line / Area Coordinates for 7-day timeline
  const svgW = 520;
  const svgH = 170;
  const padX = 28;
  const padY = 20;
  const plotW = svgW - padX * 2;
  const plotH = svgH - padY * 2;

  const points = timeline.map((d, idx) => {
    const x = padX + (idx / Math.max(1, timeline.length - 1)) * plotW;
    const y = padY + plotH - (d.total / maxDaily) * plotH;
    return { ...d, x, y };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padY + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padY + plotH).toFixed(1)} Z`
      : '';

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      {/* Live Status Strip */}
      <div
        className="glass-card"
        style={{
          padding: '10px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', fontWeight: 700, color: 'var(--navy-text)' }}>
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              background: '#10b981',
              boxShadow: '0 0 10px rgba(16, 185, 129, 0.8)',
              display: 'inline-block',
            }}
          />
          Real-Time Firestore Analytics
        </div>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          Auto-syncs every 15s {lastUpdated ? `· Last updated ${lastUpdated.toLocaleTimeString()}` : ''}
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.04 }}
              className="glass-card-strong"
              style={{ padding: 18, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}
            >
              <div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                  {card.title}
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--navy-text)', margin: '4px 0' }}>
                  {card.value}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{card.sub}</div>
              </div>
              <span
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  background: card.gradient,
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 8px 18px rgba(37, 99, 235, 0.22)',
                }}
              >
                <Icon size={20} />
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Row 1: Vertical Bar Chart + Donut Pipeline */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 18 }}>
        {/* Platform Activity Bar Chart */}
        <div className="glass-card-strong" style={{ padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Activity size={17} color={PALETTE.blue} />
            <h3 style={{ fontSize: '1.06rem', fontWeight: 800 }}>Platform Data Distribution</h3>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 18 }}>
            Live record counts across all Shaivika Labs modules
          </p>

          <div
            style={{
              height: 210,
              display: 'grid',
              gridTemplateColumns: `repeat(${barData.length}, 1fr)`,
              gap: 12,
              alignItems: 'end',
              padding: '12px 8px 4px',
              borderBottom: '1px solid var(--glass-border-blue)',
            }}
          >
            {barData.map((bar) => {
              const pct = Math.max(8, Math.round((bar.value / maxBar) * 100));
              return (
                <div key={bar.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: 6 }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--navy-text)' }}>{bar.value}</span>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${bar.value === 0 ? 6 : pct}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    style={{
                      width: '100%',
                      maxWidth: 42,
                      borderRadius: '10px 10px 4px 4px',
                      background: bar.gradient,
                      boxShadow: '0 6px 14px rgba(15, 23, 42, 0.14)',
                    }}
                    title={`${bar.label}: ${bar.value}`}
                  />
                </div>
              );
            })}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${barData.length}, 1fr)`, gap: 12, marginTop: 8, textAlign: 'center' }}>
            {barData.map((bar) => (
              <span key={bar.label} style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                {bar.label}
              </span>
            ))}
          </div>
        </div>

        {/* Applications Donut Chart */}
        <div className="glass-card-strong" style={{ padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <UserCheck size={17} color={PALETTE.emerald} />
            <h3 style={{ fontSize: '1.06rem', fontWeight: 800 }}>Applications Pipeline</h3>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
            Real-time status breakdown of Join Now candidates
          </p>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', flexWrap: 'wrap', gap: 18 }}>
            <DonutChart
              segments={appSegments}
              centerValue={overview?.applications?.total ?? applications.length}
              centerLabel="Total Applied"
            />
            <div style={{ display: 'grid', gap: 10, minWidth: 160 }}>
              {appSegments.map((seg) => (
                <div key={seg.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', fontWeight: 600 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: seg.color }} />
                    {seg.label}
                  </span>
                  <span style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--navy-text)' }}>{seg.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: 7-Day Activity Area Plot + Ideas by Domain & Inbox Health */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 18 }}>
        {/* 7-Day Real-Time Activity Line/Area Plot */}
        <div className="glass-card-strong" style={{ padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <TrendingUp size={17} color={PALETTE.violet} />
            <h3 style={{ fontSize: '1.06rem', fontWeight: 800 }}>7-Day Activity Trend</h3>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
            Daily submissions across Applications, Ideas, Contacts &amp; Events
          </p>

          <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
            <defs>
              <linearGradient id="adminActivityGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.02" />
              </linearGradient>
              <linearGradient id="adminLineGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#2563eb" />
                <stop offset="50%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>

            {[0, 0.5, 1].map((frac) => {
              const y = padY + plotH * frac;
              return (
                <line
                  key={frac}
                  x1={padX}
                  y1={y}
                  x2={svgW - padX}
                  y2={y}
                  stroke="rgba(148, 163, 184, 0.22)"
                  strokeDasharray="4 4"
                />
              );
            })}

            {areaPath && <path d={areaPath} fill="url(#adminActivityGrad)" />}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke="url(#adminLineGrad)"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {points.map((p) => (
              <g key={p.key}>
                <circle cx={p.x} cy={p.y} r="5" fill="#ffffff" stroke="#6366f1" strokeWidth="2.5" />
                <text
                  x={p.x}
                  y={p.y - 10}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="currentColor"
                >
                  {p.total}
                </text>
                <text
                  x={p.x}
                  y={svgH - 2}
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="var(--text-muted)"
                >
                  {p.label}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Ideas by Domain + Contact & Events Health */}
        <div className="glass-card-strong" style={{ padding: 22, display: 'grid', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <Layers size={17} color={PALETTE.amber} />
              <h3 style={{ fontSize: '1.06rem', fontWeight: 800 }}>Ideas by Domain &amp; Inbox Health</h3>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Top innovation domains and contact response progress
            </p>
          </div>

          {domainCounts.length === 0 ? (
            <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', padding: '8px 0' }}>
              No innovation ideas submitted yet — domain bars will populate automatically.
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {domainCounts.map(([dom, count], i) => {
                const widthPct = Math.max(10, Math.round((count / maxDomainCount) * 100));
                return (
                  <div key={dom} style={{ display: 'grid', gap: 4 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700 }}>
                      <span>{dom}</span>
                      <span>{count}</span>
                    </div>
                    <div style={{ height: 8, borderRadius: 999, background: 'rgba(148, 163, 184, 0.18)', overflow: 'hidden' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${widthPct}%` }}
                        transition={{ duration: 0.45 }}
                        style={{ height: '100%', borderRadius: 999, background: domainColors[i % domainColors.length] }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Contact Inbox Segmented Bar */}
          <div style={{ paddingTop: 8, borderTop: '1px solid var(--glass-border-blue)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>
              <span>Contact Inbox Status</span>
              <span>{overview?.contacts?.total ?? contacts.length} total</span>
            </div>
            <div style={{ display: 'flex', height: 10, borderRadius: 999, overflow: 'hidden', background: 'rgba(148, 163, 184, 0.18)' }}>
              {(() => {
                const totalC = Math.max(1, overview?.contacts?.total ?? contacts.length);
                const unreadPct = ((overview?.contacts?.unread ?? 0) / totalC) * 100;
                const readPct = ((overview?.contacts?.read ?? 0) / totalC) * 100;
                const repliedPct = ((overview?.contacts?.replied ?? 0) / totalC) * 100;
                return (
                  <>
                    <div style={{ width: `${unreadPct}%`, background: PALETTE.rose }} title="Unread" />
                    <div style={{ width: `${readPct}%`, background: PALETTE.amber }} title="Read" />
                    <div style={{ width: `${repliedPct}%`, background: PALETTE.emerald }} title="Replied" />
                  </>
                );
              })()}
            </div>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 8, fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
              <span>● Unread: {overview?.contacts?.unread ?? 0}</span>
              <span>● Read: {overview?.contacts?.read ?? 0}</span>
              <span>● Replied: {overview?.contacts?.replied ?? 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
