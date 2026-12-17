import express from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { firestore } from '../config/firebase.js';
import { isFirebaseConfigured } from '../config/env.js';
import { serializeDoc, serializeDocs, sortByDateDesc } from '../lib/firestoreHelpers.js';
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
 * GET /api/community
 * Lists public community profiles from Cloud Firestore (or local store when Firebase isn't configured).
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

    const snap = await firestore.collection('profiles').where('is_public', '==', true).get();
    let profiles = sortByDateDesc(serializeDocs(snap));

    if (category && category !== 'All') {
      profiles = profiles.filter((p) => p.category === category);
    }

    if (term) {
      profiles = profiles.filter((p) => {
        const hay = [
          p.full_name,
          p.role,
          p.category,
          p.bio,
          p.location,
          ...(Array.isArray(p.skills) ? p.skills : []),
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

    const members = profiles.map((p) => ({
      id: p.id,
      full_name: p.full_name,
      avatar_url: p.avatar_url || null,
      role: p.role,
      category: p.category,
      bio: p.bio || '',
      skills: Array.isArray(p.skills) ? p.skills : [],
      projects_count: p.projects_count || 0,
      location: p.location || '',
      linkedin_url: p.linkedin_url || '',
      github_url: p.github_url || '',
      created_at: p.created_at,
      connection: connectionsMap[p.id] || null,
      isSelf: req.user?.id === p.id,
    }));

    return res.json({ members });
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
