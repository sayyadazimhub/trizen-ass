import asyncHandler from '../utils/asyncHandler.js';
import { successResponse } from '../utils/response.js';
import * as bookingService from '../services/booking.service.js';

export const createBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.createBooking(req.user._id, req.body);
  successResponse(res, 201, 'Booking created successfully', { booking });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const data = await bookingService.getBookings(req.user._id, req.user.role, req.query);
  successResponse(res, 200, 'Bookings retrieved', data);
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const booking = await bookingService.updateBookingStatus(req.user._id, req.params.id, status);
  successResponse(res, 200, `Booking status updated to ${status}`, { booking });
});
