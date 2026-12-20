import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import contactEnvelopeImg from '../assets/illustrations/contact-envelope.png';
import { IllustrationFrame } from '../components/common/IllustrationFrame';
import { FloatingParticles } from '../components/common/FloatingParticles';
import { apiRequest } from '../lib/api';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSent(false);
    setSubmitting(true);
    try {
      await apiRequest('/api/contact', {
        method: 'POST',
        body: { name, email, message },
      });
      setSent(true);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      className="page-section"
      style={{
        background: 'var(--bg-sky-hero)',
        minHeight: 'calc(100vh - 150px)',
      }}
    >
      <FloatingParticles />
      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="contact-grid">
          {/* Left Column matching 10_contact.png */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <h1 style={{ fontSize: 'clamp(1.95rem, 4vw, 3.1rem)', fontWeight: 800, marginBottom: 10 }}>
              Contact Us
            </h1>
            <p style={{ fontWeight: 700, fontSize: 'clamp(1.02rem, 1.6vw, 1.15rem)', color: 'var(--navy-text)', marginBottom: 8 }}>
              Let&apos;s Connect!
            </p>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'clamp(0.94rem, 1.4vw, 1.02rem)', maxWidth: 410, marginBottom: 26 }}>
              Have a question or suggestion? We&apos;d love to hear from you.
            </p>

            <div style={{ display: 'grid', gap: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span className="icon-circle-badge" style={{ width: 46, height: 46 }}>
                  <Mail size={20} />
                </span>
                <a
                  href="mailto:shaivikagroups@gmail.com"
                  style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--navy-text)' }}
                >
                  shaivikagroups@gmail.com
                </a>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span className="icon-circle-badge" style={{ width: 46, height: 46 }}>
                  <Phone size={20} />
                </span>
                <a
                  href="tel:+917981431094"
                  style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--navy-text)' }}
                >
                  +91 79814 31094
                </a>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span className="icon-circle-badge" style={{ width: 46, height: 46 }}>
                  <MapPin size={20} />
                </span>
                <span style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--navy-text)' }}>India</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: 3D Open Envelope + Form Card matching 10_contact.png */}
          <div>
            <div style={{ maxWidth: 320, margin: '0 auto -20px' }}>
              <IllustrationFrame
                src={contactEnvelopeImg}
                alt="3D Blue Open Envelope Illustration"
                maxWidth={310}
                withLottie={false}
                tight
              />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card-strong contact-form-card"
              style={{ position: 'relative', zIndex: 3 }}
            >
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

              {sent && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: 'var(--status-success-bg)',
                    color: 'var(--status-success-text)',
                    fontSize: '0.88rem',
                    marginBottom: 14,
                  }}
                >
                  <CheckCircle2 size={18} />
                  <span>Thank you! Your message has been saved and our team will respond soon.</span>
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
                <input
                  type="text"
                  className="field-input"
                  placeholder="Name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <input
                  type="email"
                  className="field-input"
                  placeholder="Email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <textarea
                  className="field-textarea"
                  placeholder="Message"
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />

                <div style={{ display: 'flex', justifyContent: 'center', marginTop: 4 }}>
                  <button type="submit" disabled={submitting} className="btn-primary-pill" style={{ minWidth: 210 }}>
                    {submitting ? 'Sending...' : 'Send Message'}
                    {!submitting && <ArrowRight size={17} />}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </div>
      </div>

      <style>{`
        .contact-grid {
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          align-items: center;
          gap: 36px;
        }
        .contact-form-card {
          padding: clamp(20px, 3.5vw, 30px);
        }
        @media (max-width: 900px) {
          .contact-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }
        }
      `}</style>
    </section>
  );
}
