import express from 'express';
import { getMissingFirebaseVars, isCloudinaryConfigured, isFirebaseConfigured } from '../config/env.js';
import { firestore, firebaseInitError } from '../config/firebase.js';

const router = express.Router();

router.get('/', async (_req, res) => {
  const configured = isFirebaseConfigured();
  const missingEnvVars = getMissingFirebaseVars();

  let databaseConnected = false;
  let dbError = firebaseInitError || null;

  if (configured && firestore) {
    try {
      await firestore.collection('profiles').limit(1).get();
      databaseConnected = true;
    } catch (err) {
      dbError = err.message;
    }
  }

  res.json({
    ok: true,
    service: 'shaivika-labs-api',
    database: 'firebase-firestore',
    firebaseConfigured: configured,
    cloudinaryConfigured: isCloudinaryConfigured(),
    databaseConnected,
    missingEnvVars,
    dbError,
    timestamp: new Date().toISOString(),
  });
});

export default router;
