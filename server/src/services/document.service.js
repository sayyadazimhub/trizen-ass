import Document from '../models/Document.js';
import ProviderProfile from '../models/ProviderProfile.js';
import { deleteFile } from '../utils/fileHelper.js';
import { calculateProfileCompletion } from './provider.service.js';

export const uploadDocument = async (userId, file, documentType) => {
  const profile = await ProviderProfile.findOne({ userId });
  if (!profile) {
    const err = new Error('Profile not found');
    err.statusCode = 404;
    throw err;
  }

  const existing = await Document.findOne({ providerId: profile._id, documentType });
  if (existing) {
    deleteFile(existing.filePath);
    await Document.deleteOne({ _id: existing._id });
  }

  const doc = await Document.create({
    providerId: profile._id,
    documentType,
    fileName: file.originalname,
    filePath: file.path.replace(/\\/g, '/'),
    mimeType: file.mimetype,
    fileSize: file.size,
  });

  if (documentType === 'PROFILE_PHOTO') {
    profile.profilePhoto = doc.filePath;
    const allDocs = await Document.find({ providerId: profile._id });
    profile.profileCompletion = calculateProfileCompletion(profile, allDocs);
    await profile.save();
  }

  return doc;
};

export const getDocuments = async (userId) => {
  const profile = await ProviderProfile.findOne({ userId });
  if (!profile) return [];
  return Document.find({ providerId: profile._id }).sort({ uploadedAt: -1 });
};

export const getDocumentsByProviderId = async (providerId) =>
  Document.find({ providerId }).sort({ uploadedAt: -1 });

export const deleteDocument = async (userId, documentId) => {
  const profile = await ProviderProfile.findOne({ userId });
  if (!profile) {
    const err = new Error('Profile not found');
    err.statusCode = 404;
    throw err;
  }

  const doc = await Document.findOne({ _id: documentId, providerId: profile._id });
  if (!doc) {
    const err = new Error('Document not found');
    err.statusCode = 404;
    throw err;
  }

  deleteFile(doc.filePath);
  await Document.deleteOne({ _id: doc._id });

  if (doc.documentType === 'PROFILE_PHOTO') {
    profile.profilePhoto = null;
    await profile.save();
  }

  return doc;
};
