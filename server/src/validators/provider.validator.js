import { z } from 'zod';

export const basicInfoSchema = z.object({
  gender: z.enum(['MALE', 'FEMALE', 'OTHER', '']).optional(),
  dateOfBirth: z.string().optional().nullable(),
});

export const categoriesSchema = z.object({
  serviceCategories: z.array(z.string()).min(1, 'Select at least one category'),
});

export const skillsSchema = z.object({
  skills: z.array(z.string()).min(1, 'Add at least one skill'),
  yearsOfExperience: z.number().min(0).max(50),
  professionalDescription: z.string().min(20, 'Description must be at least 20 characters'),
  previousExperience: z.string().optional(),
  certifications: z.string().optional(),
});

export const locationSchema = z.object({
  serviceLocation: z.object({
    address: z.string().min(5, 'Address is required'),
    city: z.string().min(2, 'City is required'),
    state: z.string().min(2, 'State is required'),
    country: z.string().min(2, 'Country is required'),
    pincode: z.string().min(4, 'Pincode is required'),
    serviceRadius: z.number().min(1).max(100),
  }),
});

export const profileUpdateSchema = z.object({
  gender: z.enum(['MALE', 'FEMALE', 'OTHER', '']).optional(),
  dateOfBirth: z.string().optional().nullable(),
  skills: z.array(z.string()).optional(),
  yearsOfExperience: z.number().min(0).max(50).optional(),
  professionalDescription: z.string().optional(),
  previousExperience: z.string().optional(),
  certifications: z.string().optional(),
  serviceCategories: z.array(z.string()).optional(),
  serviceLocation: z.object({
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
    pincode: z.string().optional(),
    serviceRadius: z.number().min(1).max(100).optional(),
  }).optional(),
});

export const validate = (schema) => (req, res, next) => {
  try {
    schema.parse(req.body);
    next();
  } catch (error) {
    next(error);
  }
};
