import path from 'path';
import fs from 'fs';

export const deleteFile = (filePath) => {
  if (!filePath) return;
  const fullPath = path.join(process.cwd(), filePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

export const getFileUrl = (req, filePath) => {
  if (!filePath) return null;
  return `${req.protocol}://${req.get('host')}/api/documents/files/${encodeURIComponent(filePath)}`;
};

export const sanitizeFilename = (filename) =>
  filename.replace(/[^a-zA-Z0-9.-]/g, '_');
