import Application from '../models/Application.js';
import ProviderProfile from '../models/ProviderProfile.js';
import { validateSubmission } from './provider.service.js';

export const getApplicationByProvider = async (providerId) => {
  const application = await Application.findOne({ providerId })
    .populate('reviewedBy', 'name email');
  if (!application) {
    const err = new Error('Application not found');
    err.statusCode = 404;
    throw err;
  }
  return application;
};

export const getApplicationByUserId = async (userId) => {
  const profile = await ProviderProfile.findOne({ userId });
  if (!profile) {
    const err = new Error('Profile not found');
    err.statusCode = 404;
    throw err;
  }
  return getApplicationByProvider(profile._id);
};

export const saveDraft = async (userId) => {
  const profile = await ProviderProfile.findOne({ userId });
  if (!profile) {
    const err = new Error('Profile not found');
    err.statusCode = 404;
    throw err;
  }

  let application = await Application.findOne({ providerId: profile._id });
  if (!application) {
    application = await Application.create({
      providerId: profile._id,
      status: 'DRAFT',
      statusHistory: [{ status: 'DRAFT', changedAt: new Date() }],
    });
  } else if (application.status === 'REJECTED') {
    application.status = 'DRAFT';
    application.statusHistory.push({
      status: 'DRAFT',
      remarks: 'Application reopened for resubmission',
      changedAt: new Date(),
    });
    await application.save();
  }

  return application;
};

export const submitApplication = async (userId) => {
  const profile = await ProviderProfile.findOne({ userId });
  if (!profile) {
    const err = new Error('Profile not found');
    err.statusCode = 404;
    throw err;
  }

  const application = await Application.findOne({ providerId: profile._id });
  if (!application) {
    const err = new Error('Application not found');
    err.statusCode = 404;
    throw err;
  }

  if (!['DRAFT', 'REJECTED'].includes(application.status)) {
    const err = new Error('Application cannot be modified in current status');
    err.statusCode = 400;
    throw err;
  }

  const errors = await validateSubmission(profile._id);
  if (errors.length) {
    const err = new Error('Application incomplete');
    err.statusCode = 400;
    err.errors = errors;
    throw err;
  }

  application.status = 'SUBMITTED';
  application.submittedAt = new Date();
  application.rejectionReason = '';
  application.rejectionRemarks = '';
  application.statusHistory.push({
    status: 'SUBMITTED',
    remarks: 'Application submitted for review',
    changedAt: new Date(),
  });
  await application.save();

  application.status = 'UNDER_REVIEW';
  application.statusHistory.push({
    status: 'UNDER_REVIEW',
    remarks: 'Application is under review',
    changedAt: new Date(),
  });
  await application.save();

  return application;
};

export const approveApplication = async (applicationId, adminId) => {
  const application = await Application.findById(applicationId);
  if (!application) {
    const err = new Error('Application not found');
    err.statusCode = 404;
    throw err;
  }

  if (!['SUBMITTED', 'UNDER_REVIEW'].includes(application.status)) {
    const err = new Error('Application cannot be approved in current status');
    err.statusCode = 400;
    throw err;
  }

  application.status = 'APPROVED';
  application.reviewedAt = new Date();
  application.reviewedBy = adminId;
  application.statusHistory.push({
    status: 'APPROVED',
    changedBy: adminId,
    remarks: 'Application approved',
    changedAt: new Date(),
  });
  await application.save();
  return application;
};

export const rejectApplication = async (applicationId, adminId, { rejectionReason, rejectionRemarks }) => {
  const application = await Application.findById(applicationId);
  if (!application) {
    const err = new Error('Application not found');
    err.statusCode = 404;
    throw err;
  }

  if (!['SUBMITTED', 'UNDER_REVIEW'].includes(application.status)) {
    const err = new Error('Application cannot be rejected in current status');
    err.statusCode = 400;
    throw err;
  }

  application.status = 'REJECTED';
  application.reviewedAt = new Date();
  application.reviewedBy = adminId;
  application.rejectionReason = rejectionReason;
  application.rejectionRemarks = rejectionRemarks;
  application.statusHistory.push({
    status: 'REJECTED',
    changedBy: adminId,
    remarks: rejectionRemarks,
    changedAt: new Date(),
  });
  await application.save();
  return application;
};
