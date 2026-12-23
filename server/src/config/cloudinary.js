import { v2 as cloudinary } from 'cloudinary';
import env from './env.js';
import logger from '../utils/logger.js';

let configured = false;

/**
 * Configure Cloudinary lazily. If credentials are absent we keep running in a
 * degraded mode where uploads return a descriptive error (no local disk writes).
 */
function configure() {
  if (configured) return cloudinary;
  if (!env.cloudinary.cloudName || !env.cloudinary.apiKey || !env.cloudinary.apiSecret) {
    logger.warn('Cloudinary credentials missing - file uploads disabled.');
    return null;
  }
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
  configured = true;
  return cloudinary;
}

export function getCloudinary() {
  return configure();
}

/**
 * Upload a data-URI / base64 payload to Cloudinary.
 * Returns { public_id, secure_url, format, width, height } or throws.
 */
export async function uploadImage(base64DataUri, options = {}) {
  const cld = getCloudinary();
  if (!cld) {
    throw new Error('Cloudinary is not configured. Set CLOUDINARY_* env vars.');
  }
  const res = await cld.uploader.upload(base64DataUri, {
    folder: options.folder || env.cloudinary.folder,
    resource_type: options.resourceType || 'auto',
    transformation: options.transformation,
  });
  return {
    public_id: res.public_id,
    secure_url: res.secure_url,
    format: res.format,
    width: res.width,
    height: res.height,
  };
}

export default { getCloudinary, uploadImage };
