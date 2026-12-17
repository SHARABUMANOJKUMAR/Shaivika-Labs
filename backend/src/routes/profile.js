import express from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';
import { firestore } from '../config/firebase.js';
import { serializeDoc, saveUploadedFile } from '../lib/firestoreHelpers.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const snap = await firestore.collection('profiles').doc(req.user.id).get();
    return res.json({ profile: serializeDoc(snap) });
  } catch (err) {
    return next(err);
  }
});

router.patch('/me', requireAuth, async (req, res, next) => {
  try {
    const allowedFields = [
      'full_name',
      'role',
      'category',
      'bio',
      'skills',
      'location',
      'linkedin_url',
      'github_url',
      'is_public',
      'notification_email_updates',
      'notification_community_alerts',
    ];

    const updates = {
      updated_at: new Date().toISOString(),
    };

    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        if (key === 'skills') {
          updates.skills = Array.isArray(req.body.skills)
            ? req.body.skills.map((s) => String(s).trim()).filter(Boolean)
            : String(req.body.skills || '')
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
        } else {
          updates[key] = req.body[key];
        }
      }
    }

    const ref = firestore.collection('profiles').doc(req.user.id);
    await ref.set(updates, { merge: true });
    const updatedSnap = await ref.get();
    return res.json({ profile: serializeDoc(updatedSnap) });
  } catch (err) {
    return next(err);
  }
});

router.post('/avatar', requireAuth, upload.single('avatar'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please select an image file.' });
    }

    const { fileUrl } = await saveUploadedFile({
      folder: 'avatars',
      userId: req.user.id,
      file: req.file,
    });

    const ref = firestore.collection('profiles').doc(req.user.id);
    await ref.set(
      {
        avatar_url: fileUrl,
        updated_at: new Date().toISOString(),
      },
      { merge: true }
    );
    const updatedSnap = await ref.get();
    return res.json({ profile: serializeDoc(updatedSnap), avatarUrl: fileUrl });
  } catch (err) {
    return next(err);
  }
});

export default router;
