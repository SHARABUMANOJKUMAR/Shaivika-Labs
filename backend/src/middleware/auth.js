import { firebaseAuth, firestore } from '../config/firebase.js';
import { getMissingFirebaseVars, isFirebaseConfigured } from '../config/env.js';

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

async function ensureUserProfile(decoded) {
  if (!firestore || !decoded?.uid) return;
  const ref = firestore.collection('profiles').doc(decoded.uid);
  const snap = await ref.get();
  if (snap.exists) return;

  const fallbackName =
    decoded.name || (decoded.email ? decoded.email.split('@')[0] : 'Shaivika Member');
  const now = new Date().toISOString();

  await ref.set({
    full_name: fallbackName,
    email: decoded.email || '',
    avatar_url: decoded.picture || null,
    role: 'AI Enthusiast',
    category: 'Innovators',
    bio: '',
    skills: [],
    projects_count: 0,
    location: '',
    linkedin_url: '',
    github_url: '',
    is_public: false,
    notification_email_updates: true,
    notification_community_alerts: true,
    created_at: now,
    updated_at: now,
  });
}

/**
 * Verifies the user's Firebase ID Token and attaches req.user.
 */
export async function requireAuth(req, res, next) {
  if (!isFirebaseConfigured() || !firebaseAuth || !firestore) {
    return res.status(503).json({
      error: 'Authentication unavailable: Firebase environment variables are not configured.',
      code: 'FIREBASE_NOT_CONFIGURED',
      missingEnvVars: getMissingFirebaseVars(),
    });
  }

  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }

  try {
    const decoded = await firebaseAuth.verifyIdToken(token);
    req.user = {
      id: decoded.uid,
      uid: decoded.uid,
      email: decoded.email || '',
      name: decoded.name || '',
      picture: decoded.picture || '',
    };
    await ensureUserProfile(decoded);
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired Firebase session. Please sign in again.' });
  }
}

/**
 * Attaches req.user if a valid Firebase ID Token is present; does not block anonymous access.
 */
export async function optionalAuth(req, _res, next) {
  if (!isFirebaseConfigured() || !firebaseAuth) {
    return next();
  }

  const token = extractBearerToken(req);
  if (!token) {
    return next();
  }

  try {
    const decoded = await firebaseAuth.verifyIdToken(token);
    req.user = {
      id: decoded.uid,
      uid: decoded.uid,
      email: decoded.email || '',
      name: decoded.name || '',
      picture: decoded.picture || '',
    };
  } catch {
    // Ignore invalid optional tokens
  }
  return next();
}
