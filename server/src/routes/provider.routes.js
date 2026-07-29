import { Router } from 'express';
import { getProfile, updateProfile, getDashboard } from '../controllers/provider.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { validate, profileUpdateSchema } from '../validators/provider.validator.js';

const router = Router();

router.use(authenticate, authorize('PROVIDER'));

router.get('/profile', getProfile);
router.put('/profile', validate(profileUpdateSchema), updateProfile);
router.get('/dashboard', getDashboard);

export default router;
