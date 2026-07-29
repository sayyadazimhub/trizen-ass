import asyncHandler from '../utils/asyncHandler.js';
import { successResponse } from '../utils/response.js';
import * as providerService from '../services/provider.service.js';

export const getProfile = asyncHandler(async (req, res) => {
  const data = await providerService.getProfileWithApplication(req.user._id);
  successResponse(res, 200, 'Profile retrieved', data);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const profile = await providerService.updateProfile(req.user._id, req.body);
  successResponse(res, 200, 'Profile updated', { profile });
});

export const getDashboard = asyncHandler(async (req, res) => {
  const data = await providerService.getProfileWithApplication(req.user._id);
  successResponse(res, 200, 'Dashboard data retrieved', data);
});
