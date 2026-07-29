import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    providerId: { type: mongoose.Schema.Types.ObjectId, ref: 'ProviderProfile', required: true },
    documentType: {
      type: String,
      enum: ['PROFILE_PHOTO', 'GOVERNMENT_ID', 'ADDRESS_PROOF', 'EXPERIENCE_CERTIFICATE', 'OTHER'],
      required: true,
    },
    fileName: { type: String, required: true },
    filePath: { type: String, required: true },
    mimeType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    verificationStatus: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'REJECTED'],
      default: 'PENDING',
    },
    uploadedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

documentSchema.index({ providerId: 1 });
documentSchema.index({ documentType: 1 });

const Document = mongoose.model('Document', documentSchema);
export default Document;
