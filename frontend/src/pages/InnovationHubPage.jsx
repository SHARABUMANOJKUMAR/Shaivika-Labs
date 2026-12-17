import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Upload, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import ideaLightbulbImg from '../assets/illustrations/idea-lightbulb.png';
import { IllustrationFrame } from '../components/common/IllustrationFrame';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

const TABS = ['Idea', 'Image Prototype', 'Research Paper'];
const DOMAINS = ['AI & Machine Learning', 'Education', 'Healthcare', 'Business', 'Agriculture', 'Other'];

export function InnovationHubPage({ insideDashboard = false }) {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialDomain = searchParams.get('domain');

  const [activeTab, setActiveTab] = useState('Idea');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [domain, setDomain] = useState(
    initialDomain && DOMAINS.includes(initialDomain) ? initialDomain : 'AI & Machine Learning'
  );
  const [supportingInfo, setSupportingInfo] = useState('');
  const [file, setFile] = useState(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedIdea, setSubmittedIdea] = useState(null);

  useEffect(() => {
    if (initialDomain && DOMAINS.includes(initialDomain)) {
      setDomain(initialDomain);
    }
  }, [initialDomain]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmittedIdea(null);

    if (!user) {
      setError('Please sign in via Dig In before submitting an idea so it links to your Dashboard.');
      return;
    }

    if ((activeTab === 'Image Prototype' || activeTab === 'Research Paper') && !file) {
      setError(`Please upload a file for your ${activeTab}.`);
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('submission_type', activeTab);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('domain', domain);
      formData.append('supporting_info', supportingInfo);
      formData.append('terms_accepted', String(termsAccepted));
      if (file) {
        formData.append('attachment', file);
      }

      const res = await apiRequest('/api/ideas', {
        method: 'POST',
        body: formData,
        isFormData: true,
        requireAuthToken: true,
      });

      setSubmittedIdea(res.idea);
      setTitle('');
      setDescription('');
      setSupportingInfo('');
      setFile(null);
      setTermsAccepted(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const content = (
    <div className={insideDashboard ? '' : 'container'}>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
        {!insideDashboard && (
          <div style={{ marginBottom: 22 }}>
            <h1 style={{ fontSize: 'clamp(2rem, 3.6vw, 2.85rem)', fontWeight: 800, marginBottom: 6 }}>
              Submit Your Idea
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.03rem' }}>
              Turn your ideas into impactful innovations.
            </p>
          </div>
        )}

        {/* Tabs matching 08_idea.png */}
        <div className="idea-tabs-row">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setActiveTab(tab);
                setError('');
                setFile(null);
              }}
              className={`idea-tab-btn${activeTab === tab ? ' active' : ''}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Main Split Card matching 08_idea.png */}
        <div className="glass-card-strong idea-split-card">
          {/* Left Illustration */}
          <div className="idea-visual-col">
            <IllustrationFrame
              src={ideaLightbulbImg}
              alt="Glowing innovation lightbulb above AI processor"
              maxWidth={370}
              withLottie
              tight
            />
          </div>

          {/* Right Form */}
          <div className="idea-form-col">
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: 14 }}>Idea Details</h2>

            {!user && (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'var(--surface-subtle)',
                  border: '1px solid var(--glass-border-blue)',
                  color: 'var(--navy-text)',
                  fontSize: '0.86rem',
                  marginBottom: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <span>Sign in to save &amp; track submissions in your Dashboard.</span>
                <Link to="/dig-in" state={{ from: '/innovation' }} className="btn-primary-pill" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
                  Dig In <ArrowRight size={13} />
                </Link>
              </div>
            )}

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
                  fontSize: '0.86rem',
                  marginBottom: 14,
                }}
              >
                <AlertCircle size={17} />
                <span>{error}</span>
              </div>
            )}

            {submittedIdea && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 10,
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'var(--status-success-bg)',
                  color: 'var(--status-success-text)',
                  fontSize: '0.88rem',
                  marginBottom: 14,
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <CheckCircle2 size={18} />
                  Submitted &ldquo;{submittedIdea.title}&rdquo; ({submittedIdea.status})!
                </span>
                <Link to="/dashboard" style={{ fontWeight: 700, textDecoration: 'underline' }}>
                  View in Dashboard &rarr;
                </Link>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, marginBottom: 6 }}>
                  Title
                </label>
                <input
                  className="field-input"
                  required
                  placeholder={`Enter your ${activeTab.toLowerCase()} title`}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, marginBottom: 6 }}>
                  Description
                </label>
                <textarea
                  className="field-textarea"
                  required
                  placeholder="Describe the problem, your AI approach, and potential impact..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{ minHeight: 96 }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, marginBottom: 6 }}>
                  Select Domain
                </label>
                <select className="field-select" value={domain} onChange={(e) => setDomain(e.target.value)}>
                  {DOMAINS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, marginBottom: 6 }}>
                  Supporting Information (Optional)
                </label>
                <input
                  className="field-input"
                  placeholder="Tech stack, dataset notes, or reference links"
                  value={supportingInfo}
                  onChange={(e) => setSupportingInfo(e.target.value)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, marginBottom: 6 }}>
                  {activeTab === 'Image Prototype'
                    ? 'Upload Prototype Image *'
                    : activeTab === 'Research Paper'
                    ? 'Upload Research Paper (PDF/DOC) *'
                    : 'Supporting Attachment (Optional)'}
                </label>
                <label className="upload-dropzone">
                  <input
                    type="file"
                    accept={
                      activeTab === 'Image Prototype'
                        ? 'image/*'
                        : activeTab === 'Research Paper'
                        ? '.pdf,.doc,.docx,.txt'
                        : 'image/*,.pdf,.doc,.docx'
                    }
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    style={{ display: 'none' }}
                  />
                  {file ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--blue-primary)', fontWeight: 600 }}>
                      <FileText size={17} /> {file.name} ({Math.round(file.size / 1024)} KB)
                    </span>
                  ) : (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)' }}>
                      <Upload size={17} color="var(--blue-primary)" /> Click to attach file (Firebase Storage / local upload, max 15 MB)
                    </span>
                  )}
                </label>
              </div>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                />
                <span>I agree to the terms and conditions</span>
              </label>

              <button type="submit" disabled={submitting} className="btn-primary-pill" style={{ width: '100%' }}>
                {submitting ? 'Submitting...' : 'Submit Idea'}
                {!submitting && <ArrowRight size={17} />}
              </button>
            </form>
          </div>
        </div>
      </motion.div>

      <style>{`
        .idea-tabs-row {
          display: inline-flex;
          gap: 6px;
          border-bottom: 1px solid rgba(20, 110, 245, 0.14);
          margin-bottom: 22px;
          flex-wrap: wrap;
        }
        .idea-tab-btn {
          background: var(--surface-tab-idle);
          border: none;
          border-bottom: 2.5px solid transparent;
          border-radius: 12px 12px 0 0;
          padding: 10px 20px;
          font-size: 0.94rem;
          font-weight: 600;
          color: var(--text-secondary);
          cursor: pointer;
          transition: color 0.2s ease, background 0.2s ease, border-color 0.2s ease;
        }
        .idea-tab-btn.active {
          background: var(--surface-tab-active);
          color: var(--blue-primary);
          border-bottom-color: var(--blue-primary);
        }
        .idea-split-card {
          display: grid;
          grid-template-columns: 0.95fr 1.05fr;
          padding: 30px;
          gap: 30px;
          align-items: center;
        }
        .idea-visual-col {
          background: transparent;
          border-radius: 20px;
          padding: 16px;
        }
        .upload-dropzone {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 13px 16px;
          border-radius: 13px;
          border: 1.5px dashed var(--glass-border-blue);
          background: var(--surface-input);
          cursor: pointer;
          font-size: 0.86rem;
          transition: border-color 0.2s ease, background 0.2s ease;
        }
        .upload-dropzone:hover {
          border-color: var(--blue-primary);
          background: var(--surface-input-focus);
        }
        @media (max-width: 900px) {
          .idea-split-card {
            grid-template-columns: 1fr;
            padding: 22px;
            gap: 20px;
          }
        }
        @media (max-width: 540px) {
          .idea-tabs-row {
            width: 100%;
            gap: 4px;
          }
          .idea-tab-btn {
            padding: 9px 12px;
            font-size: 0.84rem;
            flex: 1 1 auto;
            text-align: center;
          }
          .idea-split-card {
            padding: 18px 16px;
          }
          .idea-visual-col {
            padding: 8px;
          }
        }
      `}</style>
    </div>
  );

  if (insideDashboard) {
    return (
      <DashboardLayout title="Innovation Hub" subtitle="Turn your ideas into impactful innovations.">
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
