import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Calendar, MapPin, Search, Check, X, CheckCircle } from 'lucide-react';
import { ProviderLayout } from '../../components/layout/AppLayout';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Button from '../../components/ui/Button';
import { bookingService } from '../../services/auth.service';

export default function ProviderBookingsPage() {
  const [data, setData] = useState({ bookings: [], pagination: {} });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchBookings = () => {
    setLoading(true);
    bookingService.getMyBookings()
      .then(({ data: res }) => setData(res.data))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleStatusChange = async (id, status) => {
    setActionLoading(id);
    try {
      await bookingService.updateStatus(id, status);
      toast.success(`Booking ${status.toLowerCase()} successfully`);
      fetchBookings();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'CONFIRMED': return <span className="bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full text-xs font-semibold">Confirmed</span>;
      case 'PENDING': return <span className="bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full text-xs font-semibold">Pending Review</span>;
      case 'COMPLETED': return <span className="bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full text-xs font-semibold">Completed</span>;
      case 'REJECTED': return <span className="bg-red-100 text-red-700 px-2.5 py-1 rounded-full text-xs font-semibold">Declined</span>;
      case 'CANCELLED': return <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full text-xs font-semibold">Cancelled by Customer</span>;
      default: return <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full text-xs font-semibold">{status}</span>;
    }
  };

  return (
    <ProviderLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Manage Bookings</h1>
        <p className="text-slate-500 mt-1">Review and update your service requests</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : data.bookings.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No bookings yet"
          description="You don't have any booking requests at the moment."
        />
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {data.bookings.map((booking) => (
            <div key={booking._id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col">
              <div className="flex justify-between items-start mb-4 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-semibold text-lg text-slate-900">{booking.customerId?.name}</h3>
                  <p className="text-sm text-slate-500 font-medium">{booking.serviceCategory?.name}</p>
                </div>
                {getStatusBadge(booking.status)}
              </div>

              <div className="space-y-3 flex-1 mb-6">
                <div className="flex items-start text-sm text-slate-600">
                  <Calendar className="w-4 h-4 mr-2.5 mt-0.5 text-slate-400 shrink-0" />
                  <div>
                    <div className="font-medium text-slate-900">{new Date(booking.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                    <div>at {booking.time}</div>
                  </div>
                </div>
                <div className="flex items-start text-sm text-slate-600">
                  <MapPin className="w-4 h-4 mr-2.5 mt-0.5 text-slate-400 shrink-0" />
                  <span>{booking.address}</span>
                </div>
                <div className="flex items-start text-sm text-slate-600">
                  <div className="w-4 h-4 mr-2.5 mt-0.5 text-slate-400 shrink-0 flex justify-center font-bold">@</div>
                  <span>{booking.customerId?.email} | {booking.customerId?.phone}</span>
                </div>

                {booking.notes && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <div className="text-xs text-slate-500 mb-1">Customer Notes</div>
                    <p className="text-sm text-slate-700 italic">"{booking.notes}"</p>
                  </div>
                )}
              </div>

              {/* Actions based on Status */}
              {booking.status === 'PENDING' && (
                <div className="grid grid-cols-2 gap-3 mt-auto border-t border-slate-100 pt-4">
                  <Button
                    variant="outline"
                    className="w-full text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                    onClick={() => handleStatusChange(booking._id, 'REJECTED')}
                    disabled={actionLoading === booking._id}
                  >
                    <X className="w-4 h-4 mr-2" /> Decline
                  </Button>
                  <Button
                    className="w-full bg-brand-600 hover:bg-brand-700"
                    onClick={() => handleStatusChange(booking._id, 'CONFIRMED')}
                    loading={actionLoading === booking._id}
                  >
                    <Check className="w-4 h-4 mr-2" /> Accept
                  </Button>
                </div>
              )}

              {booking.status === 'CONFIRMED' && (
                <div className="mt-auto border-t border-slate-100 pt-4">
                  <Button
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                    onClick={() => handleStatusChange(booking._id, 'COMPLETED')}
                    loading={actionLoading === booking._id}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" /> Mark as Completed
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </ProviderLayout>
  );
}
