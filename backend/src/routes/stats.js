import express from 'express';
import { getMissingFirebaseVars, isFirebaseConfigured } from '../config/env.js';
import { firestore } from '../config/firebase.js';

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
    const [learningSnap, innovatorsSnap, membersSnap, ideasSnap] = await Promise.all([
      firestore.collection('learning_resources').where('is_published', '==', true).count().get(),
      firestore
        .collection('profiles')
        .where('category', 'in', ['Innovators', 'Researchers'])
        .count()
        .get(),
      firestore.collection('profiles').where('is_public', '==', true).count().get(),
      firestore.collection('ideas').count().get(),
    ]);

    return res.json({
      configured: true,
      schemaReady: true,
      learningPaths: learningSnap.data().count ?? 0,
      innovators: innovatorsSnap.data().count ?? 0,
      communityMembers: membersSnap.data().count ?? 0,
      ideasCount: ideasSnap.data().count ?? 0,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
