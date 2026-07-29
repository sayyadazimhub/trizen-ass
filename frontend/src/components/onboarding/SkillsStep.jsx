import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Input from '../ui/Input';
import TagInput from '../ui/TagInput';
import Button from '../ui/Button';

export default function SkillsStep({ profile, onNext, onBack, saving, buttonText = "Save & Continue" }) {
  const [skills, setSkills] = useState(profile?.skills || []);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      yearsOfExperience: profile?.yearsOfExperience || 0,
      professionalDescription: profile?.professionalDescription || '',
      previousExperience: profile?.previousExperience || '',
      certifications: profile?.certifications || '',
    },
  });

  useEffect(() => {
    setSkills(profile?.skills || []);
    reset({
      yearsOfExperience: profile?.yearsOfExperience || 0,
      professionalDescription: profile?.professionalDescription || '',
      previousExperience: profile?.previousExperience || '',
      certifications: profile?.certifications || '',
    });
  }, [profile, reset]);

  const onSubmit = (data) => {
    if (!skills.length) return;
    onNext({ ...data, yearsOfExperience: Number(data.yearsOfExperience), skills });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <h2 className="text-lg font-semibold text-slate-900">Skills & Experience</h2>
      <TagInput label="Skills" value={skills} onChange={setSkills} />
      {!skills.length && <p className="text-xs text-red-600">Add at least one skill</p>}
      <Input
        label="Years of Experience"
        type="number"
        min="0"
        error={errors.yearsOfExperience?.message}
        {...register('yearsOfExperience', { required: 'Required', min: { value: 0, message: 'Must be 0 or more' } })}
      />
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Professional Description <span className="text-xs text-red-500">*</span></label>
        <textarea
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 min-h-[100px]"
          {...register('professionalDescription', { required: 'Description is required', minLength: { value: 20, message: 'Min 20 characters' } })}
        />
        {errors.professionalDescription && <p className="text-xs text-red-600 mt-1">{errors.professionalDescription.message}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Previous Experience</label>
        <textarea className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 min-h-[80px]" {...register('previousExperience')} />
      </div>
      <Input label="Certifications" {...register('certifications')} />
      <div className="flex justify-between">
        {onBack && <Button type="button" variant="secondary" onClick={onBack}>Previous</Button>}
        <Button type="submit" loading={saving} disabled={!skills.length} className={!onBack ? "w-full sm:w-auto ml-auto" : ""}>{buttonText}</Button>
      </div>
    </form>
  );
}
