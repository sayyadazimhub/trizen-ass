export const APPLICATION_STATUS = {
  DRAFT: 'DRAFT',
  SUBMITTED: 'SUBMITTED',
  UNDER_REVIEW: 'UNDER_REVIEW',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
};

export const STATUS_LABELS = {
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under Review',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
};

export const STATUS_COLORS = {
  DRAFT: 'bg-slate-100 text-slate-700',
  SUBMITTED: 'bg-blue-100 text-blue-700',
  UNDER_REVIEW: 'bg-amber-100 text-amber-700',
  APPROVED: 'bg-emerald-100 text-emerald-700',
  REJECTED: 'bg-red-100 text-red-700',
};

export const DOCUMENT_TYPES = [
  { value: 'PROFILE_PHOTO', label: 'Profile Photo' },
  { value: 'GOVERNMENT_ID', label: 'Government ID' },
  { value: 'ADDRESS_PROOF', label: 'Address Proof' },
  { value: 'EXPERIENCE_CERTIFICATE', label: 'Experience Certificate' },
  { value: 'OTHER', label: 'Other Documents' },
];

export const ONBOARDING_STEPS = [
  { id: 1, title: 'Basic Info', description: 'Personal details' },
  { id: 2, title: 'Categories', description: 'Service types' },
  { id: 3, title: 'Skills', description: 'Experience & skills' },
  { id: 4, title: 'Location', description: 'Service area' },
  { id: 5, title: 'Documents', description: 'Upload files' },
  { id: 6, title: 'Review', description: 'Submit application' },
];

export const GENDER_OPTIONS = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
];

export const ROLES = {
  PROVIDER: 'PROVIDER',
  ADMIN: 'ADMIN',
};
