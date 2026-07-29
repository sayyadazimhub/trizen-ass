import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import ProviderProfile from '../models/ProviderProfile.js';
import Application from '../models/Application.js';
import { generateToken } from '../utils/jwt.js';

export const registerUser = async ({ name, email, phone, password, role = 'CUSTOMER' }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    const err = new Error('Email already registered');
    err.statusCode = 409;
    throw err;
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, phone, password: hashedPassword, role });

  if (role === 'PROVIDER') {
    const profile = await ProviderProfile.create({ userId: user._id });
    await Application.create({
      providerId: profile._id,
      status: 'DRAFT',
      statusHistory: [{ status: 'DRAFT', remarks: 'Registration completed', changedAt: new Date() }],
    });
  }

  const token = generateToken({ id: user._id, role: user.role });
  return { user: user.toSafeObject(), token };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user || !user.isActive) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const token = generateToken({ id: user._id, role: user.role });
  return { user: user.toSafeObject(), token };
};

export const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  return user.toSafeObject();
};

export const updateProfile = async (id, { name, phone }) => {
  const user = await User.findById(id);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  if (name) user.name = name;
  if (phone) user.phone = phone;
  
  await user.save();
  return user.toSafeObject();
};

export const changePassword = async (id, { currentPassword, newPassword }) => {
  const user = await User.findById(id).select('+password');
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    const err = new Error('Incorrect current password');
    err.statusCode = 400;
    throw err;
  }

  user.password = await bcrypt.hash(newPassword, 12);
  await user.save();
  return { success: true };
};
