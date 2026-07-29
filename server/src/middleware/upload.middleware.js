import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { sanitizeFilename } from '../utils/fileHelper.js';
import env from '../config/env.js';

const isVercel = process.env.VERCEL === '1';
const basePath = isVercel ? '/tmp/uploads' : 'uploads';

const UPLOAD_DIRS = {
  PROFILE_PHOTO: `${basePath}/profiles`,
  GOVERNMENT_ID: `${basePath}/identity`,
  ADDRESS_PROOF: `${basePath}/address-proof`,
  EXPERIENCE_CERTIFICATE: `${basePath}/certificates`,
  OTHER: `${basePath}/other`,
};

Object.values(UPLOAD_DIRS).forEach((dir) => {
  try {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  } catch (err) {
    console.warn(`Note: Skipping directory creation for ${dir} (expected on Vercel)`);
  }
});

const ALLOWED_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const docType = req.body.documentType || 'OTHER';
    const dir = UPLOAD_DIRS[docType] || UPLOAD_DIRS.OTHER;
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${unique}-${sanitizeFilename(path.basename(file.originalname, ext))}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIMES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, WebP, and PDF are allowed.'), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: env.maxFileSize },
});

export const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: `File too large. Maximum size is ${env.maxFileSize / 1024 / 1024}MB`,
      });
    }
    return res.status(400).json({ success: false, message: err.message });
  }
  if (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
  next();
};
