import mongoose from 'mongoose';

const serviceLocationSchema = new mongoose.Schema(
  {
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    country: { type: String, default: '' },
    pincode: { type: String, default: '' },
    serviceRadius: { type: Number, default: 10 },
  },
  { _id: false }
);

const providerProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    profilePhoto: { type: String, default: null },
    gender: { type: String, enum: ['MALE', 'FEMALE', 'OTHER', ''], default: '' },
    dateOfBirth: { type: Date, default: null },
    skills: [{ type: String, trim: true }],
    yearsOfExperience: { type: Number, default: 0, min: 0 },
    professionalDescription: { type: String, default: '' },
    previousExperience: { type: String, default: '' },
    certifications: { type: String, default: '' },
    serviceCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ServiceCategory' }],
    serviceLocation: { type: serviceLocationSchema, default: () => ({}) },
    profileCompletion: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
);

providerProfileSchema.index({ userId: 1 });
providerProfileSchema.index({ serviceCategories: 1 });
providerProfileSchema.index({ 'serviceLocation.city': 1 });

const ProviderProfile = mongoose.model('ProviderProfile', providerProfileSchema);
export default ProviderProfile;
