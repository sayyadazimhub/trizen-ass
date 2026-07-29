import { z } from 'zod';

export const rejectSchema = z.object({
  rejectionReason: z.string().min(3, 'Rejection reason is required'),
  rejectionRemarks: z.string().min(10, 'Rejection remarks must be at least 10 characters'),
});

export const categorySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().optional(),
  icon: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const validate = (schema) => (req, res, next) => {
  try {
    schema.parse(req.body);
    next();
  } catch (error) {
    next(error);
  }
};
