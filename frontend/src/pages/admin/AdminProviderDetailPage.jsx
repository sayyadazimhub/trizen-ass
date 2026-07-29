import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { AdminLayout } from '../../components/layout/AppLayout';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import DocumentCard from '../../components/forms/DocumentCard';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Spinner from '../../components/ui/Spinner';
import Avatar from '../../components/ui/Avatar';
import { adminService } from '../../services/auth.service';
import { formatDate, formatDateTime } from '../../utils';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Check, X, MapPin, Briefcase, Calendar, Info, Clock, AlertTriangle } from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0 }
};

export default function AdminProviderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const { register, handleSubmit, reset } = useForm();

  const load = () => {
    adminService.getProvider(id)
      .then(({ data: res }) => setData(res.data))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const handleApprove = async () => {
    if (!data?.application?._id) return;
    setActionLoading(true);
    try {
      await adminService.approveApplication(data.application._id);
      toast.success('Application approved');
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (formData) => {
    setActionLoading(true);
    try {
      await adminService.rejectApplication(data.application._id, formData);
      toast.success('Application rejected');
      setRejectOpen(false);
      reset();
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      </AdminLayout>
    );
  }

  if (!data?.profile) {
    return (
      <AdminLayout>
        <div className="text-center py-20">
          <AlertTriangle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-lg font-medium text-slate-600">Provider not found</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate(-1)}>Go Back</Button>
        </div>
      </AdminLayout>
    );
  }

  const { profile, application, documents } = data;
  const user = profile.userId;
  const canReview = ['SUBMITTED', 'UNDER_REVIEW'].includes(application?.status);

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-12 max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 border-b border-slate-200 pb-6">
          <div>
            <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-brand-600 transition-colors mb-4">
              <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Providers
            </button>
            <div className="flex items-center gap-4">
              <Avatar name={user?.name} size="lg" className="shadow-sm border border-slate-100" />
              <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{user?.name}</h1>
                <p className="text-slate-500 font-medium mt-1">{user?.email} • {user?.phone}</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-100">
            <div className="mr-2 border-r border-slate-200 pr-4">
              <Badge status={application?.status || 'DRAFT'} />
            </div>
            {canReview ? (
              <>
                <Button onClick={handleApprove} loading={actionLoading} className="bg-emerald-600 hover:bg-emerald-700 text-white border-transparent">
                  <Check className="w-4 h-4 mr-1.5" /> Approve
                </Button>
                <Button variant="danger" onClick={() => setRejectOpen(true)}>
                  <X className="w-4 h-4 mr-1.5" /> Reject
                </Button>
              </>
            ) : (
              <span className="text-sm font-medium text-slate-500 px-2">No review actions available</span>
            )}
          </div>
        </div>

        {/* Content Grid */}
        <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid lg:grid-cols-3 gap-6">
          
          {/* Left Column (Main Info) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Professional Summary */}
            <motion.section variants={itemVariants} className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-2 mb-6">
                <Briefcase className="w-5 h-5 text-brand-600" />
                <h2 className="text-lg font-bold text-slate-900">Professional Summary</h2>
              </div>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">About</h3>
                  <p className="text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                    {profile.professionalDescription || 'No description provided.'}
                  </p>
                </div>
                
                {profile.previousExperience && (
                  <div>
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Previous Experience</h3>
                    <p className="text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                      {profile.previousExperience}
                    </p>
                  </div>
                )}
                
                <div className="grid sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Service Categories</h3>
                    <div className="flex flex-wrap gap-2">
                      {profile.serviceCategories?.length > 0 ? (
                        profile.serviceCategories.map((c) => (
                          <span key={c._id} className="bg-brand-50 border border-brand-100 text-brand-700 font-medium px-3 py-1.5 rounded-lg text-sm">{c.name}</span>
                        ))
                      ) : (
                        <span className="text-slate-400 italic">None selected</span>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {profile.skills?.length > 0 ? (
                        profile.skills.map((s) => (
                          <span key={s} className="text-sm font-medium bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg">{s}</span>
                        ))
                      ) : (
                        <span className="text-slate-400 italic">No skills listed</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>

            {/* Documents */}
            <motion.section variants={itemVariants} className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-6">Uploaded Documents</h2>
              {documents?.length ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {documents.map((doc) => (
                    <DocumentCard key={doc._id} document={doc} showActions adminView />
                  ))}
                </div>
              ) : (
                <div className="text-center p-8 bg-slate-50 rounded-xl border border-slate-200 border-dashed">
                  <p className="text-slate-500 font-medium">No documents uploaded yet</p>
                </div>
              )}
            </motion.section>
            
          </div>

          {/* Right Column (Sidebar Info) */}
          <div className="space-y-6">
            
            {/* Personal Details */}
            <motion.section variants={itemVariants} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-5">
                <Info className="w-5 h-5 text-brand-600" />
                <h2 className="text-lg font-bold text-slate-900">Personal Details</h2>
              </div>
              <dl className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <dt className="text-sm font-medium text-slate-500">Gender</dt>
                  <dd className="font-semibold text-slate-900 capitalize">{profile.gender?.toLowerCase() || '—'}</dd>
                </div>
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <dt className="text-sm font-medium text-slate-500">Date of Birth</dt>
                  <dd className="font-semibold text-slate-900">{formatDate(profile.dateOfBirth) || '—'}</dd>
                </div>
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <dt className="text-sm font-medium text-slate-500">Experience</dt>
                  <dd className="font-semibold text-slate-900">{profile.yearsOfExperience ? `${profile.yearsOfExperience} Years` : '—'}</dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="text-sm font-medium text-slate-500">Profile Completion</dt>
                  <dd className="font-semibold text-slate-900">{profile.profileCompletion}%</dd>
                </div>
              </dl>
            </motion.section>

            {/* Location */}
            <motion.section variants={itemVariants} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-5">
                <MapPin className="w-5 h-5 text-brand-600" />
                <h2 className="text-lg font-bold text-slate-900">Service Location</h2>
              </div>
              
              {profile.serviceLocation?.address ? (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-slate-900 font-medium leading-relaxed">
                    {profile.serviceLocation.address}<br />
                    {profile.serviceLocation.city}, {profile.serviceLocation.state} {profile.serviceLocation.pincode}<br />
                    <span className="text-slate-500 font-normal">{profile.serviceLocation.country}</span>
                  </p>
                  <div className="mt-4 inline-flex items-center text-xs font-semibold uppercase tracking-wider text-brand-700 bg-brand-50 px-3 py-1.5 rounded-lg border border-brand-100">
                    Service Radius: {profile.serviceLocation.serviceRadius} km
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500 italic">No location provided.</p>
              )}
            </motion.section>

            {/* Application Timeline */}
            <motion.section variants={itemVariants} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-5">
                <Clock className="w-5 h-5 text-brand-600" />
                <h2 className="text-lg font-bold text-slate-900">Application Status</h2>
              </div>
              
              <div className="mb-6">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Last Submitted</p>
                <p className="text-sm font-medium text-slate-900">{formatDateTime(application?.submittedAt) || 'Not submitted'}</p>
              </div>
              
              <div className="relative">
                <div className="absolute left-[7px] top-2 bottom-2 w-px bg-slate-200"></div>
                <ul className="space-y-6">
                  {application?.statusHistory?.map((h, i) => (
                    <li key={i} className="relative pl-6">
                      <div className={`absolute left-0 top-1.5 w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm z-10 ${
                        h.status === 'APPROVED' ? 'bg-emerald-500' :
                        h.status === 'REJECTED' ? 'bg-rose-500' :
                        h.status === 'UNDER_REVIEW' ? 'bg-amber-500' :
                        h.status === 'SUBMITTED' ? 'bg-brand-500' : 'bg-slate-400'
                      }`}></div>
                      <div>
                        <Badge status={h.status} className="mb-1" />
                        <span className="block text-xs font-medium text-slate-500 mt-1">{formatDateTime(h.changedAt)}</span>
                        {h.remarks && (
                          <div className="mt-2 bg-slate-50 p-3 rounded-lg text-sm text-slate-700 border border-slate-100">
                            <span className="font-semibold text-slate-900 block mb-1">Remarks:</span>
                            {h.remarks}
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                  {(!application?.statusHistory || application.statusHistory.length === 0) && (
                    <li className="text-sm text-slate-500 italic">No history available</li>
                  )}
                </ul>
              </div>
            </motion.section>

          </div>
        </motion.div>
      </motion.div>

      {/* Reject Modal */}
      <Modal isOpen={rejectOpen} onClose={() => setRejectOpen(false)} title="Reject Application">
        <form onSubmit={handleSubmit(handleReject)} className="space-y-4">
          <Input label="Rejection Reason (Short Title)" placeholder="e.g. Incomplete Documents" {...register('rejectionReason', { required: true })} />
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Detailed Remarks</label>
            <textarea
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm min-h-[120px] focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all resize-none shadow-inner"
              placeholder="Provide a detailed reason for rejection. This will be visible to the provider."
              {...register('rejectionRemarks', { required: true, minLength: 10 })}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" type="button" onClick={() => setRejectOpen(false)}>Cancel</Button>
            <Button variant="danger" type="submit" loading={actionLoading}>Reject Application</Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
