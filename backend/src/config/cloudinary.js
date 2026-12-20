import { v2 as cloudinary } from 'cloudinary';
import { env, isCloudinaryConfigured } from './env.js';

let configured = false;

function ensureCloudinaryConfigured() {
  if (configured || !isCloudinaryConfigured()) return isCloudinaryConfigured();

  if (env.cloudinaryUrl) {
    const parsed = new URL(env.cloudinaryUrl.replace(/^cloudinary:\/\//, 'https://'));
    cloudinary.config({
      cloud_name: parsed.hostname,
      api_key: decodeURIComponent(parsed.username),
      api_secret: decodeURIComponent(parsed.password),
      secure: true,
    });
  } else {
    cloudinary.config({
      cloud_name: env.cloudinaryCloudName,
      api_key: env.cloudinaryApiKey,
      api_secret: env.cloudinaryApiSecret,
      secure: true,
    });
  }

  configured = true;
  return true;
}

/**
 * Uploads a file buffer (images, PDFs, docs, or other files) to Cloudinary.
 */
export function uploadBufferToCloudinary({ buffer, folder, filename }) {
  if (!ensureCloudinaryConfigured()) {
    throw new Error('Cloudinary is not configured.');
  }

  const safeBase = filename.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9._-]/g, '_');

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `shaivika-labs/${folder}`,
        public_id: `${Date.now()}-${safeBase}`,
        resource_type: 'auto',
        use_filename: true,
        unique_filename: false,
      },
      (err, result) => {
        if (err || !result) {
          return reject(err || new Error('Cloudinary upload failed.'));
        }
        return resolve({
          filePath: result.public_id,
          fileUrl: result.secure_url,
          resourceType: result.resource_type,
          bytes: result.bytes,
        });
      }
    );

    stream.end(buffer);
  });
}
