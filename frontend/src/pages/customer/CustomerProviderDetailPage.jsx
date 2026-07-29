import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { MapPin, Star, Calendar, Clock, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { CustomerLayout } from '../../components/layout/AppLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Avatar from '../../components/ui/Avatar';
import Spinner from '../../components/ui/Spinner';
import Modal from '../../components/ui/Modal';
import { customerService, bookingService } from '../../services/auth.service';

export default function CustomerProviderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingModal, setBookingModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  useEffect(() => {
    customerService.getProviderDetails(id)
      .then(({ data: res }) => setData(res.data))
      .catch((err) => { toast.error(err.message); navigate('/customer/providers'); })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const onBook = async (formData) => {
    setActionLoading(true);
    try {
      await bookingService.create({
        providerId: data.profile._id,
        ...formData
      });
      toast.success('Booking requested successfully!');
      setBookingModal(false);
      reset();
      navigate('/customer/bookings');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <CustomerLayout><div className="flex justify-center py-20"><Spinner size="lg" /></div></CustomerLayout>;
  }

  if (!data) return null;

  const { profile, user } = data;

  return (
    <CustomerLayout>
      <button onClick={() => navigate(-1)} className="flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to search
      </button>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Header Profile */}
          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <Avatar name={user.name} src={user.avatar} size="xl" className="w-24 h-24 text-3xl" />
              <div className="flex-1">
                <div className="flex flex-wrap justify-between items-start gap-4 mb-2">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center">
                      {user.name}
                      <CheckCircle2 className="w-5 h-5 text-blue-500 ml-2" />
                    </h1>
                    <div className="flex items-center text-slate-500 mt-1">
                      <MapPin className="w-4 h-4 mr-1.5" />
                      {profile.serviceLocation?.city}, {profile.serviceLocation?.state}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-3 py-1.5 rounded-lg font-semibold">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                    4.8 (120 reviews)
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-4">
                  {profile.serviceCategories?.map(c => (
                    <span key={c._id} className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm font-medium">{c.name}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* About */}
          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-4">About</h2>
            <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
              {profile.professionalDescription || "This provider hasn't added a description yet."}
            </p>
            {profile.previousExperience && (
              <div className="mt-6 pt-6 border-t border-slate-100">
                <h3 className="font-semibold text-slate-900 mb-2">Experience & Background</h3>
                <p className="text-slate-600">{profile.previousExperience}</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-slate-50 rounded-xl p-4">
                <div className="text-sm text-slate-500 mb-1">Experience</div>
                <div className="font-semibold text-slate-900">{profile.yearsOfExperience} Years</div>
              </div>
              <div className="bg-slate-50 rounded-xl p-4">
                <div className="text-sm text-slate-500 mb-1">Service Radius</div>
                <div className="font-semibold text-slate-900">{profile.serviceLocation?.serviceRadius || 0} km</div>
              </div>
            </div>
          </div>
        </div>

        {/* Booking Sidebar */}
        <div>
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card sticky top-6">
            <h2 className="text-xl font-bold text-slate-900 mb-2">Book Service</h2>
            <p className="text-sm text-slate-500 mb-6">Schedule an appointment with {user.name.split(' ')[0]}.</p>
            
            <Button size="lg" className="w-full text-base" onClick={() => setBookingModal(true)}>
              Request Booking
            </Button>
            
            <ul className="mt-6 space-y-4 text-sm text-slate-600">
              <li className="flex items-start">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                <span>100% Verified Professional</span>
              </li>
              <li className="flex items-start">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                <span>Secure Booking Process</span>
              </li>
              <li className="flex items-start">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                <span>Free cancellation up to 24 hours before</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <Modal isOpen={bookingModal} onClose={() => setBookingModal(false)} title="Request Booking">
        <form onSubmit={handleSubmit(onBook)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Service Category</label>
            <select 
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              {...register('serviceCategory', { required: true })}
            >
              <option value="">Select a service...</option>
              {profile.serviceCategories?.map(c => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input type="date" label="Date" required {...register('date', { required: true })} min={new Date().toISOString().split('T')[0]} />
            <Input type="time" label="Time" required {...register('time', { required: true })} />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Service Address</label>
            <textarea 
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm min-h-[80px]"
              placeholder="Full address where the service is required..."
              required
              {...register('address', { required: true })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Additional Notes (Optional)</label>
            <textarea 
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm min-h-[80px]"
              placeholder="Any special requirements or instructions..."
              {...register('notes')}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" type="button" onClick={() => setBookingModal(false)}>Cancel</Button>
            <Button type="submit" loading={actionLoading}>Confirm Request</Button>
          </div>
        </form>
      </Modal>
    </CustomerLayout>
  );
}
