import asyncHandler from '../utils/asyncHandler.js';
import { successResponse } from '../utils/response.js';
import * as authService from '../services/auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const { confirmPassword, ...data } = req.body;
  const result = await authService.registerUser(data);
  successResponse(res, 201, 'Registration successful', result);
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body);
  successResponse(res, 200, 'Login successful', result);
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getUserById(req.user._id);
  successResponse(res, 200, 'User retrieved', { user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile(req.user._id, req.body);
  successResponse(res, 200, 'Profile updated successfully', { user });
});

export const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user._id, req.body);
  successResponse(res, 200, 'Password changed successfully');
});
