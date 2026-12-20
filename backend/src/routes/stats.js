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
      eventsCount: null,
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

    const [eventsSnap, teamSnap, approvedAppsSnap, ideasSnap] = await Promise.all([
      firestore.collection('events').get(),
      firestore.collection('team_spotlight').count().get(),
      firestore.collection('applications').where('status', '==', 'Approved').count().get(),
      firestore.collection('ideas').count().get(),
    ]);

    const eventsCount = eventsSnap.docs.filter((d) => d.data()?.is_published !== false).length;
    const teamCount = teamSnap.data().count ?? 0;
    const approvedCount = approvedAppsSnap.data().count ?? 0;
    const ideasCount = ideasSnap.data().count ?? 0;

    const payload = {
      configured: true,
      schemaReady: true,
      eventsCount,
      innovators: teamCount + ideasCount,
      communityMembers: approvedCount,
      ideasCount,
    };
    setCached('stats:home', payload, 15000);
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

export default router;
