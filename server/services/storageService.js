import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';

const UPLOAD_DIR = path.resolve(process.cwd(), 'protected_uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const isCloudinaryConfigured = () =>
  Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
      'text/plain',
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Allowed: PDF, JPEG, PNG, WEBP, TXT'));
    }
  },
});

export async function saveProtectedFile(file, folder = 'records') {
  if (!file) throw new Error('No file provided');
  const ext = path.extname(file.originalname || '') || '.bin';
  const safeKey = `${folder}__${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;

  if (isCloudinaryConfigured()) {
    const b64 = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
    const result = await cloudinary.uploader.upload(b64, {
      folder: `newtech_healthcare/${folder}`,
      resource_type: 'auto',
      type: 'authenticated',
    });
    return {
      fileKey: `cld:${result.public_id}`,
      originalName: file.originalname,
      mimeType: file.mimetype,
      provider: 'cloudinary',
    };
  }

  const targetPath = path.join(UPLOAD_DIR, safeKey);
  await fs.promises.writeFile(targetPath, file.buffer);
  return {
    fileKey: safeKey,
    originalName: file.originalname,
    mimeType: file.mimetype,
    provider: 'local_protected',
  };
}

export function resolveLocalFilePath(fileKey) {
  if (!fileKey || fileKey.includes('..') || fileKey.includes('/') || fileKey.includes('\\')) {
    return null;
  }
  const fullPath = path.join(UPLOAD_DIR, fileKey);
  if (!fs.existsSync(fullPath)) return null;
  return fullPath;
}

