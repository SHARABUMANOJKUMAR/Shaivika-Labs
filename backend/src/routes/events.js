import express from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { firestore, requireConfiguredFirebase } from '../config/firebase.js';
import { serializeDocs, sortByDateAsc } from '../lib/firestoreHelpers.js';
import { getCached, setCached } from '../lib/memoryCache.js';

const router = express.Router();

function isEventRegistrationOpen(ev) {
  if (ev.registration_status === 'closed' || ev.registration_open === false) {
    return false;
  }
  if (ev.registration_close_date) {
    const closeMs = new Date(ev.registration_close_date).getTime();
    if (!Number.isNaN(closeMs) && closeMs < Date.now()) {
      return false;
    }
  }
  return true;
}

router.get('/', optionalAuth, async (req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;

  try {
    const cacheKey = req.user?.id ? null : 'events:public';
    if (cacheKey) {
      const cached = getCached(cacheKey);
      if (cached) return res.json(cached);
    }

    const snap = await firestore.collection('events').get();
    const events = sortByDateAsc(serializeDocs(snap), 'event_date').filter(
      (ev) => ev.is_published !== false
    );

    let registeredIds = new Set();
    if (req.user?.id) {
      const regSnap = await firestore
        .collection('event_registrations')
        .where('user_id', '==', req.user.id)
        .get();
      registeredIds = new Set(serializeDocs(regSnap).map((r) => r.event_id));
    }

    const payload = {
      events: events.map((ev) => ({
        ...ev,
        category: ev.category || ev.event_type || 'Event',
        banner_url: ev.banner_url || '',
        registration_open: isEventRegistrationOpen(ev),
        isRegistered: registeredIds.has(ev.id),
      })),
    };
    if (cacheKey) setCached(cacheKey, payload, 10000);
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/events/:id/apply
 * Allows candidates (authenticated or public) to apply to an open published event.
 */
router.post('/:id/apply', optionalAuth, async (req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;

  try {
    const eventId = req.params.id;
    const eventSnap = await firestore.collection('events').doc(eventId).get();
    if (!eventSnap.exists) {
      return res.status(404).json({ error: 'Event not found.' });
    }
    const ev = eventSnap.data();
    if (ev.is_published === false || !isEventRegistrationOpen(ev)) {
      return res.status(400).json({ error: 'Registration for this event is closed.' });
    }

    const { full_name, email, phone = '', organization = '', motivation = '' } = req.body || {};
    if (!full_name?.trim() || !email?.trim()) {
      return res.status(400).json({ error: 'Full name and email address are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const safeKey = (req.user?.id || cleanEmail).replace(/[^a-zA-Z0-9._-]/g, '_');
    const regId = `${eventId}_${safeKey}`;
    const regRef = firestore.collection('event_registrations').doc(regId);

    const now = new Date().toISOString();
    const regData = {
      event_id: eventId,
      event_title: ev.title || '',
      user_id: req.user?.id || null,
      full_name: full_name.trim(),
      email: cleanEmail,
      phone: String(phone || '').trim(),
      organization: String(organization || '').trim(),
      motivation: String(motivation || '').trim(),
      created_at: now,
    };
    await regRef.set(regData);

    if (req.user?.id) {
      await firestore.collection('notifications').add({
        user_id: req.user.id,
        title: 'Event Application Received',
        message: `You have applied for "${ev.title || 'Shaivika Labs Event'}".`,
        type: 'event',
        is_read: false,
        related_id: eventId,
        created_at: now,
      });
    }

    return res.status(201).json({ registration: { id: regId, ...regData } });
  } catch (err) {
    return next(err);
  }
});

router.post('/:id/register', requireAuth, async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const regId = `${eventId}_${req.user.id}`;
    const regRef = firestore.collection('event_registrations').doc(regId);

    const now = new Date().toISOString();
    const regData = {
      event_id: eventId,
      user_id: req.user.id,
      created_at: now,
    };
    await regRef.set(regData);

    await firestore.collection('notifications').add({
      user_id: req.user.id,
      title: 'Event Registration Confirmed',
      message: 'You are registered for the selected Shaivika Labs event.',
      type: 'event',
      is_read: false,
      related_id: eventId,
      created_at: now,
    });

    return res.status(201).json({ registration: { id: regId, ...regData } });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id/register', requireAuth, async (req, res, next) => {
  try {
    const regId = `${req.params.id}_${req.user.id}`;
    await firestore.collection('event_registrations').doc(regId).delete();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
