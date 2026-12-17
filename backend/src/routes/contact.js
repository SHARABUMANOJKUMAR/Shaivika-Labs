import express from 'express';
import { optionalAuth } from '../middleware/auth.js';
import { firestore, requireConfiguredFirebase } from '../config/firebase.js';

const router = express.Router();

/**
 * POST /api/contact
 * Stores a contact inquiry in Cloud Firestore contact_messages collection.
 */
router.post('/', optionalAuth, async (req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;

  try {
    const { name, email, message } = req.body || {};

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res.status(400).json({ error: 'Name, email, and message are all required.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const payload = {
      user_id: req.user?.id || null,
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
      status: 'new',
      created_at: new Date().toISOString(),
    };

    const ref = await firestore.collection('contact_messages').add(payload);
    return res.status(201).json({ contactMessage: { id: ref.id, ...payload } });
  } catch (err) {
    return next(err);
  }
});

export default router;
