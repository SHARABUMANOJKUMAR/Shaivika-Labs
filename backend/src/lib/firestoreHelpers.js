import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { firebaseStorageBucket, firestore } from '../config/firebase.js';
import { isCloudinaryConfigured } from '../config/env.js';
import { uploadBufferToCloudinary } from '../config/cloudinary.js';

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

const FIRESTORE_CHUNK_SIZE = 500000;

/**
 * Uploads a file (images, docs, PDFs, general files) directly to Cloud Firestore
 * (`uploaded_files` collection, chunked automatically for files > 500 KB base64)
 * so all media persists in Firestore without requiring Firebase Storage billing.
 * Falls back to local disk under /uploads if Firestore is not configured.
 */
export async function saveUploadedFile({ folder, userId, file }) {
  const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
  const relativePath = `${folder}/${userId}/${Date.now()}-${safeName}`;

  if (firestore) {
    const base64 = file.buffer.toString('base64');
    const now = new Date().toISOString();
    const isChunked = base64.length > FIRESTORE_CHUNK_SIZE;

    const docRef = await firestore.collection('uploaded_files').add({
      filename: safeName,
      content_type: file.mimetype || 'application/octet-stream',
      size_bytes: file.size || file.buffer.length,
      folder,
      user_id: userId,
      is_chunked: isChunked,
      data_base64: isChunked ? '' : base64,
      created_at: now,
    });

    if (isChunked) {
      const chunks = [];
      for (let i = 0; i < base64.length; i += FIRESTORE_CHUNK_SIZE) {
        chunks.push({ index: chunks.length, data: base64.slice(i, i + FIRESTORE_CHUNK_SIZE) });
      }
      await Promise.all(
        chunks.map((chunk) =>
          docRef.collection('chunks').doc(String(chunk.index).padStart(5, '0')).set(chunk)
        )
      );
    }

    return {
      filePath: `firestore:${docRef.id}`,
      fileUrl: `/api/files/${docRef.id}`,
    };
  }

  if (isCloudinaryConfigured()) {
    try {
      const uploaded = await uploadBufferToCloudinary({
        buffer: file.buffer,
        folder: `${folder}/${userId}`,
        filename: safeName,
      });
      return { filePath: uploaded.filePath, fileUrl: uploaded.fileUrl };
    } catch (err) {
      console.warn('[Cloudinary upload fallback]', err.message);
    }
  }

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
