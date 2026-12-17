import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { firestore } from '../config/firebase.js';
import { serializeDoc, serializeDocs, sortByDateDesc } from '../lib/firestoreHelpers.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const snap = await firestore
      .collection('notifications')
      .where('user_id', '==', req.user.id)
      .get();
    const notifications = sortByDateDesc(serializeDocs(snap)).slice(0, 30);
    return res.json({ notifications });
  } catch (err) {
    return next(err);
  }
});

router.patch('/read-all', requireAuth, async (req, res, next) => {
  try {
    const snap = await firestore
      .collection('notifications')
      .where('user_id', '==', req.user.id)
      .where('is_read', '==', false)
      .get();

    const batch = firestore.batch();
    for (const doc of snap.docs) {
      batch.update(doc.ref, { is_read: true });
    }
    await batch.commit();

    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/read', requireAuth, async (req, res, next) => {
  try {
    const ref = firestore.collection('notifications').doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists || snap.data()?.user_id !== req.user.id) {
      return res.status(404).json({ error: 'Notification not found.' });
    }

    await ref.update({ is_read: true });
    return res.json({ notification: serializeDoc(await ref.get()) });
  } catch (err) {
    return next(err);
  }
});

export default router;
