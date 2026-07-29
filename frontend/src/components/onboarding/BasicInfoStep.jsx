import { useEffect, useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Camera, Loader2 } from 'lucide-react';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import Avatar from '../ui/Avatar';
import { GENDER_OPTIONS } from '../../constants';
import { documentService } from '../../services/auth.service';

export default function BasicInfoStep({ profile, onNext, saving, onRefresh, buttonText = "Save & Continue" }) {
  const authUser = useSelector((s) => s.auth.user);
  const user = (profile?.userId && typeof profile.userId === 'object' ? profile.userId : null) || authUser;
  
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      gender: profile?.gender || '',
      dateOfBirth: profile?.dateOfBirth ? new Date(profile.dateOfBirth).toISOString().split('T')[0] : '',
    },
  });

  useEffect(() => {
    reset({
      name: user?.name || '',
      phone: user?.phone || '',
      gender: profile?.gender || '',
      dateOfBirth: profile?.dateOfBirth ? new Date(profile.dateOfBirth).toISOString().split('T')[0] : '',
    });
  }, [profile, user, reset]);

  const onSubmit = (data) => onNext({
    name: data.name,
    phone: data.phone,
    gender: data.gender,
    dateOfBirth: data.dateOfBirth || null
  });

  const handlePhotoUpload = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('documentType', 'PROFILE_PHOTO');
    formData.append('file', file);

    try {
      await documentService.upload(formData);
      toast.success('Profile photo updated!');
      if (onRefresh) await onRefresh();
    } catch (err) {
      console.error('Upload Error:', err);
      toast.error(err.message || 'Failed to upload photo');
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <h2 className="text-lg font-semibold text-slate-900">Basic Information</h2>
      <div className="flex items-center gap-4">
        <div 
          className="relative group cursor-pointer inline-block"
          onClick={() => !uploading && fileInputRef.current?.click()}
        >
          <div className="rounded-full overflow-hidden relative">
            <Avatar 
              src={profile?.profilePhoto ? `${import.meta.env.VITE_API_URL || '/api'}/documents/files/${encodeURIComponent(profile.profilePhoto)}` : null} 
              name={user?.name} 
              size="xl" 
              className={uploading ? 'opacity-100' : 'group-hover:opacity-100 transition-opacity'} 
            />
            {/* <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
              {uploading ? <Loader2 className="animate-spin text-white" size={24} /> : <Camera className="text-white drop-shadow-md" size={24} />}
            </div> */}
          </div>
          
          {/* Permanent Camera Icon Badge */}
          <div className="absolute bottom-0 right-0 bg-slate-800 p-1.5 rounded-full text-white shadow-md border-2 border-white transition-transform group-hover:scale-110 flex items-center justify-center">
            <Camera size={14} />
          </div>

          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              handlePhotoUpload(e.target.files[0]);
              e.target.value = '';
            }}
          />
        </div>
        <div>
          <p className="font-medium text-slate-900">{user?.name}</p>
          <p className="text-sm text-slate-500">Click the avatar to upload a photo</p>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Input label="Full Name" error={errors.name?.message} {...register('name', { required: 'Name is required' })} />
        <Input label="Email" value={user?.email || ''} disabled />
        <Input label="Phone" error={errors.phone?.message} {...register('phone', { required: 'Phone number is required' })} />
        <Select label="Gender" options={GENDER_OPTIONS} placeholder="Select gender" error={errors.gender?.message} {...register('gender', { required: 'Gender is required' })} />
        <Input label="Date of Birth" type="date" error={errors.dateOfBirth?.message} {...register('dateOfBirth', { required: 'Date of birth is required' })} />
      </div>
      <div className="flex justify-end">
        <Button type="submit" loading={saving}>{buttonText}</Button>
      </div>
    </form>
  );
}
