import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Input from '../ui/Input';
import Button from '../ui/Button';

export default function LocationStep({ profile, onNext, onBack, saving, buttonText = "Save & Continue" }) {
  const loc = profile?.serviceLocation || {};

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      address: loc.address || '',
      city: loc.city || '',
      state: loc.state || '',
      country: loc.country || 'India',
      pincode: loc.pincode || '',
      serviceRadius: loc.serviceRadius || 10,
    },
  });

  useEffect(() => {
    reset({
      address: loc.address || '',
      city: loc.city || '',
      state: loc.state || '',
      country: loc.country || 'India',
      pincode: loc.pincode || '',
      serviceRadius: loc.serviceRadius || 10,
    });
  }, [loc, reset]);

  const onSubmit = (data) => {
    onNext({
      serviceLocation: {
        ...data,
        serviceRadius: Number(data.serviceRadius),
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <h2 className="text-lg font-semibold text-slate-900">Service Location</h2>
      <Input label="Address" error={errors.address?.message} {...register('address', { required: 'Address is required' })} />
      <div className="grid sm:grid-cols-2 gap-4">
        <Input label="City" error={errors.city?.message} {...register('city', { required: 'City is required' })} />
        <Input label="State" error={errors.state?.message} {...register('state', { required: 'State is required' })} />
        <Input label="Country" error={errors.country?.message} {...register('country', { required: 'Country is required' })} />
        <Input label="Pincode" error={errors.pincode?.message} {...register('pincode', { required: 'Pincode is required' })} />
        <Input label="Service Radius (km)" type="number" min="1" max="100" {...register('serviceRadius', { required: true, min: 1, max: 100 })} />
      </div>
      <div className="flex justify-between">
        {onBack && <Button type="button" variant="secondary" onClick={onBack}>Previous</Button>}
        <Button type="submit" loading={saving} className={!onBack ? "w-full sm:w-auto ml-auto" : ""}>{buttonText}</Button>
      </div>
    </form>
  );
}
