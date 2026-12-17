import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { firestore } from '../config/firebase.js';
import { serializeDoc, serializeDocs, sortByDateDesc } from '../lib/firestoreHelpers.js';

const router = express.Router();

/**
 * GET /api/dashboard
 * Returns authenticated user's profile, ideas, status, reach, collaborators,
 * recent notifications, and application status from Cloud Firestore.
 */
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [profileSnap, ideasSnap, notificationsSnap, reqConnsSnap, recConnsSnap, appsSnap] =
      await Promise.all([
        firestore.collection('profiles').doc(userId).get(),
        firestore.collection('ideas').where('user_id', '==', userId).get(),
        firestore.collection('notifications').where('user_id', '==', userId).get(),
        firestore
          .collection('community_connections')
          .where('requester_id', '==', userId)
          .where('status', '==', 'connected')
          .get(),
        firestore
          .collection('community_connections')
          .where('recipient_id', '==', userId)
          .where('status', '==', 'connected')
          .get(),
        firestore.collection('applications').where('user_id', '==', userId).get(),
      ]);

    const ideas = sortByDateDesc(serializeDocs(ideasSnap));
    const notifications = sortByDateDesc(serializeDocs(notificationsSnap)).slice(0, 10);
    const applications = sortByDateDesc(serializeDocs(appsSnap)).slice(0, 5);

    const latestIdea = ideas[0] || null;
    const totalReach = ideas.reduce((sum, item) => sum + (item.reach_count || 0), 0);
    const ideaCollaborators = ideas.reduce((sum, item) => sum + (item.collaborators_count || 0), 0);
    const connectedPeers = reqConnsSnap.size + recConnsSnap.size;

    const latestApplication = applications[0] || null;
    const currentStatus = latestIdea
      ? latestIdea.status
      : latestApplication
      ? latestApplication.status
      : null;

    return res.json({
      profile: serializeDoc(profileSnap),
      summary: {
        submittedIdeasCount: ideas.length,
        currentStatus,
        totalReach,
        collaboratorsCount: ideaCollaborators + connectedPeers,
      },
      latestIdea,
      ideas,
      notifications,
      applications,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
