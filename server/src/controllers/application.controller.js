import asyncHandler from '../utils/asyncHandler.js';
import { successResponse, errorResponse } from '../utils/response.js';
import * as applicationService from '../services/application.service.js';

export const getMyApplication = asyncHandler(async (req, res) => {
  const application = await applicationService.getApplicationByUserId(req.user._id);
  successResponse(res, 200, 'Application retrieved', { application });
});

export const saveDraft = asyncHandler(async (req, res) => {
  const application = await applicationService.saveDraft(req.user._id);
  successResponse(res, 200, 'Draft saved', { application });
});

export const submitApplication = asyncHandler(async (req, res) => {
  try {
    const application = await applicationService.submitApplication(req.user._id);
    successResponse(res, 200, 'Application submitted successfully', { application });
  } catch (error) {
    if (error.errors) {
      return errorResponse(res, error.statusCode || 400, error.message, error.errors);
    }
    throw error;
  }
});
