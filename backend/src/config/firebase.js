import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, getApps, getApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { getStorage } from 'firebase-admin/storage';
import {
  env,
  getMissingFirebaseVars,
  getParsedServiceAccount,
  isFirebaseConfigured,
} from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '../..');

function resolveServiceAccountCredential() {
  const fromJson = getParsedServiceAccount();
  if (fromJson) return fromJson;

  if (env.firebaseServiceAccountPath) {
    const resolved = path.isAbsolute(env.firebaseServiceAccountPath)
      ? env.firebaseServiceAccountPath
      : path.resolve(BACKEND_ROOT, env.firebaseServiceAccountPath);
    if (fs.existsSync(resolved)) {
      return JSON.parse(fs.readFileSync(resolved, 'utf8'));
    }
  }

  if (env.firebaseProjectId && env.firebaseClientEmail && env.firebasePrivateKey) {
    return {
      projectId: env.firebaseProjectId,
      clientEmail: env.firebaseClientEmail,
      privateKey: env.firebasePrivateKey,
    };
  }

  return null;
}

let appInstance = null;
let initError = null;

if (isFirebaseConfigured()) {
  try {
    const serviceAccount = resolveServiceAccountCredential();
    if (!serviceAccount) {
      initError = 'Firebase service account credentials could not be loaded.';
    } else if (getApps().length > 0) {
      appInstance = getApp();
    } else {
      const options = {
        credential: cert(serviceAccount),
      };
      if (env.firebaseStorageBucket) {
        options.storageBucket = env.firebaseStorageBucket;
      }
      appInstance = initializeApp(options);
    }
  } catch (err) {
    initError = err.message;
    console.error('[Firebase Init Error]', err.message);
  }
}

export const firebaseApp = appInstance;
export const firestore = appInstance ? getFirestore(appInstance) : null;
export const firebaseAuth = appInstance ? getAuth(appInstance) : null;
export const firebaseStorageBucket =
  appInstance && env.firebaseStorageBucket ? getStorage(appInstance).bucket(env.firebaseStorageBucket) : null;
export const firebaseInitError = initError;

export function requireConfiguredFirebase(res) {
  if (!isFirebaseConfigured() || !firestore || !firebaseAuth) {
    res.status(503).json({
      error: initError || 'Firebase is not configured on the backend server.',
      code: 'FIREBASE_NOT_CONFIGURED',
      missingEnvVars: getMissingFirebaseVars(),
    });
    return false;
  }
  return true;
}
