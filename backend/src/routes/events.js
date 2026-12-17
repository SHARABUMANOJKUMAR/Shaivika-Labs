import express from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { firestore, requireConfiguredFirebase } from '../config/firebase.js';
import { serializeDocs, sortByDateAsc } from '../lib/firestoreHelpers.js';

const router = express.Router();

router.get('/', optionalAuth, async (req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;

  try {
    const snap = await firestore.collection('events').get();
    const events = sortByDateAsc(serializeDocs(snap), 'event_date');

    let registeredIds = new Set();
    if (req.user?.id) {
      const regSnap = await firestore
        .collection('event_registrations')
        .where('user_id', '==', req.user.id)
        .get();
      registeredIds = new Set(serializeDocs(regSnap).map((r) => r.event_id));
    }

    return res.json({
      events: events.map((ev) => ({
        ...ev,
        isRegistered: registeredIds.has(ev.id),
      })),
    });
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
