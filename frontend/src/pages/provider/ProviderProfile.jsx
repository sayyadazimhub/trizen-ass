import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { ArrowRight, AlertCircle, User, Shield, Briefcase, FileText, MapPin, Wrench } from 'lucide-react';
import { ProviderLayout } from '../../components/layout/AppLayout';
import Badge from '../../components/ui/Badge';
import ProgressBar from '../../components/ui/ProgressBar';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import Avatar from '../../components/ui/Avatar';
import PasswordInput from '../../components/ui/PasswordInput';
import { providerService, documentService, authService, categoryService } from '../../services/auth.service';
import { cn, formatDate } from '../../utils';
import toast from 'react-hot-toast';

import BasicInfoStep from '../../components/onboarding/BasicInfoStep';
import CategoriesStep from '../../components/onboarding/CategoriesStep';
import SkillsStep from '../../components/onboarding/SkillsStep';
import LocationStep from '../../components/onboarding/LocationStep';
import DocumentsStep from '../../components/onboarding/DocumentsStep';

export default function ProviderProfile() {
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [securityLoading, setSecurityLoading] = useState(false);

  const { register: registerSecurity, handleSubmit: handleSecuritySubmit, formState: { errors: securityErrors }, reset: resetSecurity } = useForm();

  const fetchDashboardData = async () => {
    try {
      const res = await providerService.getDashboard();
      setData(res.data.data);
    } catch (err) {
      toast.error('Failed to load profile data');
    }
  };

  useEffect(() => {
    Promise.all([
      fetchDashboardData(),
      categoryService.getAll().then(res => setCategories(res.data.data.categories))
    ]).finally(() => setLoading(false));
  }, []);

  const handleSave = async (updateData) => {
    setSaving(true);
    try {
      const res = await providerService.updateProfile(updateData);
      // Ensure the dashboard data is refreshed so UI instantly updates
      await fetchDashboardData();
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const onSecuritySubmit = async (formData) => {
    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setSecurityLoading(true);
    try {
      await authService.changePassword({ currentPassword: formData.currentPassword, newPassword: formData.newPassword });
      toast.success('Password changed successfully');
      resetSecurity();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to change password');
    } finally {
      setSecurityLoading(false);
    }
  };

  const handleViewDocument = async (e, filename) => {
    e.preventDefault();
    try {
      const response = await documentService.getFile(filename);
      const blob = new Blob([response.data], { type: response.headers['content-type'] });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (err) {
      toast.error('Failed to load document');
    }
  };

  if (loading) {
    return (
      <ProviderLayout>
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      </ProviderLayout>
    );
  }

  const { profile, application, documents } = data || {};
  const user = profile?.userId;
  const status = application?.status || 'DRAFT';
  const missingDocuments = ['GOVERNMENT_ID', 'ADDRESS_PROOF'].filter(
    (type) => !documents.some((d) => d.documentType === type),
  );

  return (
    <ProviderLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="mb-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Your Provider Profile</h1>
              <p className="text-slate-500 mt-1">Manage your profile details, documents, and application status in one place.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {status === 'DRAFT' && (
                <Link to="/provider/onboarding"><Button variant="secondary">Continue Onboarding</Button></Link>
              )}
            </div>
          </div>
        </div>

        {status === 'REJECTED' && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 flex gap-3">
            <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-red-800">Application requires updates</p>
              <p className="text-sm text-red-700 mt-1">{application.rejectionRemarks || 'Please review the feedback and update your application.'}</p>
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar Tabs */}
          <div className="w-full md:w-64 space-y-1">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'overview' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
            >
              <User size={18} /> Profile Overview
            </button>
            <button
              onClick={() => setActiveTab('personal')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'personal' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
            >
              <User size={18} /> Personal Info
            </button>
            <button
              onClick={() => setActiveTab('services')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'services' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
            >
              <Wrench size={18} /> Services
            </button>
            <button
              onClick={() => setActiveTab('skills')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'skills' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
            >
              <Briefcase size={18} /> Skills & Exp.
            </button>
            <button
              onClick={() => setActiveTab('location')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'location' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
            >
              <MapPin size={18} /> Location
            </button>
            <button
              onClick={() => setActiveTab('documents')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'documents' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
            >
              <FileText size={18} /> Documents
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'security' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
            >
              <Shield size={18} /> Security
            </button>
          </div>

          <div className="flex-1">
            {activeTab === 'overview' && (
              <div className="flex flex-col gap-6 mb-6">
                <div className="space-y-6">
                  <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-card">
                    <div className="flex items-center gap-4">
                      <Avatar
                        src={profile?.profilePhoto ? `${import.meta.env.VITE_API_URL || '/api'}/documents/files/${encodeURIComponent(profile.profilePhoto)}` : null}
                        name={user?.name}
                        size="xl"
                      />
                      <div>
                        <p className="text-sm text-slate-500">Provider</p>
                        <h2 className="text-2xl font-semibold text-slate-900">{user?.name || 'Unnamed'}</h2>
                        <p className="text-sm text-slate-500 mt-1">{user?.email}</p>
                        {user?.phone && <p className="text-sm text-slate-500">{user.phone}</p>}
                      </div>
                    </div>

                    <div className="mt-6 grid sm:grid-cols-3 gap-4">
                      <div className="rounded-2xl bg-slate-50 p-4">
                        <p className="text-xs uppercase tracking-wide text-slate-500">Profile Completion</p>
                        <div className="mt-3"><ProgressBar value={profile?.profileCompletion || 0} showLabel /></div>
                      </div>

                      <div className="rounded-2xl bg-slate-50 p-4">
                        <p className="text-xs uppercase tracking-wide text-slate-500">Current Status</p>
                        <div className="mt-2"><Badge status={status} /></div>
                      </div>

                      <div className="rounded-2xl bg-slate-50 p-4">
                        <p className="text-xs uppercase tracking-wide text-slate-500">Required Documents</p>
                        <div className="mt-2 space-y-2">
                          <p className="text-sm text-slate-700">{documents.length} uploaded</p>
                          {missingDocuments.length > 0 ? (
                            missingDocuments.map((type) => (
                              <p key={type} className="text-sm text-amber-600">Missing: {type.replace(/_/g, ' ')}</p>
                            ))
                          ) : (
                            <p className="text-sm text-emerald-600">Required documents complete</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-card">
                    <div className="flex items-center justify-between gap-4 mb-6">
                      <div>
                        <h2 className="font-semibold text-slate-900">Profile Summary</h2>
                        <p className="text-sm text-slate-500">A snapshot of the information you submitted.</p>
                      </div>
                      <Link to="/provider/onboarding" className="hidden sm:inline-block">
                        {status === 'DRAFT' && <Button>Continue Application <ArrowRight size={16} /></Button>}
                      </Link>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-2xl bg-slate-50 p-4">
                        <p className="text-xs uppercase tracking-wide text-slate-500">Personal</p>
                        <p className="mt-2 text-sm text-slate-700">Gender: {profile?.gender || '—'}</p>
                        <p className="mt-2 text-sm text-slate-700">DOB: {formatDate(profile?.dateOfBirth)}</p>
                      </div>
                      <div className="rounded-2xl bg-slate-50 p-4">
                        <p className="text-xs uppercase tracking-wide text-slate-500">Experience</p>
                        <p className="mt-2 text-sm text-slate-700">Years: {profile?.yearsOfExperience || '—'}</p>
                        <p className="mt-2 text-sm text-slate-700">Skills: {profile?.skills?.join(', ') || '—'}</p>
                      </div>
                      <div className="rounded-2xl bg-slate-50 p-4">
                        <p className="text-xs uppercase tracking-wide text-slate-500">Service Location</p>
                        <p className="mt-2 text-sm text-slate-700">{profile?.serviceLocation?.address || '—'}</p>
                        <p className="mt-2 text-sm text-slate-700">{profile?.serviceLocation?.city || '—'}, {profile?.serviceLocation?.state || '—'}</p>
                      </div>
                      <div className="rounded-2xl bg-slate-50 p-4">
                        <p className="text-xs uppercase tracking-wide text-slate-500">Service Categories</p>
                        <p className="mt-2 text-sm text-slate-700">{profile?.serviceCategories?.map((c) => c.name).join(', ') || '—'}</p>
                      </div>
                    </div>

                    <div className="mt-6 rounded-2xl bg-slate-50 p-4">
                      <p className="text-xs uppercase tracking-wide text-slate-500">About</p>
                      <p className="mt-2 text-sm text-slate-700">{profile?.professionalDescription || 'No professional description added yet.'}</p>
                    </div>

                    <div className="mt-6 rounded-2xl bg-slate-50 p-4">
                      <p className="text-xs uppercase tracking-wide text-slate-500">Documents Uploaded</p>
                      {documents.length > 0 ? (
                        <div className="mt-2 space-y-2">
                          {documents.map(doc => (
                            <div key={doc._id} className="flex items-center justify-between py-1 border-b border-slate-200 last:border-0">
                              <span className="text-sm font-medium text-slate-700">{doc.documentType.replace(/_/g, ' ')}</span>
                              <a
                                href="#"
                                onClick={(e) => handleViewDocument(e, doc.filePath)}
                                className="text-sm text-brand-600 hover:underline"
                              >
                                View File
                              </a>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-2 text-sm text-slate-700">No documents uploaded yet.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'personal' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
                <BasicInfoStep profile={profile} onNext={handleSave} saving={saving} onRefresh={fetchDashboardData} buttonText="Save Changes" />
              </div>
            )}

            {activeTab === 'services' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
                <CategoriesStep profile={profile} categories={categories} onNext={handleSave} saving={saving} buttonText="Save Changes" />
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
                <SkillsStep profile={profile} onNext={handleSave} saving={saving} buttonText="Save Changes" />
              </div>
            )}

            {activeTab === 'location' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
                <LocationStep profile={profile} onNext={handleSave} saving={saving} buttonText="Save Changes" />
              </div>
            )}

            {activeTab === 'documents' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
                <DocumentsStep documents={documents} onRefresh={fetchDashboardData} />
              </div>
            )}

            {activeTab === 'security' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-slate-900">Change Password</h2>
                  <p className="text-sm text-slate-500 mt-1">Ensure your account is using a strong password.</p>
                </div>

                <form onSubmit={handleSecuritySubmit(onSecuritySubmit)} className="space-y-5 max-w-lg">
                  <PasswordInput
                    label="Current Password"
                    error={securityErrors.currentPassword?.message}
                    {...registerSecurity('currentPassword', { required: 'Current password is required' })}
                  />

                  <PasswordInput
                    label="New Password"
                    error={securityErrors.newPassword?.message}
                    {...registerSecurity('newPassword', {
                      required: 'New password is required',
                      minLength: { value: 8, message: 'Must be at least 8 characters' }
                    })}
                  />

                  <PasswordInput
                    label="Confirm New Password"
                    error={securityErrors.confirmPassword?.message}
                    {...registerSecurity('confirmPassword', { required: 'Please confirm your new password' })}
                  />

                  <div className="pt-4">
                    <Button type="submit" loading={securityLoading}>Update Password</Button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </ProviderLayout>
  );
}
