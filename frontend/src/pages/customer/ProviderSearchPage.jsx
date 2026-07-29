import { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MapPin, Search, Star, Filter } from 'lucide-react';
import { CustomerLayout } from '../../components/layout/AppLayout';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { customerService, categoryService } from '../../services/auth.service';
import { debounce } from '../../utils';

export default function ProviderSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState({ providers: [], pagination: {} });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const city = searchParams.get('city') || '';

  const fetchProviders = useMemo(
    () => debounce(async (params) => {
      setLoading(true);
      try {
        const { data: res } = await customerService.searchProviders(params);
        setData(res.data);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    }, 400),
    []
  );

  useEffect(() => {
    categoryService.getAll().then(({ data }) => setCategories(data.data.categories.filter(c => c.isActive)));
  }, []);

  useEffect(() => {
    fetchProviders({ search, category, city });
  }, [search, category, city, fetchProviders]);

  const updateParam = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) newParams.set(key, value);
    else newParams.delete(key);
    setSearchParams(newParams);
  };

  return (
    <CustomerLayout>
      <div className="flex flex-col md:flex-row gap-6">
        {/* Filters Sidebar */}
        <div className="w-full md:w-64 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center"><Filter className="w-4 h-4 mr-2" /> Filters</h3>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Search Name</label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
                <input 
                  type="text" 
                  value={search}
                  onChange={(e) => updateParam('search', e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500" 
                  placeholder="e.g. John Doe"
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
              <select 
                value={category}
                onChange={(e) => updateParam('category', e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 bg-white"
              >
                <option value="">All Categories</option>
                {categories.map(c => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">City</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
                <input 
                  type="text" 
                  value={city}
                  onChange={(e) => updateParam('city', e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500" 
                  placeholder="e.g. Mumbai"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="flex-1">
          <h2 className="text-xl font-bold text-slate-900 mb-4">
            {loading ? 'Searching...' : `${data.pagination.total || 0} Providers Found`}
          </h2>

          {loading ? (
            <div className="flex justify-center py-20"><Spinner size="lg" /></div>
          ) : data.providers.length === 0 ? (
            <EmptyState icon={Search} title="No providers found" description="Try adjusting your filters to find what you're looking for." />
          ) : (
            <div className="grid lg:grid-cols-2 gap-4">
              {data.providers.map(({ profile, user }) => (
                <div key={profile._id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-card transition-shadow">
                  <div className="flex items-start gap-4 mb-4">
                    <Avatar name={user.name} src={user.avatar} size="lg" />
                    <div>
                      <h3 className="font-semibold text-lg text-slate-900">{user.name}</h3>
                      <div className="flex items-center text-sm text-slate-500 mb-1">
                        <MapPin className="w-3.5 h-3.5 mr-1" />
                        {profile.serviceLocation?.city || 'No Location specified'}
                      </div>
                      <div className="flex items-center text-sm font-medium text-amber-600">
                        <Star className="w-4 h-4 mr-1 fill-amber-600" />
                        4.8 (120 reviews) {/* Mocked for now */}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {profile.serviceCategories?.slice(0, 3).map(c => (
                      <span key={c._id} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-md">{c.name}</span>
                    ))}
                  </div>
                  <Link to={`/customer/providers/${profile._id}`}>
                    <Button variant="outline" className="w-full">View Profile</Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </CustomerLayout>
  );
}
