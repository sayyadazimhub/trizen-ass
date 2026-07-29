import { Router } from 'express';
import { createBooking, getMyBookings, updateBookingStatus } from '../controllers/booking.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = Router();

router.use(authenticate);

// Customers can create bookings
router.post('/', authorize('CUSTOMER'), createBooking);

// Both Customers and Providers can view their bookings
router.get('/', getMyBookings);

// Only Providers can update the status of a booking (Accept, Reject, Complete)
router.patch('/:id/status', authorize('PROVIDER'), updateBookingStatus);

export default router;
