import express from 'express';
import { getMissingFirebaseVars, isFirebaseConfigured } from '../config/env.js';
import { firestore } from '../config/firebase.js';
import { getCached, setCached } from '../lib/memoryCache.js';

const router = express.Router();

/**
 * GET /api/stats
 * Queries live Cloud Firestore counts for the Home page statistics bar.
 */
router.get('/', async (_req, res, next) => {
  if (!isFirebaseConfigured() || !firestore) {
    return res.json({
      configured: false,
      missingEnvVars: getMissingFirebaseVars(),
      learningPaths: null,
      innovators: null,
      communityMembers: null,
      ideasCount: null,
    });
  }

  try {
    const cached = getCached('stats:home');
    if (cached) {
      return res.json(cached);
    }

    const [learningSnap, innovatorsSnap, membersSnap, ideasSnap] = await Promise.all([
      firestore.collection('learning_resources').where('is_published', '==', true).count().get(),
      firestore
        .collection('applications')
        .where('status', '==', 'Approved')
        .count()
        .get(),
      firestore.collection('applications').where('status', '==', 'Approved').count().get(),
      firestore.collection('ideas').count().get(),
    ]);

    const payload = {
      configured: true,
      schemaReady: true,
      learningPaths: learningSnap.data().count ?? 0,
      innovators: innovatorsSnap.data().count ?? 0,
      communityMembers: membersSnap.data().count ?? 0,
      ideasCount: ideasSnap.data().count ?? 0,
    };
    setCached('stats:home', payload, 15000);
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

export default router;
