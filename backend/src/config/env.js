import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config();

function parseServiceAccountJson(raw) {
  if (!raw || raw.includes('your-project-id')) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID || '',
  firebaseClientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
  firebasePrivateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
  firebaseStorageBucket: process.env.FIREBASE_STORAGE_BUCKET || '',
  firebaseServiceAccountJson: process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '',
  firebaseServiceAccountPath: process.env.FIREBASE_SERVICE_ACCOUNT_PATH || '',
  cloudinaryUrl: process.env.CLOUDINARY_URL || '',
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
  adminUsername: process.env.ADMIN_USERNAME || '',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  adminTokenSecret: process.env.ADMIN_TOKEN_SECRET || crypto.randomBytes(32).toString('hex'),
};

export function getParsedServiceAccount() {
  return parseServiceAccountJson(env.firebaseServiceAccountJson);
}

export function getMissingFirebaseVars() {
  if (env.firebaseServiceAccountPath && !env.firebaseServiceAccountPath.includes('path/to')) {
    return [];
  }
  if (getParsedServiceAccount()) {
    return [];
  }
  const missing = [];
  if (!env.firebaseProjectId || env.firebaseProjectId.includes('your-project-id')) {
    missing.push('FIREBASE_PROJECT_ID');
  }
  if (!env.firebaseClientEmail || env.firebaseClientEmail.includes('your-client-email')) {
    missing.push('FIREBASE_CLIENT_EMAIL');
  }
  if (!env.firebasePrivateKey || env.firebasePrivateKey.includes('YOUR_PRIVATE_KEY')) {
    missing.push('FIREBASE_PRIVATE_KEY');
  }
  return missing;
}

export function isFirebaseConfigured() {
  return getMissingFirebaseVars().length === 0;
}

export function isCloudinaryConfigured() {
  if (env.cloudinaryUrl && !env.cloudinaryUrl.includes('<your_api_key>')) {
    return true;
  }
  return Boolean(env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret);
}
