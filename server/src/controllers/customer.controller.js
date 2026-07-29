import asyncHandler from '../utils/asyncHandler.js';
import { successResponse } from '../utils/response.js';
import * as customerService from '../services/customer.service.js';

export const searchProviders = asyncHandler(async (req, res) => {
  const data = await customerService.getApprovedProviders(req.query);
  successResponse(res, 200, 'Providers retrieved', data);
});

export const getProviderDetails = asyncHandler(async (req, res) => {
  const data = await customerService.getProviderProfile(req.params.id);
  successResponse(res, 200, 'Provider details retrieved', data);
});
