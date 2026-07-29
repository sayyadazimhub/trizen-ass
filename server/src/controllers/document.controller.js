import asyncHandler from '../utils/asyncHandler.js';
import path from 'path';
import { successResponse } from '../utils/response.js';
import * as documentService from '../services/document.service.js';
import { getFileUrl } from '../utils/fileHelper.js';

export const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    const err = new Error('No file uploaded');
    err.statusCode = 400;
    throw err;
  }
  const { documentType } = req.body;
  if (!documentType) {
    const err = new Error('Document type is required');
    err.statusCode = 400;
    throw err;
  }
  const doc = await documentService.uploadDocument(req.user._id, req.file, documentType);
  successResponse(res, 201, 'Document uploaded', {
    document: { ...doc.toObject(), url: getFileUrl(req, doc.filePath) },
  });
});

export const getDocuments = asyncHandler(async (req, res) => {
  const documents = await documentService.getDocuments(req.user._id);
  const docsWithUrl = documents.map((d) => ({
    ...d.toObject(),
    url: getFileUrl(req, d.filePath),
  }));
  successResponse(res, 200, 'Documents retrieved', { documents: docsWithUrl });
});

export const deleteDocument = asyncHandler(async (req, res) => {
  await documentService.deleteDocument(req.user._id, req.params.id);
  successResponse(res, 200, 'Document deleted');
});

export const serveFile = asyncHandler(async (req, res) => {
  const filePath = decodeURIComponent(req.params[0]);
  const absolutePath = path.resolve(process.cwd(), filePath);
  const uploadsRoot = path.resolve(process.cwd(), 'uploads');
  if (!absolutePath.startsWith(uploadsRoot)) {
    const err = new Error('Invalid file path');
    err.statusCode = 403;
    throw err;
  }
  res.sendFile(absolutePath);
});
