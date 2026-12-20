import express from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { firestore } from '../config/firebase.js';
import { isFirebaseConfigured } from '../config/env.js';
import { serializeDoc, serializeDocs, sortByDateDesc } from '../lib/firestoreHelpers.js';
import { getCached, setCached } from '../lib/memoryCache.js';
import {
  registerOrLoginLocalMember,
  updateLocalMemberProfile,
  listLocalCommunity,
  createLocalConnection,
  updateLocalConnection,
} from '../lib/localCommunityStore.js';

const router = express.Router();

/**
 * POST /api/community/local-register
 * Registers or loads a signed-up / logged-in user in local preview mode
 * so every registered community member is visible to all users.
 */
router.post('/local-register', (req, res) => {
  try {
    const { email, fullName, role, category, mode } = req.body || {};
    const member = registerOrLoginLocalMember({ email, fullName, role, category, mode });
    return res.json({ member });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

/**
 * PATCH /api/community/local-profile
 * Updates a local user's public community profile in local preview mode.
 */
router.patch('/local-profile', (req, res) => {
  const { userId, ...updates } = req.body || {};
  if (!userId) {
    return res.status(400).json({ error: 'userId is required.' });
  }
  const updated = updateLocalMemberProfile(userId, updates);
  if (!updated) {
    return res.status(404).json({ error: 'Local member profile not found.' });
  }
  return res.json({ profile: updated });
});

/**
 * GET /api/community/team-spotlight
 * Public list of Team Spotlight members added via Admin.
 */
router.get('/team-spotlight', async (_req, res, next) => {
  if (!isFirebaseConfigured() || !firestore) {
    return res.json({ teamMembers: [] });
  }
  try {
    const cached = getCached('team-spotlight:list');
    if (cached) {
      return res.json(cached);
    }
    const snap = await firestore.collection('team_spotlight').get();
    const payload = { teamMembers: sortByDateDesc(serializeDocs(snap)) };
    setCached('team-spotlight:list', payload, 10000);
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

const ROLE_TO_CATEGORY = {
  Innovator: 'Innovators',
  Developer: 'Developers',
  Researcher: 'Researchers',
  Mentor: 'Mentors',
};

function mapRoleToCategory(roleInterest) {
  const clean = String(roleInterest || '').trim();
  return ROLE_TO_CATEGORY[clean] || 'Innovators';
}

/**
 * GET /api/community
 * Lists community members who joined through Join Us / Apply Now (Cloud Firestore `applications`),
 * rather than listing everyone who only signed up or logged in.
 */
router.get('/', optionalAuth, async (req, res, next) => {
  if (!isFirebaseConfigured() || !firestore) {
    const { search = '', category = 'All', viewerId = '' } = req.query;
    const members = listLocalCommunity({
      search,
      category,
      viewerId: viewerId || req.headers['x-local-user-id'] || '',
    });
    return res.json({ members, localMode: true });
  }

  try {
    const { search = '', category = 'All' } = req.query;
    const term = String(search || '').trim().toLowerCase();

    const appSnap = await firestore.collection('applications').get();
    const applications = sortByDateDesc(serializeDocs(appSnap)).filter(
      (app) => app.status === 'Approved'
    );

    // Deduplicate by user_id or lowercase email, keeping the latest application
    const seenKeys = new Set();
    let members = [];

    for (const app of applications) {
      const dedupeKey = app.user_id || String(app.email || app.id).trim().toLowerCase();
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);

      const memberCategory = mapRoleToCategory(app.role_interest);
      members.push({
        id: app.user_id || app.id,
        full_name: app.full_name || 'Community Member',
        avatar_url: app.avatar_url || null,
        role: app.role_interest || 'Innovator',
        category: memberCategory,
        bio: app.motivation || '',
        skills: Array.isArray(app.skills) ? app.skills : [],
        projects_count: 0,
        location: app.domain_interest || '',
        linkedin_url: app.portfolio_url || '',
        github_url: '',
        created_at: app.created_at,
      });
    }

    if (category && category !== 'All') {
      members = members.filter((m) => m.category === category);
    }

    if (term) {
      members = members.filter((m) => {
        const hay = [
          m.full_name,
          m.role,
          m.category,
          m.bio,
          m.location,
          ...(Array.isArray(m.skills) ? m.skills : []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(term);
      });
    }

    const connectionsMap = {};
    if (req.user?.id) {
      const [outSnap, inSnap] = await Promise.all([
        firestore
          .collection('community_connections')
          .where('requester_id', '==', req.user.id)
          .get(),
        firestore
          .collection('community_connections')
          .where('recipient_id', '==', req.user.id)
          .get(),
      ]);

      for (const conn of serializeDocs(outSnap)) {
        connectionsMap[conn.recipient_id] = {
          connectionId: conn.id,
          status: conn.status,
          direction: 'outgoing',
        };
      }
      for (const conn of serializeDocs(inSnap)) {
        connectionsMap[conn.requester_id] = {
          connectionId: conn.id,
          status: conn.status,
          direction: 'incoming',
        };
      }
    }

    const enrichedMembers = members.map((m) => ({
      ...m,
      connection: connectionsMap[m.id] || null,
      isSelf: req.user?.id === m.id,
    }));

    return res.json({ members: enrichedMembers });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/community/connections
 * Sends a connection request to another registered member.
 */
router.post('/connections', (req, res, next) => {
  if (!isFirebaseConfigured() || !firestore) {
    try {
      const { requester_id, recipient_id } = req.body || {};
      const result = createLocalConnection(requester_id, recipient_id);
      return res.status(result.alreadyExists ? 200 : 201).json(result);
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  }

  return requireAuth(req, res, async () => {
    try {
      const { recipient_id } = req.body || {};
      if (!recipient_id) {
        return res.status(400).json({ error: 'recipient_id is required.' });
      }
      if (recipient_id === req.user.id) {
        return res.status(400).json({ error: 'You cannot connect with yourself.' });
      }

      const [forwardSnap, reverseSnap] = await Promise.all([
        firestore
          .collection('community_connections')
          .where('requester_id', '==', req.user.id)
          .where('recipient_id', '==', recipient_id)
          .limit(1)
          .get(),
        firestore
          .collection('community_connections')
          .where('requester_id', '==', recipient_id)
          .where('recipient_id', '==', req.user.id)
          .limit(1)
          .get(),
      ]);

      const existingDoc = forwardSnap.docs[0] || reverseSnap.docs[0];
      if (existingDoc) {
        return res.json({ connection: serializeDoc(existingDoc), alreadyExists: true });
      }

      const now = new Date().toISOString();
      const connRef = firestore.collection('community_connections').doc();
      const connData = {
        requester_id: req.user.id,
        recipient_id,
        status: 'pending',
        created_at: now,
        updated_at: now,
      };
      await connRef.set(connData);

      const senderSnap = await firestore.collection('profiles').doc(req.user.id).get();
      const senderName = senderSnap.data()?.full_name || 'A member';

      await firestore.collection('notifications').add({
        user_id: recipient_id,
        title: 'New Community Connection Request',
        message: `${senderName} wants to connect with you on Shaivika Labs.`,
        type: 'community',
        is_read: false,
        related_id: connRef.id,
        created_at: now,
      });

      return res.status(201).json({ connection: { id: connRef.id, ...connData } });
    } catch (err) {
      return next(err);
    }
  });
});

/**
 * PATCH /api/community/connections/:id
 * Accepts or declines a connection request.
 */
router.patch('/connections/:id', (req, res, next) => {
  if (!isFirebaseConfigured() || !firestore) {
    try {
      const { status } = req.body || {};
      const updated = updateLocalConnection(req.params.id, status);
      if (!updated) {
        return res.status(404).json({ error: 'Connection not found.' });
      }
      return res.json({ connection: updated });
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  }

  return requireAuth(req, res, async () => {
    try {
      const { status } = req.body || {};
      if (!['connected', 'declined'].includes(status)) {
        return res.status(400).json({ error: 'Status must be connected or declined.' });
      }

      const connRef = firestore.collection('community_connections').doc(req.params.id);
      const snap = await connRef.get();
      if (!snap.exists) {
        return res.status(404).json({ error: 'Connection not found.' });
      }

      const existing = snap.data();
      if (existing.recipient_id !== req.user.id && existing.requester_id !== req.user.id) {
        return res.status(403).json({ error: 'Not authorized to update this connection.' });
      }

      const now = new Date().toISOString();
      await connRef.update({ status, updated_at: now });
      const updated = serializeDoc(await connRef.get());

      if (status === 'connected') {
        await firestore.collection('notifications').add({
          user_id: existing.requester_id,
          title: 'Connection Accepted',
          message: 'Your community connection request was accepted!',
          type: 'community',
          is_read: false,
          related_id: connRef.id,
          created_at: now,
        });
      }

      return res.json({ connection: updated });
    } catch (err) {
      return next(err);
    }
  });
});

export default router;
