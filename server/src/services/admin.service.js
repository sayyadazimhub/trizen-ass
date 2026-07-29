import User from '../models/User.js';
import ProviderProfile from '../models/ProviderProfile.js';
import Application from '../models/Application.js';
import Document from '../models/Document.js';

export const getDashboardStats = async () => {
  const [
    totalProviders,
    draftApplications,
    submittedApplications,
    underReview,
    approvedProviders,
    rejectedApplications,
    statusBreakdown,
    recentApplications,
    categoryBreakdown,
  ] = await Promise.all([
    User.countDocuments({ role: 'PROVIDER' }),
    Application.countDocuments({ status: 'DRAFT' }),
    Application.countDocuments({ status: 'SUBMITTED' }),
    Application.countDocuments({ status: 'UNDER_REVIEW' }),
    Application.countDocuments({ status: 'APPROVED' }),
    Application.countDocuments({ status: 'REJECTED' }),
    Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.find()
      .sort({ createdAt: -1 })
      .limit(30)
      .select('createdAt status submittedAt'),
    ProviderProfile.aggregate([
      { $unwind: '$serviceCategories' },
      { $group: { _id: '$serviceCategories', count: { $sum: 1 } } },
      { $lookup: { from: 'servicecategories', localField: '_id', foreignField: '_id', as: 'category' } },
      { $unwind: '$category' },
      { $project: { name: '$category.name', count: 1 } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
  ]);

  const applicationsOverTime = {};
  recentApplications.forEach((app) => {
    const date = (app.submittedAt || app.createdAt).toISOString().split('T')[0];
    applicationsOverTime[date] = (applicationsOverTime[date] || 0) + 1;
  });

  return {
    totalProviders,
    draftApplications,
    submittedApplications,
    underReview,
    approvedProviders,
    rejectedApplications,
    statusBreakdown: statusBreakdown.map((s) => ({ status: s._id, count: s.count })),
    applicationsOverTime: Object.entries(applicationsOverTime).map(([date, count]) => ({ date, count })),
    categoryBreakdown,
  };
};

export const getProviders = async (query) => {
  const {
    page = 1,
    limit = 10,
    search = '',
    status = '',
    category = '',
    city = '',
    sort = 'newest',
  } = query;

  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const userFilter = { role: 'PROVIDER' };

  if (search) {
    userFilter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }

  const users = await User.find(userFilter).select('-password').sort(
    sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 }
  );

  const userIds = users.map((u) => u._id);
  const profiles = await ProviderProfile.find({ userId: { $in: userIds } })
    .populate('serviceCategories', 'name icon');

  const profileMap = Object.fromEntries(profiles.map((p) => [p.userId.toString(), p]));
  const providerIds = profiles.map((p) => p._id);

  const appFilter = { providerId: { $in: providerIds } };
  if (status) appFilter.status = status;

  const applications = await Application.find(appFilter);
  const appMap = Object.fromEntries(applications.map((a) => [a.providerId.toString(), a]));

  let results = users.map((user) => {
    const profile = profileMap[user._id.toString()];
    const application = profile ? appMap[profile._id.toString()] : null;
    return { user, profile, application };
  }).filter((r) => r.profile);

  if (status) {
    results = results.filter((r) => r.application?.status === status);
  }
  if (category) {
    results = results.filter((r) =>
      r.profile.serviceCategories?.some((c) => c._id.toString() === category)
    );
  }
  if (city) {
    results = results.filter((r) =>
      r.profile.serviceLocation?.city?.toLowerCase().includes(city.toLowerCase())
    );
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

export const getProviderById = async (providerId) => {
  const profile = await ProviderProfile.findById(providerId)
    .populate('serviceCategories', 'name icon description')
    .populate('userId', 'name email phone createdAt');

  if (!profile) {
    const err = new Error('Provider not found');
    err.statusCode = 404;
    throw err;
  }

  const application = await Application.findOne({ providerId: profile._id })
    .populate('reviewedBy', 'name email');
  const documents = await Document.find({ providerId: profile._id }).sort({ uploadedAt: -1 });

  return { profile, application, documents };
};

export const getAllApplications = async (query) => {
  const { page = 1, limit = 10, status = '' } = query;
  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const filter = status ? { status } : {};

  const [applications, total] = await Promise.all([
    Application.find(filter)
      .populate({
        path: 'providerId',
        populate: [
          { path: 'userId', select: 'name email phone' },
          { path: 'serviceCategories', select: 'name' },
        ],
      })
      .populate('reviewedBy', 'name')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10)),
    Application.countDocuments(filter),
  ]);

  return {
    applications,
    pagination: {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      total,
      pages: Math.ceil(total / parseInt(limit, 10)),
    },
  };
};

export const getAllDocuments = async (query) => {
  const { page = 1, limit = 20 } = query;
  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

  const [documents, total] = await Promise.all([
    Document.find()
      .populate({
        path: 'providerId',
        populate: { path: 'userId', select: 'name email' },
      })
      .sort({ uploadedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10)),
    Document.countDocuments(),
  ]);

  return {
    documents,
    pagination: {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      total,
      pages: Math.ceil(total / parseInt(limit, 10)),
    },
  };
};
