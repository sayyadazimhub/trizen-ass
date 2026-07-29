import { Router } from 'express';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  hardDeleteCategory,
} from '../controllers/category.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { optionalAuthenticate } from '../middleware/optionalAuth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { validate, categorySchema } from '../validators/application.validator.js';

const router = Router();

router.get('/', optionalAuthenticate, getCategories);
router.post('/', authenticate, authorize('ADMIN'), validate(categorySchema), createCategory);
router.put('/:id', authenticate, authorize('ADMIN'), validate(categorySchema), updateCategory);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteCategory);
router.delete('/:id/hard', authenticate, authorize('ADMIN'), hardDeleteCategory);

export default router;
