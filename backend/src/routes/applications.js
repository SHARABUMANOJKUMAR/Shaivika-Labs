import express from 'express';
import multer from 'multer';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { firestore, requireConfiguredFirebase } from '../config/firebase.js';
import { saveUploadedFile, serializeDocs, sortByDateDesc } from '../lib/firestoreHelpers.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

/**
 * GET /api/applications
 * Returns authenticated user's submitted Join Us applications.
 */
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const snap = await firestore
      .collection('applications')
      .where('user_id', '==', req.user.id)
      .get();
    return res.json({ applications: sortByDateDesc(serializeDocs(snap)) });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/applications
 * Saves a Join Us application to Cloud Firestore (authenticated or public applicant).
 */
router.post('/', optionalAuth, upload.single('profile_photo'), async (req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;

  try {
    const {
      full_name,
      email,
      role_interest = 'Innovator',
      domain_interest = 'AI & Machine Learning',
      skills = [],
      portfolio_url = '',
      motivation,
    } = req.body || {};

    if (!full_name?.trim() || !email?.trim() || !motivation?.trim()) {
      return res.status(400).json({
        error: 'Full name, email address, and motivation are required.',
      });
    }

    let avatarUrl = null;
    if (req.file) {
      const uploaded = await saveUploadedFile({
        folder: 'applications',
        userId: req.user?.id || 'public',
        file: req.file,
      });
      avatarUrl = uploaded.fileUrl;
    }

    const parsedSkills = Array.isArray(skills)
      ? skills.map((s) => String(s).trim()).filter(Boolean)
      : String(skills || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const now = new Date().toISOString();
    const payload = {
      user_id: req.user?.id || null,
      full_name: full_name.trim(),
      email: email.trim(),
      avatar_url: avatarUrl,
      role_interest: role_interest.trim(),
      domain_interest: domain_interest.trim(),
      skills: parsedSkills,
      portfolio_url: portfolio_url.trim(),
      motivation: motivation.trim(),
      status: 'Submitted',
      created_at: now,
      updated_at: now,
    };

    const ref = await firestore.collection('applications').add(payload);

    if (req.user?.id) {
      await firestore.collection('notifications').add({
        user_id: req.user.id,
        title: 'Membership Application Received',
        message: `Thank you for applying as a ${payload.role_interest}. Your application is now Submitted.`,
        type: 'application',
        is_read: false,
        related_id: ref.id,
        created_at: now,
      });
    }

    return res.status(201).json({ application: { id: ref.id, ...payload } });
  } catch (err) {
    return next(err);
  }
});

export default router;
