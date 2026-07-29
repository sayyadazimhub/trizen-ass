import { Router } from 'express';
import {
  uploadDocument,
  getDocuments,
  deleteDocument,
  serveFile,
} from '../controllers/document.controller.js';
import { upload, handleUploadError } from '../middleware/upload.middleware.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

import path from 'path';
import { fileURLToPath } from 'url';

const router = Router();

router.get(/^\/files\/(.+)/, authenticate, serveFile);
router.post('/upload', authenticate, authorize('PROVIDER'), upload.single('file'), handleUploadError, uploadDocument);
router.get('/', authenticate, authorize('PROVIDER'), getDocuments);
router.delete('/:id', authenticate, authorize('PROVIDER'), deleteDocument);

export default router;
