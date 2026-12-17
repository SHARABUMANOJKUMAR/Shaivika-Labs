import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ArrowRight, Check, AlertCircle, CheckCircle2 } from 'lucide-react';
import authShieldImg from '../assets/illustrations/auth-shield.png';
import signupPersonImg from '../assets/illustrations/signup-person.png';
import { IllustrationFrame } from '../components/common/IllustrationFrame';
import { useAuth } from '../context/AuthContext';

export function AuthPage({ defaultTab = 'signin' }) {
  const {
    user,
    isConfigured,
    signIn,
    signUp,
    signInWithGoogle,
    resetPassword,
    updatePassword,
    enterPreviewMode,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const initialMode = searchParams.get('mode') === 'reset' ? 'reset' : defaultTab;
  const [tab, setTab] = useState(initialMode); // 'signin' | 'signup' | 'forgot' | 'reset'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (searchParams.get('mode') === 'reset') {
      setTab('reset');
    } else {
      setTab(defaultTab);
    }
    setError('');
    setNotice('');
  }, [defaultTab, searchParams]);

  useEffect(() => {
    if (user && tab !== 'reset') {
      const dest = location.state?.from || '/dashboard';
      navigate(dest, { replace: true });
    }
  }, [user, tab, navigate, location.state]);

  const hasMinLength = password.length >= 8;
  const hasComplexity =
    /[a-zA-Z]/.test(password) && /[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);

    try {
      if (tab === 'signin') {
        await signIn({ email, password });
        navigate(location.state?.from || '/dashboard', { replace: true });
      } else if (tab === 'signup') {
        if (!fullName.trim()) {
          throw new Error('Please enter your full name.');
        }
        if (!hasMinLength || !hasComplexity) {
          throw new Error(
            'Password must be at least 8 characters and include alphabets, numbers, and special characters.'
          );
        }
        const data = await signUp({ fullName: fullName.trim(), email, password });
        if (data?.session || data?.isPreview) {
          navigate('/dashboard', { replace: true });
        } else {
          setNotice(
            'Account created! Please check your email inbox for the confirmation link before signing in.'
          );
        }
      } else if (tab === 'forgot') {
        await resetPassword(email);
        setNotice('Password reset instructions have been sent to your email address.');
      } else if (tab === 'reset') {
        if (!hasMinLength || !hasComplexity) {
          throw new Error(
            'Password must be at least 8 characters and include alphabets, numbers, and special characters.'
          );
        }
        await updatePassword(password);
        setNotice('Your password has been updated. Redirecting to dashboard...');
        setTimeout(() => navigate('/dashboard'), 1200);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err.message || 'Unable to launch Google sign-in.');
      setLoading(false);
    }
  }

  const isSignUpView = tab === 'signup';

  return (
    <section
      className="page-section"
      style={{
        background: 'var(--bg-sky-hero)',
        minHeight: 'calc(100vh - 150px)',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="glass-card-strong auth-split-card"
        >
          {/* LEFT ILLUSTRATION PANEL matching 05_signin.png & 06_signup.png */}
          <div className="auth-left-panel">
            <IllustrationFrame
              src={isSignUpView ? signupPersonImg : authShieldImg}
              alt={isSignUpView ? 'Developer sitting on hover platform with laptop' : '3D Security Shield with padlock'}
              maxWidth={isSignUpView ? 360 : 320}
              withLottie={!isSignUpView}
              tight
            />

            {!isSignUpView && (
              <div style={{ textAlign: 'center', marginTop: 10 }}>
                <h2 style={{ fontSize: 'clamp(1.45rem, 3vw, 1.85rem)', fontWeight: 800, marginBottom: 6 }}>Welcome Back!</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: 'clamp(0.88rem, 1.4vw, 0.98rem)' }}>
                  Sign in to continue your journey
                </p>
              </div>
            )}
          </div>

          {/* RIGHT FORM PANEL matching 05_signin.png & 06_signup.png */}
          <div className="auth-right-panel">
            {/* Top Segmented Tabs */}
            <div className="auth-tabs">
              <button
                type="button"
                className={`auth-tab${tab === 'signin' || tab === 'forgot' ? ' active' : ''}`}
                onClick={() => {
                  setTab('signin');
                  navigate('/dig-in');
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`auth-tab${tab === 'signup' ? ' active' : ''}`}
                onClick={() => {
                  setTab('signup');
                  navigate('/sign-up');
                }}
              >
                Sign Up
              </button>
            </div>

            {!isConfigured && (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'var(--surface-subtle)',
                  border: '1px solid var(--glass-border-blue)',
                  color: 'var(--navy-text)',
                  fontSize: '0.84rem',
                  marginBottom: 16,
                  display: 'grid',
                  gap: 10,
                }}
              >
                <div>
                  <strong>Preview Access Ready:</strong> Sign in with any email &amp; password (or click below) to inspect the Dashboard &amp; all protected pages. Add Firebase keys in <code>.env</code> later for real Auth &amp; Firestore.
                </div>
                <button
                  type="button"
                  onClick={() => {
                    enterPreviewMode();
                    navigate(location.state?.from || '/dashboard', { replace: true });
                  }}
                  className="btn-outline-pill"
                  style={{ width: '100%', padding: '8px 14px', fontSize: '0.84rem' }}
                >
                  Quick Preview Access (Open Dashboard) <ArrowRight size={14} />
                </button>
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

            {notice && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 14px',
                  borderRadius: 12,
                  background: 'var(--status-success-bg)',
                  color: 'var(--status-success-text)',
                  fontSize: '0.86rem',
                  marginBottom: 14,
                }}
              >
                <CheckCircle2 size={17} />
                <span>{notice}</span>
              </div>
            )}

            {tab === 'signin' && (
              <>
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="google-auth-btn"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                <div className="auth-divider">
                  <span>or</span>
                </div>
              </>
            )}

            {tab === 'signup' && (
              <div style={{ marginBottom: 18 }}>
                <h1 style={{ fontSize: 'clamp(1.38rem, 2.6vw, 1.65rem)', fontWeight: 800, marginBottom: 4 }}>Create Your Account</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>Join Shaivika Labs today!</p>
              </div>
            )}

            {tab === 'forgot' && (
              <div style={{ marginBottom: 18 }}>
                <h1 style={{ fontSize: 'clamp(1.32rem, 2.5vw, 1.55rem)', fontWeight: 800, marginBottom: 4 }}>Reset Password</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  Enter your email address and we will send a recovery link.
                </p>
              </div>
            )}

            {tab === 'reset' && (
              <div style={{ marginBottom: 18 }}>
                <h1 style={{ fontSize: 'clamp(1.32rem, 2.5vw, 1.55rem)', fontWeight: 800, marginBottom: 4 }}>Set New Password</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  Choose a strong new password for your account.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
              {tab === 'signup' && (
                <input
                  type="text"
                  className="field-input"
                  placeholder="Full Name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              )}

              {tab !== 'reset' && (
                <input
                  type="email"
                  className="field-input"
                  placeholder="Email Address"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              )}

              {tab !== 'forgot' && (
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="field-input"
                    placeholder={tab === 'reset' ? 'New Password' : 'Password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{ paddingRight: 44 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              )}

              {tab === 'signin' && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.86rem',
                    marginTop: 2,
                  }}
                >
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setTab('forgot')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--blue-primary)',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.86rem',
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {(tab === 'signup' || tab === 'reset') && (
                <div
                  style={{
                    display: 'grid',
                    gap: 6,
                    fontSize: '0.83rem',
                    color: 'var(--text-secondary)',
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: 'var(--surface-subtle)',
                    border: '1px solid var(--glass-border-blue)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Check size={15} color={hasMinLength ? '#15803d' : '#94a3b8'} />
                    <span style={{ color: hasMinLength ? '#15803d' : 'var(--text-secondary)' }}>
                      At least 8 characters
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Check size={15} color={hasComplexity ? '#15803d' : '#94a3b8'} />
                    <span style={{ color: hasComplexity ? '#15803d' : 'var(--text-secondary)' }}>
                      Password must include alphabets, numbers, and special characters
                    </span>
                  </div>
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary-pill" style={{ width: '100%', marginTop: 4 }}>
                {loading
                  ? 'Please wait...'
                  : tab === 'signin'
                  ? 'Sign In'
                  : tab === 'signup'
                  ? 'Create Account'
                  : tab === 'forgot'
                  ? 'Send Reset Link'
                  : 'Update Password'}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: 18, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              {tab === 'signin' ? (
                <>
                  New here?{' '}
                  <button
                    type="button"
                    className="auth-link-btn"
                    onClick={() => {
                      setTab('signup');
                      navigate('/sign-up');
                    }}
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    className="auth-link-btn"
                    onClick={() => {
                      setTab('signin');
                      navigate('/dig-in');
                    }}
                  >
                    Sign In
                  </button>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      <style>{`
        .auth-split-card {
          max-width: 980px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          overflow: hidden;
          border-radius: 28px;
        }
        .auth-left-panel {
          background: var(--bg-auth-left);
          padding: 36px 32px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
        .auth-right-panel {
          background: var(--bg-auth-right);
          padding: 36px 40px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .auth-tabs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          border-bottom: 1px solid rgba(20, 110, 245, 0.12);
          margin-bottom: 22px;
        }
        .auth-tab {
          background: none;
          border: none;
          padding: 10px 12px 12px;
          font-size: 0.98rem;
          font-weight: 600;
          color: var(--text-muted);
          cursor: pointer;
          border-bottom: 2.5px solid transparent;
          transition: color 0.2s ease, border-color 0.2s ease;
        }
        .auth-tab.active {
          color: var(--blue-primary);
          border-bottom-color: var(--blue-primary);
        }
        .google-auth-btn {
          width: 100%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 11px 16px;
          border-radius: 13px;
          background: var(--surface-tile);
          border: 1px solid var(--glass-border-blue);
          box-shadow: var(--shadow-pill);
          font-weight: 600;
          font-size: 0.93rem;
          color: var(--navy-text);
          cursor: pointer;
          transition: border-color 0.2s ease, transform 0.2s ease, background 0.2s ease;
        }
        .google-auth-btn:hover:not(:disabled) {
          border-color: var(--blue-primary);
          transform: translateY(-1px);
        }
        .auth-divider {
          position: relative;
          text-align: center;
          margin: 16px 0;
          color: var(--text-muted);
          font-size: 0.85rem;
        }
        .auth-divider::before,
        .auth-divider::after {
          content: '';
          position: absolute;
          top: 50%;
          width: 42%;
          height: 1px;
          background: rgba(20, 110, 245, 0.12);
        }
        .auth-divider::before {
          left: 0;
        }
        .auth-divider::after {
          right: 0;
        }
        .auth-link-btn {
          background: none;
          border: none;
          padding: 0;
          color: var(--blue-primary);
          font-weight: 600;
          cursor: pointer;
          font-size: inherit;
        }
        @media (max-width: 840px) {
          .auth-split-card {
            grid-template-columns: 1fr;
            border-radius: 22px;
          }
          .auth-left-panel {
            padding: 24px 20px;
          }
          .auth-left-panel img {
            max-height: 210px;
            width: auto;
          }
          .auth-right-panel {
            padding: 26px 20px;
          }
        }
        @media (max-width: 480px) {
          .auth-left-panel {
            padding: 18px 16px;
          }
          .auth-left-panel img {
            max-height: 175px;
          }
          .auth-right-panel {
            padding: 22px 16px;
          }
        }
      `}</style>
    </section>
  );
}
