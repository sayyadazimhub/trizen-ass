import { Router } from 'express';
import {
  getMyApplication,
  saveDraft,
  submitApplication,
} from '../controllers/application.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = Router();

router.use(authenticate, authorize('PROVIDER'));

router.get('/me', getMyApplication);
router.post('/draft', saveDraft);
router.post('/submit', submitApplication);

export default router;
