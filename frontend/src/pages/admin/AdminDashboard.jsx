import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, FileText, Clock, CheckCircle, XCircle, ClipboardList, TrendingUp } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { AdminLayout } from '../../components/layout/AppLayout';
import StatCard from '../../components/ui/StatCard';
import Spinner from '../../components/ui/Spinner';
import { adminService } from '../../services/auth.service';

const STATUS_COLORS = {
  DRAFT: '#94a3b8',
  SUBMITTED: '#3b82f6',
  UNDER_REVIEW: '#eab308',
  APPROVED: '#22c55e',
  REJECTED: '#ef4444'
};

const CATEGORY_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#0ea5e9', '#3b82f6'];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getStats()
      .then(({ data }) => setStats(data.data.stats))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      </AdminLayout>
    );
  }

  // Format status for chart
  const allowedStatuses = ['APPROVED', 'UNDER_REVIEW', 'REJECTED'];
  const formattedStatus = (stats?.statusBreakdown || [])
    .filter(item => allowedStatuses.includes(item.status))
    .map(item => ({
      name: item.status.replace(/_/g, ' '),
      value: item.count,
      fill: STATUS_COLORS[item.status] || '#94a3b8'
    }));

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 pb-12">
        {/* Minimal Admin Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h1>
            <p className="text-slate-500 mt-1">Welcome back. Here's what's happening on your platform today.</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 text-sm font-semibold border border-brand-100">
              <TrendingUp className="w-4 h-4" /> Live Updates
            </span>
          </div>
        </div>

        {/* Stats Grid */}
        <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {[
            { title: "Total Providers", value: stats?.totalProviders ?? 0, icon: Users, color: 'blue' },
            { title: "Draft", value: stats?.draftApplications ?? 0, icon: ClipboardList, color: 'slate' },
            { title: "Submitted", value: stats?.submittedApplications ?? 0, icon: FileText, color: 'brand' },
            { title: "Under Review", value: stats?.underReview ?? 0, icon: Clock, color: 'amber' },
            { title: "Approved", value: stats?.approvedProviders ?? 0, icon: CheckCircle, color: 'emerald' },
            { title: "Rejected", value: stats?.rejectedApplications ?? 0, icon: XCircle, color: 'rose' }
          ].map((stat, i) => (
            <motion.div key={i} variants={itemVariants}>
              <StatCard title={stat.title} value={stat.value} icon={stat.icon} color={stat.color} />
            </motion.div>
          ))}
        </motion.div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card flex flex-col h-[450px]">
            <div>
              <h2 className="text-xl font-bold text-slate-900 mb-1">Application Status</h2>
              <p className="text-sm text-slate-500 mb-6">Distribution of active provider applications</p>
            </div>
            {formattedStatus.length > 0 ? (
              <div className="flex-1 min-h-0 flex flex-col">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={formattedStatus}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {formattedStatus.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)' }}
                      itemStyle={{ color: '#0f172a', fontWeight: 600 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 mt-2">
                  {formattedStatus.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm font-medium text-slate-700">
                      <span className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: item.fill }} />
                      {item.name} <span className="text-slate-400 ml-1">({item.value})</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-400 font-medium bg-slate-50 rounded-2xl border border-slate-100 border-dashed">No status data yet</div>
            )}
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card flex flex-col h-[450px]">
            <div>
              <h2 className="text-xl font-bold text-slate-900 mb-1">Top Service Categories</h2>
              <p className="text-sm text-slate-500 mb-6">Most popular categories by provider count</p>
            </div>
            {stats?.categoryBreakdown?.length > 0 ? (
              <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.categoryBreakdown} margin={{ top: 5, right: 20, bottom: 5, left: 0 }} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} allowDecimals={false} />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 13, fontWeight: 500 }} width={120} />
                    <Tooltip 
                      cursor={{ fill: '#f8fafc' }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)' }}
                      itemStyle={{ color: '#0f172a', fontWeight: 600 }}
                    />
                    <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={32}>
                      {stats.categoryBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-400 font-medium bg-slate-50 rounded-2xl border border-slate-100 border-dashed">No category data yet</div>
            )}
          </motion.div>
        </div>
      </motion.div>
    </AdminLayout>
  );
}
