import { Router } from 'express';
import { searchProviders, getProviderDetails } from '../controllers/customer.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = Router();

// Customers must be logged in to view and search providers (or we could make it public)
// Let's make it require authentication as a CUSTOMER
router.use(authenticate, authorize('CUSTOMER'));

router.get('/providers', searchProviders);
router.get('/providers/:id', getProviderDetails);

export default router;
