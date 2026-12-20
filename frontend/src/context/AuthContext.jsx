import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  updatePassword as firebaseUpdatePassword,
  updateProfile as firebaseUpdateProfile,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import {
  firebaseAuth,
  firestoreDb,
  googleProvider,
  isFrontendFirebaseConfigured,
} from '../lib/firebase';
import { apiRequest } from '../lib/api';
import { extractNameFromEmail, getDisplayName } from '../lib/displayName';

const AuthContext = createContext(null);
const PREVIEW_STORAGE_KEY = 'shaivika-preview-session';
const LOCAL_MEMBERS_KEY = 'shaivika-local-members-registry';

function normalizeFirebaseUser(fbUser) {
  if (!fbUser) return null;
  return {
    id: fbUser.uid,
    uid: fbUser.uid,
    email: fbUser.email || '',
    user_metadata: {
      full_name: fbUser.displayName || '',
    },
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isPreviewSession, setIsPreviewSession] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async (fbUser) => {
    if (!fbUser?.uid) {
      setProfile(null);
      return null;
    }

    try {
      const data = await apiRequest('/api/profile/me', { requireAuthToken: true });
      if (data?.profile) {
        setProfile(data.profile);
        return data.profile;
      }
    } catch {
      // Fall back to direct Firestore profile read if backend is temporarily unreachable
    }

    if (firestoreDb) {
      try {
        const ref = doc(firestoreDb, 'profiles', fbUser.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const docData = { id: snap.id, ...snap.data() };
          setProfile(docData);
          return docData;
        }
      } catch {
        // ignore direct Firestore fallback error
      }
    }

    return null;
  }, []);

  useEffect(() => {
    if (!firebaseAuth) {
      try {
        const raw = localStorage.getItem(PREVIEW_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const cleanName = getDisplayName(parsed.profile, parsed.user);
          const cleanUser = parsed.user
            ? {
                ...parsed.user,
                user_metadata: { ...(parsed.user.user_metadata || {}), full_name: cleanName },
              }
            : null;
          const cleanProfile = parsed.profile
            ? { ...parsed.profile, full_name: cleanName, is_public: true }
            : null;

          setUser(cleanUser);
          setProfile(cleanProfile);
          setIsPreviewSession(true);

          if (cleanUser?.email) {
            apiRequest('/api/community/local-register', {
              method: 'POST',
              body: {
                email: cleanUser.email,
                fullName: cleanName,
                role: cleanProfile?.role,
                category: cleanProfile?.category,
                mode: 'signin',
              },
            })
              .then((res) => {
                if (res?.member) {
                  const syncedUser = {
                    ...cleanUser,
                    id: res.member.id,
                    user_metadata: { full_name: res.member.full_name },
                  };
                  const syncedProfile = { ...cleanProfile, ...res.member };
                  setUser(syncedUser);
                  setProfile(syncedProfile);
                  try {
                    localStorage.setItem(
                      PREVIEW_STORAGE_KEY,
                      JSON.stringify({ user: syncedUser, profile: syncedProfile })
                    );
                  } catch {
                    // ignore
                  }
                  window.dispatchEvent(new CustomEvent('shaivika-community-updated'));
                }
              })
              .catch(() => {
                // ignore offline sync error
              });
          }
        }
      } catch {
        // ignore parse errors
      }
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(firebaseAuth, async (fbUser) => {
      if (fbUser) {
        setUser(normalizeFirebaseUser(fbUser));
        setIsPreviewSession(false);
        await fetchProfile(fbUser);
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [fetchProfile]);

  function persistLocalMemberCache(member) {
    try {
      const raw = localStorage.getItem(LOCAL_MEMBERS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      const idx = Array.isArray(list)
        ? list.findIndex((m) => m.id === member.id || (m.email && m.email === member.email))
        : -1;
      const next = Array.isArray(list) ? [...list] : [];
      if (idx >= 0) {
        next[idx] = { ...next[idx], ...member };
      } else {
        next.unshift(member);
      }
      localStorage.setItem(LOCAL_MEMBERS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }

  async function startPreviewSession({ email, fullName, mode = 'signin' }) {
    const cleanEmail = (email || 'preview@shaivikalabs.in').trim().toLowerCase();
    const fallbackName = (fullName || extractNameFromEmail(cleanEmail) || 'Member').trim();

    let memberRecord = null;
    try {
      const res = await apiRequest('/api/community/local-register', {
        method: 'POST',
        body: {
          email: cleanEmail,
          fullName: fullName ? fullName.trim() : undefined,
          mode,
        },
      });
      memberRecord = res?.member || null;
    } catch {
      // fallback if backend is unreachable
    }

    const resolvedName = memberRecord?.full_name || fallbackName;
    const resolvedId = memberRecord?.id || `local-${cleanEmail.replace(/[^a-z0-9]/g, '-')}`;

    const previewUser = {
      id: resolvedId,
      email: cleanEmail,
      user_metadata: { full_name: resolvedName },
    };
    const previewProfile = {
      id: resolvedId,
      full_name: resolvedName,
      email: cleanEmail,
      role: memberRecord?.role || 'Community Member',
      category: memberRecord?.category || 'Innovators',
      bio: memberRecord?.bio || '',
      skills: memberRecord?.skills || [],
      projects_count: memberRecord?.projects_count || 0,
      location: memberRecord?.location || '',
      avatar_url: memberRecord?.avatar_url || null,
      is_public: false,
      created_at: memberRecord?.created_at || new Date().toISOString(),
    };

    persistLocalMemberCache(previewProfile);
    try {
      localStorage.setItem(
        PREVIEW_STORAGE_KEY,
        JSON.stringify({ user: previewUser, profile: previewProfile })
      );
    } catch {
      // ignore storage errors
    }
    setUser(previewUser);
    setProfile(previewProfile);
    setIsPreviewSession(true);
    window.dispatchEvent(new CustomEvent('shaivika-community-updated'));
    return { user: previewUser, session: null, isPreview: true };
  }

  async function updateLocalProfile(updates) {
    if (!user?.id) return null;
    const nextProfile = {
      ...(profile || {}),
      ...updates,
      full_name: getDisplayName({ ...(profile || {}), ...updates }, user),
    };
    const nextUser = {
      ...user,
      user_metadata: { ...(user.user_metadata || {}), full_name: nextProfile.full_name },
    };
    try {
      const res = await apiRequest('/api/community/local-profile', {
        method: 'PATCH',
        body: { userId: user.id, ...updates },
      });
      if (res?.profile) {
        Object.assign(nextProfile, res.profile);
      }
    } catch {
      // keep local updates
    }
    persistLocalMemberCache(nextProfile);
    try {
      localStorage.setItem(
        PREVIEW_STORAGE_KEY,
        JSON.stringify({ user: nextUser, profile: nextProfile })
      );
    } catch {
      // ignore
    }
    setUser(nextUser);
    setProfile(nextProfile);
    window.dispatchEvent(new CustomEvent('shaivika-community-updated'));
    return nextProfile;
  }

  async function signIn({ email, password }) {
    if (!firebaseAuth) {
      if (!email?.trim()) {
        throw new Error('Please enter an email address.');
      }
      return startPreviewSession({ email, mode: 'signin' });
    }
    const cred = await signInWithEmailAndPassword(firebaseAuth, email, password);
    await fetchProfile(cred.user);
    return { user: normalizeFirebaseUser(cred.user), session: { user: cred.user } };
  }

  async function signUp({ fullName, email, password }) {
    if (!firebaseAuth) {
      return startPreviewSession({ email, fullName, mode: 'signup' });
    }

    const cred = await createUserWithEmailAndPassword(firebaseAuth, email, password);
    if (fullName?.trim()) {
      await firebaseUpdateProfile(cred.user, { displayName: fullName.trim() });
    }

    const now = new Date().toISOString();
    const initialProfile = {
      full_name: (fullName || extractNameFromEmail(email)).trim(),
      email: email.trim().toLowerCase(),
      avatar_url: null,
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
    };

    if (firestoreDb) {
      try {
        await setDoc(doc(firestoreDb, 'profiles', cred.user.uid), initialProfile, { merge: true });
      } catch {
        // ignore if Firestore rules require server write; backend /api/profile/me will initialize
      }
    }

    try {
      await apiRequest('/api/profile/me', {
        method: 'PATCH',
        body: { full_name: initialProfile.full_name, is_public: false },
        requireAuthToken: true,
      });
    } catch {
      // profile creation fallback handled in auth middleware
    }

    await fetchProfile(cred.user);
    return { user: normalizeFirebaseUser(cred.user), session: { user: cred.user } };
  }

  async function signInWithGoogle() {
    if (!firebaseAuth || !googleProvider) {
      return startPreviewSession({
        email: 'google-preview@shaivikalabs.in',
        fullName: 'Shaivika Reviewer',
        mode: 'signin',
      });
    }
    googleProvider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(firebaseAuth, googleProvider);
    const existingProfile = await fetchProfile(cred.user);
    if (!existingProfile && firestoreDb) {
      const now = new Date().toISOString();
      const initialProfile = {
        full_name:
          cred.user.displayName?.trim() || extractNameFromEmail(cred.user.email || ''),
        email: (cred.user.email || '').trim().toLowerCase(),
        avatar_url: cred.user.photoURL || null,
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
      };
      try {
        await setDoc(doc(firestoreDb, 'profiles', cred.user.uid), initialProfile, { merge: true });
        setProfile({ id: cred.user.uid, ...initialProfile });
      } catch {
        // ignore if Firestore rules or database are not yet provisioned
      }
    }
    return { user: normalizeFirebaseUser(cred.user), session: { user: cred.user } };
  }

  async function resetPassword(email) {
    if (!firebaseAuth) {
      throw new Error(
        'Password recovery emails require Firebase configuration (VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID).'
      );
    }
    await sendPasswordResetEmail(firebaseAuth, email, {
      url: `${window.location.origin}/dig-in`,
    });
  }

  async function updatePassword(newPassword) {
    if (!firebaseAuth?.currentUser) {
      throw new Error('Password updates require Firebase authentication.');
    }
    await firebaseUpdatePassword(firebaseAuth.currentUser, newPassword);
  }

  async function signOut() {
    try {
      localStorage.removeItem(PREVIEW_STORAGE_KEY);
    } catch {
      // ignore
    }
    if (firebaseAuth) {
      await firebaseSignOut(firebaseAuth);
    }
    setUser(null);
    setProfile(null);
    setIsPreviewSession(false);
  }

  return (
    <AuthContext.Provider
      value={{
        session: user ? { user } : null,
        user,
        profile,
        loading,
        isConfigured: isFrontendFirebaseConfigured,
        isPreviewSession,
        refreshProfile: () => fetchProfile(firebaseAuth?.currentUser),
        signIn,
        signUp,
        signInWithGoogle,
        resetPassword,
        updatePassword,
        signOut,
        updateLocalProfile,
        enterPreviewMode: () =>
          startPreviewSession({
            email: 'reviewer@shaivikalabs.in',
            fullName: 'Shaivika Reviewer',
            mode: 'signin',
          }),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
