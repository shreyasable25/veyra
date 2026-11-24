/**
 * Image uploads (profile photos, project covers, catalogue images).
 * API mode: POST /uploads (multipart, field "file") → { url }
 * Local mode: the image is resized in the browser and stored as a data URL.
 */
import { USE_API } from '../api/config';
import { api, ApiError } from '../api/client';

export const MAX_UPLOAD_MB = 5;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

export function validateImage(file) {
  if (!file) throw new ApiError('Choose an image to upload');
  if (!ACCEPTED.includes(file.type)) throw new ApiError('Please upload a JPG, PNG or WebP image');
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) throw new ApiError(`Images must be under ${MAX_UPLOAD_MB} MB`);
}

/** Resizes an image in the browser to keep localStorage small */
export function resizeImage(file, maxSize = 900, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new ApiError("Couldn't read that file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new ApiError("That file doesn't look like a valid image"));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/** Returns a URL (remote in API mode, data URL locally) */
export async function uploadImage(file, { maxSize = 900, purpose = 'general' } = {}) {
  validateImage(file);
  if (!USE_API) return resizeImage(file, maxSize);
  const form = new FormData();
  form.append('file', file);
  form.append('purpose', purpose);
  const { url } = await api.upload('/uploads', form);
  return url;
}
