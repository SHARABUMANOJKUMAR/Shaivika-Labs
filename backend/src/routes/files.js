import express from 'express';
import { firestore, requireConfiguredFirebase } from '../config/firebase.js';

const router = express.Router();

/**
 * GET /api/files/:id
 * Streams a file (image, PDF, doc) stored in Cloud Firestore `uploaded_files`.
 */
router.get('/:id', async (req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;

  try {
    const docRef = firestore.collection('uploaded_files').doc(req.params.id);
    const snap = await docRef.get();
    if (!snap.exists) {
      return res.status(404).json({ error: 'File not found.' });
    }

    const meta = snap.data();
    let base64Data = meta.data_base64 || '';

    if (meta.is_chunked) {
      const chunkSnap = await docRef.collection('chunks').orderBy('index', 'asc').get();
      base64Data = chunkSnap.docs.map((d) => d.data()?.data || '').join('');
    }

    const buffer = Buffer.from(base64Data, 'base64');
    res.setHeader('Content-Type', meta.content_type || 'application/octet-stream');
    res.setHeader('Content-Length', buffer.length);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    if (meta.filename) {
      res.setHeader('Content-Disposition', `inline; filename="${meta.filename}"`);
    }
    return res.send(buffer);
  } catch (err) {
    return next(err);
  }
});

export default router;
