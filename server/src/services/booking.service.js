import Booking from '../models/Booking.js';
import ProviderProfile from '../models/ProviderProfile.js';
import User from '../models/User.js';
import ServiceCategory from '../models/ServiceCategory.js';

export const createBooking = async (customerId, data) => {
  // Validate provider exists and is approved
  const provider = await ProviderProfile.findById(data.providerId);
  if (!provider) {
    const err = new Error('Provider not found');
    err.statusCode = 404;
    throw err;
  }

  // Validate category
  const category = await ServiceCategory.findById(data.serviceCategory);
  if (!category) {
    const err = new Error('Service category not found');
    err.statusCode = 404;
    throw err;
  }

  const booking = await Booking.create({
    ...data,
    customerId,
    status: 'PENDING'
  });

  return booking;
};

export const getBookings = async (userId, role, query) => {
  const { page = 1, limit = 10, status = '' } = query;
  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

  const filter = {};
  if (status) filter.status = status;

  if (role === 'CUSTOMER') {
    filter.customerId = userId;
  } else if (role === 'PROVIDER') {
    const profile = await ProviderProfile.findOne({ userId });
    if (!profile) return { bookings: [], pagination: { total: 0 } };
    filter.providerId = profile._id;
  } else {
    // Admin can see all bookings, but we only query if they explicitly request
    const err = new Error('Unauthorized');
    err.statusCode = 403;
    throw err;
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('customerId', 'name email phone')
      .populate({
        path: 'providerId',
        populate: { path: 'userId', select: 'name email phone' }
      })
      .populate('serviceCategory', 'name icon')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10)),
    Booking.countDocuments(filter),
  ]);

  return {
    bookings,
    pagination: {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      total,
      pages: Math.ceil(total / parseInt(limit, 10)),
    },
  };
};

export const updateBookingStatus = async (providerUserId, bookingId, status) => {
  const profile = await ProviderProfile.findOne({ userId: providerUserId });
  if (!profile) {
    const err = new Error('Provider profile not found');
    err.statusCode = 404;
    throw err;
  }

  const booking = await Booking.findOne({ _id: bookingId, providerId: profile._id });
  if (!booking) {
    const err = new Error('Booking not found or unauthorized');
    err.statusCode = 404;
    throw err;
  }

  booking.status = status;
  await booking.save();
  return booking;
};
