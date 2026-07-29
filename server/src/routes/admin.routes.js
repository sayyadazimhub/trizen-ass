import { Router } from 'express';
import {
  getDashboardStats,
  getProviders,
  getProviderById,
  getApplications,
  getDocuments,
  approveApplication,
  rejectApplication,
} from '../controllers/admin.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { validate, rejectSchema } from '../validators/application.validator.js';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/dashboard/stats', getDashboardStats);
router.get('/providers', getProviders);
router.get('/providers/:id', getProviderById);
router.get('/applications', getApplications);
router.get('/documents', getDocuments);
router.patch('/applications/:id/approve', approveApplication);
router.patch('/applications/:id/reject', validate(rejectSchema), rejectApplication);

export default router;
