import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ProviderLayout } from '../../components/layout/AppLayout';
import Stepper from '../../components/ui/Stepper';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { ONBOARDING_STEPS } from '../../constants';
import { providerService, categoryService, documentService, applicationService } from '../../services/auth.service';
import BasicInfoStep from '../../components/onboarding/BasicInfoStep';
import CategoriesStep from '../../components/onboarding/CategoriesStep';
import SkillsStep from '../../components/onboarding/SkillsStep';
import LocationStep from '../../components/onboarding/LocationStep';
import DocumentsStep from '../../components/onboarding/DocumentsStep';
import ReviewStep from '../../components/onboarding/ReviewStep';

export default function OnboardingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(parseInt(searchParams.get('step') || '1', 10));
  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [profileRes, catRes, docRes, appRes] = await Promise.all([
        providerService.getProfile(),
        categoryService.getAll(),
        documentService.getAll(),
        applicationService.getMyApplication(),
      ]);
      setProfile(profileRes.data.data.profile);
      setCategories(catRes.data.data.categories);
      setDocuments(docRes.data.data.documents);
      setApplication(appRes.data.data.application);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const canEdit = !application || ['DRAFT', 'REJECTED', 'APPROVED'].includes(application.status);

  const saveProfile = async (data) => {
    setSaving(true);
    try {
      const { data: res } = await providerService.updateProfile(data);
      setProfile(res.data.profile);
      toast.success('Saved successfully');
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleNext = async (data) => {
    if (canEdit && data) {
      const saved = await saveProfile(data);
      if (!saved) return;
    }
    if (step < 6) setStep(step + 1);
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      await applicationService.saveDraft();
      toast.success('Draft saved');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await applicationService.submit();
      toast.success('Application submitted successfully!');
      navigate('/provider/dashboard');
    } catch (err) {
      toast.error(err.message);
      if (err.errors) err.errors.forEach((e) => toast.error(typeof e === 'string' ? e : e.message));
    } finally {
      setSubmitting(false);
      setShowSubmit(false);
    }
  };

  if (loading) {
    return (
      <ProviderLayout>
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      </ProviderLayout>
    );
  }

  if (!canEdit) {
    return (
      <ProviderLayout>
        <div className="text-center py-20">
          <h2 className="text-xl font-semibold text-slate-900">Application Submitted</h2>
          <p className="text-slate-500 mt-2">Your application is under review and cannot be edited.</p>
          <Button className="mt-4" onClick={() => navigate('/provider/dashboard')}>View Dashboard</Button>
        </div>
      </ProviderLayout>
    );
  }

  const stepProps = { profile, categories, documents, onSave: saveProfile, saving, canEdit, onRefresh: loadData };

  return (
    <ProviderLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-10 bg-slate-900 rounded-2xl p-8 text-white shadow-lg relative overflow-hidden">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-brand-400 via-transparent to-transparent" />
          <div className="relative z-10">
            <h1 className="text-3xl font-bold mb-2">Provider Onboarding</h1>
            <p className="text-slate-300 text-lg">Complete your profile to get verified and start receiving service requests.</p>
          </div>
        </div>

        <div className="mb-8">
          <Stepper steps={ONBOARDING_STEPS} currentStep={step} />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-card">
          {step === 1 && <BasicInfoStep {...stepProps} onNext={handleNext} />}
          {step === 2 && <CategoriesStep {...stepProps} onNext={handleNext} onBack={() => setStep(1)} />}
          {step === 3 && <SkillsStep {...stepProps} onNext={handleNext} onBack={() => setStep(2)} />}
          {step === 4 && <LocationStep {...stepProps} onNext={handleNext} onBack={() => setStep(3)} />}
          {step === 5 && <DocumentsStep {...stepProps} onNext={() => setStep(6)} onBack={() => setStep(4)} onRefresh={loadData} />}
          {step === 6 && (
            <ReviewStep
              profile={profile}
              documents={documents}
              application={application}
              onEdit={setStep}
              onSubmit={() => setShowSubmit(true)}
              submitting={submitting}
            />
          )}
        </div>

        {step < 6 && application?.status !== 'APPROVED' && (
          <div className="flex justify-between mt-4">
            <Button variant="secondary" onClick={handleSaveDraft} loading={saving}>Save as Draft</Button>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={showSubmit}
        onClose={() => setShowSubmit(false)}
        onConfirm={handleSubmit}
        title="Submit Application"
        message="Are you sure you want to submit your application? You won't be able to edit it until reviewed."
        confirmText="Submit"
        loading={submitting}
      />
    </ProviderLayout>
  );
}
