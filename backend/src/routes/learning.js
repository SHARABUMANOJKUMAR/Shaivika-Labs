import express from 'express';
import { firestore, requireConfiguredFirebase } from '../config/firebase.js';
import { serializeDocs, sortByDateDesc } from '../lib/firestoreHelpers.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;

  try {
    const { domain = 'All', level = 'All', search = '' } = req.query;
    const snap = await firestore
      .collection('learning_resources')
      .where('is_published', '==', true)
      .get();

    let resources = sortByDateDesc(serializeDocs(snap));

    if (domain && domain !== 'All') {
      resources = resources.filter((item) => item.domain === domain);
    }
    if (level && level !== 'All') {
      resources = resources.filter((item) => item.level === level);
    }
    if (search.trim()) {
      const term = search.trim().toLowerCase();
      resources = resources.filter((item) =>
        `${item.title || ''} ${item.description || ''}`.toLowerCase().includes(term)
      );
    }

    return res.json({ resources });
  } catch (err) {
    return next(err);
  }
});

export default router;
