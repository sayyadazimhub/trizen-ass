import asyncHandler from '../utils/asyncHandler.js';
import { successResponse } from '../utils/response.js';
import * as categoryService from '../services/category.service.js';

export const getCategories = asyncHandler(async (req, res) => {
  const activeOnly = req.user?.role !== 'ADMIN';
  const categories = await categoryService.getCategories(activeOnly);
  successResponse(res, 200, 'Categories retrieved', { categories });
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.createCategory(req.body);
  successResponse(res, 201, 'Category created', { category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, req.body);
  successResponse(res, 200, 'Category updated', { category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.deleteCategory(req.params.id);
  successResponse(res, 200, 'Category deactivated', { category });
});

export const hardDeleteCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.hardDeleteCategory(req.params.id);
  successResponse(res, 200, 'Category permanently deleted', { category });
});
