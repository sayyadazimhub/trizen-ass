import asyncHandler from '../utils/asyncHandler.js';
import { successResponse } from '../utils/response.js';
import * as adminService from '../services/admin.service.js';
import * as applicationService from '../services/application.service.js';
import { getFileUrl } from '../utils/fileHelper.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await adminService.getDashboardStats();
  successResponse(res, 200, 'Dashboard stats retrieved', { stats });
});

export const getProviders = asyncHandler(async (req, res) => {
  const data = await adminService.getProviders(req.query);
  successResponse(res, 200, 'Providers retrieved', data);
});

export const getProviderById = asyncHandler(async (req, res) => {
  const data = await adminService.getProviderById(req.params.id);
  const documents = data.documents.map((d) => ({
    ...d.toObject(),
    url: getFileUrl(req, d.filePath),
  }));
  successResponse(res, 200, 'Provider retrieved', { ...data, documents });
});

export const getApplications = asyncHandler(async (req, res) => {
  const data = await adminService.getAllApplications(req.query);
  successResponse(res, 200, 'Applications retrieved', data);
});

export const getDocuments = asyncHandler(async (req, res) => {
  const data = await adminService.getAllDocuments(req.query);
  const documents = data.documents.map((d) => ({
    ...d.toObject(),
    url: getFileUrl(req, d.filePath),
  }));
  successResponse(res, 200, 'Documents retrieved', { documents, pagination: data.pagination });
});

export const approveApplication = asyncHandler(async (req, res) => {
  const application = await applicationService.approveApplication(req.params.id, req.user._id);
  successResponse(res, 200, 'Application approved', { application });
});

export const rejectApplication = asyncHandler(async (req, res) => {
  const application = await applicationService.rejectApplication(
    req.params.id,
    req.user._id,
    req.body
  );
  successResponse(res, 200, 'Application rejected', { application });
});
