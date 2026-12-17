import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { firebaseStorageBucket } from '../config/firebase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads');

function toIsoValue(val) {
  if (!val) return val;
  if (typeof val?.toDate === 'function') {
    return val.toDate().toISOString();
  }
  if (val instanceof Date) {
    return val.toISOString();
  }
  return val;
}

export function serializeDoc(doc) {
  if (!doc || !doc.exists) return null;
  const raw = doc.data() || {};
  const result = { id: doc.id };
  for (const [key, val] of Object.entries(raw)) {
    result[key] = toIsoValue(val);
  }
  return result;
}

export function serializeDocs(snapshot) {
  if (!snapshot || snapshot.empty) return [];
  return snapshot.docs.map(serializeDoc).filter(Boolean);
}

export function sortByDateDesc(items, field = 'created_at') {
  return [...items].sort((a, b) => {
    const tA = a?.[field] ? new Date(a[field]).getTime() : 0;
    const tB = b?.[field] ? new Date(b[field]).getTime() : 0;
    return tB - tA;
  });
}

export function sortByDateAsc(items, field = 'event_date') {
  return [...items].sort((a, b) => {
    const tA = a?.[field] ? new Date(a[field]).getTime() : 0;
    const tB = b?.[field] ? new Date(b[field]).getTime() : 0;
    return tA - tB;
  });
}

/**
 * Uploads a file to Firebase Storage when configured, or falls back to local disk
 * under /uploads so attachments and avatars also work on Firebase Spark plans.
 */
export async function saveUploadedFile({ folder, userId, file }) {
  const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
  const relativePath = `${folder}/${userId}/${Date.now()}-${safeName}`;

  if (firebaseStorageBucket) {
    try {
      const bucketFile = firebaseStorageBucket.file(relativePath);
      await bucketFile.save(file.buffer, {
        metadata: { contentType: file.mimetype },
      });
      const [signedUrl] = await bucketFile.getSignedUrl({
        action: 'read',
        expires: Date.now() + 1000 * 60 * 60 * 24 * 365,
      });
      return { filePath: relativePath, fileUrl: signedUrl };
    } catch (err) {
      console.warn('[Firebase Storage fallback to /uploads]', err.message);
    }
  }

  const diskPath = path.join(UPLOADS_ROOT, relativePath);
  const diskDir = path.dirname(diskPath);
  if (!fs.existsSync(diskDir)) {
    fs.mkdirSync(diskDir, { recursive: true });
  }
  fs.writeFileSync(diskPath, file.buffer);
  return {
    filePath: relativePath,
    fileUrl: `/uploads/${relativePath}`,
  };
}
