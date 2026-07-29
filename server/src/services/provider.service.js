import ProviderProfile from '../models/ProviderProfile.js';
import Application from '../models/Application.js';
import Document from '../models/Document.js';

const REQUIRED_DOCS = ['GOVERNMENT_ID', 'ADDRESS_PROOF'];

export const calculateProfileCompletion = (profile, documents = []) => {
  let score = 0;
  const checks = [
    profile.profilePhoto,
    profile.gender,
    profile.dateOfBirth,
    profile.serviceCategories?.length > 0,
    profile.skills?.length > 0,
    profile.yearsOfExperience > 0,
    profile.professionalDescription?.length >= 20,
    profile.serviceLocation?.address,
    profile.serviceLocation?.city,
    profile.serviceLocation?.pincode,
    documents.some((d) => d.documentType === 'GOVERNMENT_ID'),
    documents.some((d) => d.documentType === 'ADDRESS_PROOF'),
  ];
  checks.forEach((check) => { if (check) score += 1; });
  return Math.round((score / checks.length) * 100);
};

export const getOrCreateProfile = async (userId) => {
  let profile = await ProviderProfile.findOne({ userId })
    .populate('serviceCategories', 'name icon description');
  if (!profile) {
    profile = await ProviderProfile.create({ userId });
  }
  return profile;
};

export const updateProfile = async (userId, data) => {
  const profile = await getOrCreateProfile(userId);
  const updatable = [
    'gender', 'dateOfBirth', 'skills', 'yearsOfExperience',
    'professionalDescription', 'previousExperience', 'certifications',
    'serviceCategories', 'serviceLocation', 'profilePhoto',
  ];

  updatable.forEach((field) => {
    if (data[field] !== undefined) {
      if (field === 'dateOfBirth' && data[field]) {
        profile[field] = new Date(data[field]);
      } else {
        profile[field] = data[field];
      }
    }
  });

  if (data.name || data.phone) {
    const User = (await import('../models/User.js')).default;
    const userUpdate = {};
    if (data.name) userUpdate.name = data.name;
    if (data.phone) userUpdate.phone = data.phone;
    await User.findByIdAndUpdate(userId, userUpdate);
  }

  const documents = await Document.find({ providerId: profile._id });
  profile.profileCompletion = calculateProfileCompletion(profile, documents);
  await profile.save();

  return profile
    .populate('serviceCategories', 'name icon description')
    .then(p => p.populate({ path: 'userId', select: 'name email phone role' }));
};

export const getProfileWithApplication = async (userId) => {
  const profile = await ProviderProfile.findOne({ userId })
    .populate('serviceCategories', 'name icon description')
    .populate({ path: 'userId', select: 'name email phone role' });

  if (!profile) {
    const err = new Error('Profile not found');
    err.statusCode = 404;
    throw err;
  }

  const application = await Application.findOne({ providerId: profile._id })
    .populate('reviewedBy', 'name email');
  const documents = await Document.find({ providerId: profile._id }).sort({ uploadedAt: -1 });

  return { profile, application, documents };
};

export const validateSubmission = async (profileId) => {
  const profile = await ProviderProfile.findById(profileId).populate('serviceCategories');
  const documents = await Document.find({ providerId: profileId });
  const errors = [];

  if (!profile.gender) errors.push('Gender is required');
  if (!profile.dateOfBirth) errors.push('Date of birth is required');
  if (!profile.serviceCategories?.length) errors.push('At least one service category is required');
  if (!profile.skills?.length) errors.push('At least one skill is required');
  if (!profile.professionalDescription || profile.professionalDescription.length < 20) {
    errors.push('Professional description is required (min 20 characters)');
  }
  if (!profile.serviceLocation?.address) errors.push('Service address is required');
  if (!profile.serviceLocation?.city) errors.push('City is required');
  if (!profile.serviceLocation?.pincode) errors.push('Pincode is required');

  REQUIRED_DOCS.forEach((type) => {
    if (!documents.some((d) => d.documentType === type)) {
      errors.push(`${type.replace(/_/g, ' ')} document is required`);
    }
  });

  return errors;
};
