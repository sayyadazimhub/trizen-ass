import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { AdminLayout } from '../../components/layout/AppLayout';
import SearchInput from '../../components/ui/SearchInput';
import Select from '../../components/ui/Select';
import Pagination from '../../components/ui/Pagination';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { adminService, categoryService } from '../../services/auth.service';
import { debounce, formatDate } from '../../utils';
import { Users, Filter } from 'lucide-react';

export default function AdminProvidersPage() {
  const [data, setData] = useState({ providers: [], pagination: {} });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const fetchProviders = useMemo(
    () => debounce(async (params) => {
      setLoading(true);
      try {
        const { data: res } = await adminService.getProviders(params);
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
    categoryService.getAll().then(({ data }) => setCategories(data.data.categories));
  }, []);

  useEffect(() => {
    fetchProviders({ page, search, status, category, city, sort });
  }, [page, search, status, category, city, sort, fetchProviders]);

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'DRAFT', label: 'Draft' },
    { value: 'SUBMITTED', label: 'Submitted' },
    { value: 'UNDER_REVIEW', label: 'Under Review' },
    { value: 'APPROVED', label: 'Approved' },
    { value: 'REJECTED', label: 'Rejected' },
  ];

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-12">
        {/* Minimal Admin Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Providers Management</h1>
            <p className="text-slate-500 mt-1">Review applications and manage service professionals.</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-sm font-semibold border border-slate-200">
              <Users className="w-4 h-4" /> {data.pagination?.total || 0} Total
            </span>
          </div>
        </div>

        {/* Filters */}
        <motion.div 
          initial={{ opacity: 0, y: -10 }} 
          animate={{ opacity: 1, y: 0 }}
          className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 p-4 bg-white rounded-2xl border border-slate-200 shadow-sm"
        >
          <div className="lg:col-span-2 relative">
            <SearchInput value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search providers by name or email..." />
          </div>
          <Select options={statusOptions} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} />
          <Select
            options={[{ value: '', label: 'All Categories' }, ...categories.map((c) => ({ value: c._id, label: c.name }))]}
            value={category}
            onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          />
          <Select
            options={[{ value: 'newest', label: 'Newest First' }, { value: 'oldest', label: 'Oldest First' }]}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          />
        </motion.div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : data.providers.length === 0 ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <EmptyState icon={Filter} title="No providers found" description="Try adjusting your search or filters to find what you're looking for." />
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="hidden lg:block overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600 uppercase tracking-wider text-xs">Provider</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600 uppercase tracking-wider text-xs">Contact</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600 uppercase tracking-wider text-xs">Services</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600 uppercase tracking-wider text-xs">Location</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600 uppercase tracking-wider text-xs">Status</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600 uppercase tracking-wider text-xs">Submitted</th>
                    <th className="px-6 py-4" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.providers.map(({ user, profile, application }, i) => (
                    <motion.tr 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      transition={{ delay: i * 0.03 }}
                      key={profile._id} 
                      className="hover:bg-slate-50 transition-colors group"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={user.name} size="sm" />
                          <span className="font-semibold text-slate-900">{user.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        <div className="font-medium">{user.email}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{user.phone}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1.5 max-w-[200px]">
                          {profile.serviceCategories?.slice(0, 2).map((c) => (
                            <span key={c._id} className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2 py-1 rounded-md">{c.name}</span>
                          ))}
                          {(profile.serviceCategories?.length || 0) > 2 && (
                            <span className="text-[11px] font-medium text-slate-500 bg-slate-50 px-2 py-1 rounded-md">+{profile.serviceCategories.length - 2}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-700">{profile.serviceLocation?.city || '—'}</td>
                      <td className="px-6 py-4"><Badge status={application?.status || 'DRAFT'} /></td>
                      <td className="px-6 py-4 text-slate-500 font-medium">{formatDate(application?.submittedAt)}</td>
                      <td className="px-6 py-4 text-right">
                        <Link to={`/admin/providers/${profile._id}`} className="text-brand-600 hover:text-brand-700 font-semibold text-sm opacity-0 group-hover:opacity-100 transition-opacity">View Details</Link>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:hidden space-y-4 mt-4">
              {data.providers.map(({ user, profile, application }, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  transition={{ delay: i * 0.05 }}
                  key={profile._id}
                >
                  <Link to={`/admin/providers/${profile._id}`} className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-4 mb-3">
                      <Avatar name={user.name} size="sm" />
                      <div>
                        <p className="font-semibold text-slate-900">{user.name}</p>
                        <p className="text-xs text-slate-500">{user.email}</p>
                      </div>
                      <Badge status={application?.status || 'DRAFT'} className="ml-auto" />
                    </div>
                    <div className="flex justify-between items-center text-sm text-slate-600 pt-3 border-t border-slate-100">
                      <span className="font-medium">{profile.serviceLocation?.city || 'No location'}</span>
                      <span className="text-brand-600 font-semibold">Review &rarr;</span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <Pagination page={data.pagination.page} pages={data.pagination.pages} onPageChange={setPage} />
            </div>
          </motion.div>
        )}
      </motion.div>
    </AdminLayout>
  );
}
