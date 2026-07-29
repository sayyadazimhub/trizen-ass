import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Shield, User } from 'lucide-react';
import { CustomerLayout } from '../../components/layout/AppLayout';
import Avatar from '../../components/ui/Avatar';
import Input from '../../components/ui/Input';
import PasswordInput from '../../components/ui/PasswordInput';
import Button from '../../components/ui/Button';
import { updateProfile } from '../../store/authSlice';
import { authService } from '../../services/auth.service';

export default function CustomerProfilePage() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);

  const { register: registerGeneral, handleSubmit: handleGeneralSubmit, formState: { errors: generalErrors } } = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
    }
  });

  const { register: registerSecurity, handleSubmit: handleSecuritySubmit, formState: { errors: securityErrors }, reset: resetSecurity } = useForm();

  const onGeneralSubmit = async (data) => {
    setLoading(true);
    const result = await dispatch(updateProfile(data));
    if (updateProfile.fulfilled.match(result)) {
      toast.success('Profile updated successfully');
    } else {
      toast.error(result.payload || 'Failed to update profile');
    }
    setLoading(false);
  };

  const onSecuritySubmit = async (data) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await authService.changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword });
      toast.success('Password changed successfully');
      resetSecurity();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomerLayout>
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Your Profile</h1>
          <p className="text-slate-500 mt-1">Manage your account settings and preferences.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Tabs */}
        <div className="w-full md:w-64 space-y-1">
          <button
            onClick={() => setActiveTab('general')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'general' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <User size={18} /> General Information
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'security' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Shield size={18} /> Security
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1">
          {activeTab === 'general' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
              <div className="flex items-center gap-6 mb-8 border-b border-slate-100 pb-8">
                <Avatar name={user?.name} size="xl" className="w-20 h-20 text-3xl" />
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">{user?.name}</h2>
                  <p className="text-sm text-slate-500">{user?.email}</p>
                  <span className="inline-block mt-2 text-xs font-medium bg-brand-100 text-brand-700 px-2.5 py-1 rounded-full">
                    Customer Account
                  </span>
                </div>
              </div>

              <form onSubmit={handleGeneralSubmit(onGeneralSubmit)} className="space-y-5 max-w-lg">
                <Input 
                  label="Full Name" 
                  error={generalErrors.name?.message} 
                  {...registerGeneral('name', { required: 'Name is required' })} 
                />
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
                  <input 
                    type="email" 
                    value={user?.email} 
                    disabled 
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-500" 
                  />
                  <p className="text-xs text-slate-400 mt-1">Email cannot be changed.</p>
                </div>

                <Input 
                  label="Phone Number" 
                  error={generalErrors.phone?.message} 
                  {...registerGeneral('phone', { required: 'Phone is required' })} 
                />

                <div className="pt-4">
                  <Button type="submit" loading={loading}>Save Changes</Button>
                </div>
              </form>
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
                  <Button type="submit" loading={loading}>Update Password</Button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </CustomerLayout>
  );
}
