import User from '../models/User.js';
import ProviderProfile from '../models/ProviderProfile.js';
import Application from '../models/Application.js';

export const getApprovedProviders = async (query) => {
  const { page = 1, limit = 10, search = '', category = '', city = '' } = query;
  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

  // 1. Find all APPROVED applications to get their providerIds
  const approvedApps = await Application.find({ status: 'APPROVED' }).select('providerId');
  const approvedProviderIds = approvedApps.map(app => app.providerId);

  // 2. Build profile filter
  const profileFilter = {
    _id: { $in: approvedProviderIds },
  };

  if (category) {
    profileFilter.serviceCategories = category;
  }
  
  if (city) {
    profileFilter['serviceLocation.city'] = { $regex: new RegExp(`^${city}$`, 'i') };
  }

  // Find profiles that match the category/city criteria
  const profiles = await ProviderProfile.find(profileFilter)
    .populate('serviceCategories', 'name icon description')
    .populate('userId', 'name email phone avatar');

  let results = profiles.map(profile => ({
    profile,
    user: profile.userId
  })).filter(r => r.user); // safety check

  // 3. Search by name (if search query provided)
  if (search) {
    const searchLower = search.toLowerCase();
    results = results.filter(r => r.user.name.toLowerCase().includes(searchLower));
  }

  const total = results.length;
  const paginated = results.slice(skip, skip + parseInt(limit, 10));

  return {
    providers: paginated,
    pagination: {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      total,
      pages: Math.ceil(total / parseInt(limit, 10)),
    },
  };
};

export const getProviderProfile = async (providerId) => {
  const profile = await ProviderProfile.findById(providerId)
    .populate('serviceCategories', 'name icon description')
    .populate('userId', 'name email phone avatar');

  if (!profile) {
    const err = new Error('Provider not found');
    err.statusCode = 404;
    throw err;
  }

  // Ensure this provider is APPROVED
  const application = await Application.findOne({ providerId: profile._id });
  if (!application || application.status !== 'APPROVED') {
    const err = new Error('Provider is not available');
    err.statusCode = 404;
    throw err;
  }

  return { profile, user: profile.userId };
};
