import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, Star, Calendar, MapPin, ChevronRight, ShieldCheck,
  Wrench, Home, Car, Scissors, Monitor, Heart, Zap, Brush, ShoppingBag, Briefcase
} from 'lucide-react';
import { CustomerLayout } from '../../components/layout/AppLayout';
import Button from '../../components/ui/Button';
import { customerService, categoryService, bookingService } from '../../services/auth.service';

import { getCategoryIcon } from '../../utils/iconHelper';

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    categoryService.getAll().then(({ data }) => setCategories(data.data.categories.filter(c => c.isActive)));
    bookingService.getMyBookings({ limit: 3 }).then(({ data }) => setRecentBookings(data.data.bookings));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/customer/providers?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <CustomerLayout>
      {/* Hero Section */}
      <div className="relative bg-brand-700 text-white rounded-2xl p-8 md:p-12 overflow-hidden mb-10">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white to-transparent" />
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-3xl md:text-5xl font-bold mb-4">Find trusted professionals for your needs</h1>
          <p className="text-brand-100 text-lg mb-8">Book top-rated service providers instantly. 100% verified and secure.</p>

          <form onSubmit={handleSearch} className="flex bg-white rounded-lg p-1.5 shadow-lg max-w-xl">
            <div className="flex-1 flex items-center px-4">
              <Search className="text-slate-400 w-5 h-5 mr-3" />
              <input
                type="text"
                placeholder="What service do you need?"
                className="w-full text-slate-900 focus:outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button type="submit" size="lg">Search</Button>
          </form>
        </div>
      </div>

      {/* Categories */}
      <div className="mb-12">
        <div className="flex justify-between items-end mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Popular Categories</h2>
          <Link to="/customer/providers" className="text-brand-600 hover:underline font-medium flex items-center">
            View All <ChevronRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {categories.slice(0, 10).map((cat) => {
            const Icon = getCategoryIcon(cat.name);
            return (
              <Link
                key={cat._id}
                to={`/customer/providers?category=${cat._id}`}
                className="bg-white border border-slate-200 rounded-xl p-6 text-center hover:shadow-card hover:border-brand-200 transition-all group"
              >
                <div className="w-12 h-12 bg-slate-50 text-slate-600 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-brand-50 group-hover:text-brand-600 transition-colors">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-slate-900">{cat.name}</h3>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Bookings */}
      {recentBookings.length > 0 && (
        <div>
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-2xl font-bold text-slate-900">Recent Bookings</h2>
            <Link to="/customer/bookings" className="text-brand-600 hover:underline font-medium flex items-center">
              View All <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {recentBookings.map((booking) => (
              <div key={booking._id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <div className="flex justify-between items-start mb-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${booking.status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-700' :
                      booking.status === 'PENDING' ? 'bg-amber-100 text-amber-700' :
                        booking.status === 'COMPLETED' ? 'bg-blue-100 text-blue-700' :
                          'bg-slate-100 text-slate-600'
                    }`}>
                    {booking.status}
                  </span>
                  <span className="text-xs text-slate-400">{new Date(booking.createdAt).toLocaleDateString()}</span>
                </div>
                <h3 className="font-semibold text-slate-900">{booking.providerId?.userId?.name || 'Unknown Provider'}</h3>
                <p className="text-sm text-slate-500 mb-3">{booking.serviceCategory?.name}</p>
                <div className="flex items-center text-sm text-slate-600 mb-1">
                  <Calendar className="w-4 h-4 mr-2 text-slate-400" />
                  {new Date(booking.date).toLocaleDateString()} at {booking.time}
                </div>
                <div className="flex items-center text-sm text-slate-600">
                  <MapPin className="w-4 h-4 mr-2 text-slate-400" />
                  <span className="truncate">{booking.address}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </CustomerLayout>
  );
}
