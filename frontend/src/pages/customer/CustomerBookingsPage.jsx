import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Calendar, MapPin, Search } from 'lucide-react';
import { CustomerLayout } from '../../components/layout/AppLayout';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { bookingService } from '../../services/auth.service';

export default function CustomerBookingsPage() {
  const [data, setData] = useState({ bookings: [], pagination: {} });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingService.getMyBookings()
      .then(({ data: res }) => setData(res.data))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'CONFIRMED': return <span className="bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full text-xs font-semibold">Confirmed</span>;
      case 'PENDING': return <span className="bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full text-xs font-semibold">Pending</span>;
      case 'COMPLETED': return <span className="bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full text-xs font-semibold">Completed</span>;
      case 'REJECTED': return <span className="bg-red-100 text-red-700 px-2.5 py-1 rounded-full text-xs font-semibold">Rejected</span>;
      case 'CANCELLED': return <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full text-xs font-semibold">Cancelled</span>;
      default: return <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full text-xs font-semibold">{status}</span>;
    }
  };

  return (
    <CustomerLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">My Bookings</h1>
        <p className="text-slate-500 mt-1">Manage and track your service requests</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : data.bookings.length === 0 ? (
        <EmptyState 
          icon={Calendar} 
          title="No bookings yet" 
          description="You haven't requested any services yet. Start by searching for a provider." 
        />
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {data.bookings.map((booking) => (
            <div key={booking._id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col">
              <div className="flex justify-between items-start mb-4 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-semibold text-lg text-slate-900">{booking.providerId?.userId?.name || 'Unknown Provider'}</h3>
                  <p className="text-sm text-slate-500 font-medium">{booking.serviceCategory?.name}</p>
                </div>
                {getStatusBadge(booking.status)}
              </div>
              
              <div className="space-y-3 flex-1">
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
              </div>

              {booking.notes && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div className="text-xs text-slate-500 mb-1">Your notes</div>
                  <p className="text-sm text-slate-700 italic">"{booking.notes}"</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </CustomerLayout>
  );
}
