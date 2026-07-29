import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, Search, ShieldCheck, CheckCircle, Clock, Zap, Star, ChevronRight
} from 'lucide-react';
import Button from '../components/ui/Button';
import { categoryService } from '../services/auth.service';
import { getCategoryIcon } from '../utils/iconHelper';

export default function LandingPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    categoryService.getAll()
      .then(({ data }) => setCategories(data.data.categories.filter(c => c.isActive) || []))
      .catch(() => setCategories([]));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/customer/providers?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-brand-100 selection:text-brand-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
              <Zap className="text-white w-5 h-5" />
            </div>
            <span className="text-2xl font-bold text-slate-900 tracking-tight">ProServe</span>
          </div>
          <div className="flex gap-4 items-center">
            <Link to="/login" className="text-slate-600 hover:text-slate-900 font-medium transition-colors hidden sm:block">Sign In</Link>
            <Link to="/register"><Button className="shadow-lg shadow-brand-500/20">Get Started</Button></Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white pt-24 pb-32">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-brand-50 via-white to-white opacity-70" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-block py-1 px-3 rounded-full bg-brand-100 text-brand-700 text-sm font-semibold mb-6 tracking-wide uppercase">
              Trusted by 10,000+ Customers
            </span>
            <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-8 leading-tight max-w-4xl mx-auto">
              Expert home services, <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-indigo-600">delivered to your door.</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-12 leading-relaxed">
              Instantly book highly rated professionals for cleaning, repairs, beauty, and more. Transparent pricing, verified experts, and secure payments.
            </p>

            <div className="max-w-2xl mx-auto bg-white p-2 md:p-3 rounded-2xl shadow-xl border border-slate-200 focus-within:ring-4 focus-within:ring-brand-500/20 transition-all">
              <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3">
                <div className="flex-1 flex items-center px-4 bg-slate-50 rounded-xl border border-slate-100 h-14">
                  <Search className="text-slate-400 w-5 h-5 mr-3" />
                  <input 
                    type="text" 
                    placeholder="What service do you need today? (e.g. Plumber, Cleaner)" 
                    className="w-full bg-transparent text-slate-900 focus:outline-none placeholder-slate-400 text-lg"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button type="submit" size="lg" className="h-14 px-8 text-lg font-semibold shrink-0">Search Providers</Button>
              </form>
            </div>
            
            <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm font-medium text-slate-500">
              <div className="flex items-center gap-2"><CheckCircle className="text-emerald-500 w-4 h-4" /> Verified Professionals</div>
              <div className="flex items-center gap-2"><CheckCircle className="text-emerald-500 w-4 h-4" /> Transparent Pricing</div>
              <div className="flex items-center gap-2"><CheckCircle className="text-emerald-500 w-4 h-4" /> Instant Booking</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="py-24 bg-slate-50 border-t border-slate-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div className="max-w-2xl">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Popular Services</h2>
              <p className="text-slate-600 text-lg">Browse our most requested services and find the perfect professional for your next project.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.slice(0, 8).map((cat, i) => {
              const Icon = getCategoryIcon(cat.name);
              return (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  key={cat._id}
                >
                  <Link 
                    to={`/login?redirect=/customer/providers?category=${cat._id}`}
                    className="block bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-xl hover:border-brand-200 transition-all duration-300 group h-full"
                  >
                    <div className="w-14 h-14 bg-slate-50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-brand-50 group-hover:scale-110 transition-all duration-300">
                      <Icon className="w-7 h-7 text-slate-600 group-hover:text-brand-600" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-brand-700 transition-colors">{cat.name}</h3>
                    <p className="text-slate-500 line-clamp-2">{cat.description}</p>
                  </Link>
                </motion.div>
              );
            })}
          </div>
          
          <div className="mt-12 text-center">
            <Link to="/login">
              <Button variant="secondary" size="lg" className="px-8 font-semibold group">
                View All Services <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">How ProServe Works</h2>
            <p className="text-slate-600 text-lg max-w-2xl mx-auto">Get your tasks done in three simple steps.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Connecting Line */}
            <div className="hidden md:block absolute top-12 left-1/6 right-1/6 h-0.5 bg-gradient-to-r from-brand-100 via-brand-200 to-brand-100 z-0" />
            
            {[
              { icon: Search, title: '1. Find a Professional', desc: 'Search for the service you need and browse through verified profiles.' },
              { icon: Clock, title: '2. Book Instantly', desc: 'Select a suitable time slot and confirm your booking securely.' },
              { icon: Star, title: '3. Relax & Rate', desc: 'The professional arrives and completes the job. Leave a review!' },
            ].map((step, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }} 
                whileInView={{ opacity: 1, y: 0 }} 
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative z-10 flex flex-col items-center text-center"
              >
                <div className="w-24 h-24 bg-white rounded-full border-8 border-slate-50 shadow-xl flex items-center justify-center mb-6">
                  <step.icon className="w-10 h-10 text-brand-600" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3">{step.title}</h3>
                <p className="text-slate-600 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-50 border-t border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-brand-600 flex items-center justify-center">
              <Zap className="text-white w-4 h-4" />
            </div>
            <span className="text-xl font-bold text-slate-900">ProServe</span>
          </div>
          <p className="text-slate-500 text-sm">© {new Date().getFullYear()} ProServe Inc. All rights reserved.</p>
          <div className="flex gap-6 text-sm font-medium text-slate-600">
            <Link to="#" className="hover:text-brand-600 transition-colors">Terms</Link>
            <Link to="#" className="hover:text-brand-600 transition-colors">Privacy</Link>
            <Link to="#" className="hover:text-brand-600 transition-colors">Help Center</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
