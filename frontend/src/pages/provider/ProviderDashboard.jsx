import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, CheckCircle, ClipboardList, FileText, MapPin, AlertCircle,
} from 'lucide-react';
import { ProviderLayout } from '../../components/layout/AppLayout';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import Avatar from '../../components/ui/Avatar';
import { providerService } from '../../services/auth.service';
import { cn, formatDate } from '../../utils';

export default function ProviderDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    providerService.getDashboard()
      .then(({ data: res }) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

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
  const canEdit = ['DRAFT', 'REJECTED'].includes(status);

  const nextAction = () => {
    if (status === 'REJECTED') return { text: 'Update & Resubmit', link: '/provider/onboarding' };
    if (status === 'DRAFT') {
      if (profile?.profileCompletion < 100) return { text: 'Complete Profile', link: '/provider/onboarding' };
      return { text: 'Submit Application', link: '/provider/onboarding?step=6' };
    }
    return null;
  };

  const action = nextAction();

  const missingDocuments = ['GOVERNMENT_ID', 'ADDRESS_PROOF'].filter(
    (type) => !documents.some((d) => d.documentType === type),
  );

  const statusHistory = application?.statusHistory || [];
  const timelineOrder = status === 'REJECTED'
    ? ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'REJECTED']
    : ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED'];
  const currentIndex = timelineOrder.indexOf(status);

  const getTimelineState = (step) => {
    const stepIndex = timelineOrder.indexOf(step);
    if (step === 'REJECTED' && status === 'REJECTED') return 'rejected';
    if (stepIndex < 0) return 'pending';
    if (stepIndex < currentIndex || status === 'APPROVED') return 'done';
    if (stepIndex === currentIndex) return 'current';
    return 'pending';
  };

  const profileTitle = user?.name || 'Provider';

  return (
    <ProviderLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
        <div className="rounded-[2rem] border border-slate-200 bg-gradient-to-r from-brand-50 via-white to-slate-50 p-6 shadow-card">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-sm uppercase tracking-[0.3em] text-brand-600">Provider Home</p>
              <h1 className="mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">Welcome back, {user?.name || 'Provider'}</h1>
              <p className="mt-4 text-sm leading-6 text-slate-600">Keep your profile complete, respond quickly to requests, and earn more with verified bookings.</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
            <p className="text-sm font-medium text-slate-500">Profile completion</p>
            <div className="mt-4 text-3xl font-semibold text-slate-900">{profile?.profileCompletion || 0}%</div>
            <p className="mt-3 text-sm text-slate-500">Complete and polished profiles get more requests.</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
            <p className="text-sm font-medium text-slate-500">Application status</p>
            <div className="mt-4 text-3xl font-semibold text-slate-900"><Badge status={status} /></div>
            <p className="mt-3 text-sm text-slate-500">{application?.updatedAt ? `Updated ${formatDate(application.updatedAt)}` : 'Not submitted yet'}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
            <p className="text-sm font-medium text-slate-500">Documents uploaded</p>
            <div className="mt-4 text-3xl font-semibold text-slate-900">{documents.length}</div>
            <p className="mt-3 text-sm text-slate-500">{missingDocuments.length ? `${missingDocuments.length} missing` : 'All required docs complete'}</p>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-12">
          <div className="xl:col-span-5 space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-500">Provider details</p>
                  <h2 className="mt-2 text-xl font-semibold text-slate-900">{user?.name || 'Unnamed'}</h2>
                </div>
                <Avatar
                  src={profile?.profilePhoto ? `${import.meta.env.VITE_API_URL || '/api'}/documents/files/${encodeURIComponent(profile.profilePhoto)}` : null}
                  name={user?.name}
                  size="xl"
                />
              </div>
              <div className="mt-6 space-y-4">
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Contact</p>
                  <p className="mt-2 text-sm text-slate-700">{user?.email || 'No email provided'}</p>
                  {user?.phone && <p className="mt-1 text-sm text-slate-700">{user.phone}</p>}
                </div>
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Services</p>
                  <p className="mt-2 text-sm text-slate-700">{profile?.serviceCategories?.map((c) => c.name).join(', ') || 'Not selected yet'}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Location</p>
                  <p className="mt-2 text-sm text-slate-700">{profile?.serviceLocation?.address || 'Not set yet'}</p>
                  <p className="mt-1 text-sm text-slate-700">{profile?.serviceLocation?.city || '—'}, {profile?.serviceLocation?.state || '—'}</p>
                </div>
              </div>
            </div>

          </div>

          <div className="xl:col-span-7 space-y-6">
            {status === 'REJECTED' && (
              <div className="rounded-3xl border border-red-200 bg-red-50 p-6 shadow-card">
                <div className="flex items-start gap-4">
                  <AlertCircle className="mt-1 h-5 w-5 text-red-600" />
                  <div>
                    <p className="text-sm font-semibold text-red-800">Application needs attention</p>
                    <p className="mt-2 text-sm text-red-700">{application.rejectionRemarks || 'Please update your information and resubmit your application.'}</p>
                    {application.rejectionReason && <p className="mt-1 text-sm text-red-600">Reason: {application.rejectionReason}</p>}
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
              <div className="flex items-center justify-between gap-4 mb-5">
                <div>
                  <p className="text-sm font-medium text-slate-500">Onboarding progress</p>
                  <h2 className="mt-2 text-xl font-semibold text-slate-900">Where you stand</h2>
                </div>
                {action && <Link to={action.link}><Button>{action.text}</Button></Link>}
              </div>
              <div className="space-y-4">
                {timelineOrder.map((step) => {
                  const state = getTimelineState(step);
                  const label = step === 'DRAFT' ? 'Profile Complete' : step === 'UNDER_REVIEW' ? 'Under Review' : step.charAt(0) + step.slice(1).toLowerCase().replace(/_/g, ' ');
                  return (
                    <div key={step} className="grid gap-4 sm:grid-cols-[auto_1fr] items-center rounded-3xl bg-slate-50 p-4">
                      <div className={cn('h-3 w-3 rounded-full', state === 'done' ? 'bg-emerald-500' : state === 'current' ? 'bg-brand-600' : state === 'pending' ? 'bg-slate-300' : 'bg-red-500')} />
                      <div>
                        <p className={`text-sm font-medium ${state === 'current' ? 'text-brand-700' : 'text-slate-700'}`}>{label}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </ProviderLayout>
  );
}
