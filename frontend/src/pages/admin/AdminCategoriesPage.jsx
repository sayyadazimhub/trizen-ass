import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { AdminLayout } from '../../components/layout/AppLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import SearchInput from '../../components/ui/SearchInput';
import Spinner from '../../components/ui/Spinner';
import { categoryService } from '../../services/auth.service';
import { useForm } from 'react-hook-form';
import { getCategoryIcon } from '../../utils/iconHelper';
import { Plus, Tags, Trash2, Edit2, Archive } from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } }
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 10 },
  show: { opacity: 1, scale: 1, y: 0 }
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const { register, handleSubmit, reset, setValue } = useForm();

  const load = () => {
    categoryService.getAll()
      .then(({ data }) => setCategories(data.data.categories))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    reset({ name: '', description: '', icon: 'Wrench', isActive: true });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setValue('name', cat.name);
    setValue('description', cat.description);
    setValue('icon', cat.icon);
    setValue('isActive', cat.isActive);
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (editing) {
        await categoryService.update(editing._id, { ...data, isActive: data.isActive !== 'false' });
        toast.success('Category updated');
      } else {
        await categoryService.create(data);
        toast.success('Category created');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Deactivate this category? It will no longer be visible to customers.')) return;
    try {
      await categoryService.delete(id);
      toast.success('Category deactivated');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleHardDelete = async (id) => {
    if (!confirm('Permanently delete this category? This action cannot be undone.')) return;
    try {
      await categoryService.hardDelete(id);
      toast.success('Category permanently deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-12">
        {/* Minimal Admin Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Categories</h1>
            <p className="text-slate-500 mt-1">Manage service categories and specializations.</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-sm font-semibold border border-slate-200">
              <Tags className="w-4 h-4" /> {categories.length} Total
            </span>
            <Button onClick={openCreate} className="shadow-sm">
              <Plus className="w-4 h-4 mr-1.5" /> Add Category
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="max-w-md bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
          <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search categories..." className="border-none shadow-none focus-within:shadow-none" />
        </div>

        {/* Categories Grid */}
        {loading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-2xl border-dashed">
            <Tags className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-lg font-medium text-slate-600">No categories found</p>
          </div>
        ) : (
          <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((cat) => {
              const Icon = getCategoryIcon(cat.name);
              return (
                <motion.div variants={itemVariants} key={cat._id} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-card hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${cat.isActive ? 'bg-brand-50 text-brand-600 group-hover:bg-brand-600 group-hover:text-white' : 'bg-slate-100 text-slate-400'}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${cat.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-50 text-slate-500 border-slate-200'}`}>
                      {cat.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  
                  <div className="flex-1 mb-6">
                    <h3 className={`font-bold text-lg tracking-tight mb-1 ${cat.isActive ? 'text-slate-900 group-hover:text-brand-700 transition-colors' : 'text-slate-500'}`}>{cat.name}</h3>
                    <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed">{cat.description}</p>
                  </div>
                  
                  <div className="flex gap-2 pt-4 border-t border-slate-100 mt-auto">
                    <Button variant="outline" size="sm" onClick={() => openEdit(cat)} className="flex-1 text-xs">
                      <Edit2 className="w-3.5 h-3.5 mr-1.5" /> Edit
                    </Button>
                    {cat.isActive && (
                      <Button variant="outline" size="sm" onClick={() => handleDelete(cat._id)} className="w-8 px-0 flex items-center justify-center text-amber-600 hover:text-amber-700 hover:bg-amber-50 border-amber-200 hover:border-amber-300" title="Deactivate Category">
                        <Archive className="w-4 h-4" />
                      </Button>
                    )}
                    <Button variant="outline" size="sm" onClick={() => handleHardDelete(cat._id)} className="w-8 px-0 flex items-center justify-center text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200 hover:border-rose-300" title="Delete Permanently">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </motion.div>

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Category' : 'New Category'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input label="Category Name" placeholder="e.g. Plumbing" {...register('name', { required: true })} />
          
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
            <textarea
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm min-h-[100px] focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all resize-none shadow-inner"
              placeholder="Describe what services fall under this category..."
              {...register('description')}
            />
          </div>
          
          {editing && (
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Status</label>
              <select className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none" {...register('isActive')}>
                <option value="true">Active (Visible to users)</option>
                <option value="false">Inactive (Hidden)</option>
              </select>
            </div>
          )}
          
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Save Changes' : 'Create Category'}</Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
