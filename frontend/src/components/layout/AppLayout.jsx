import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Home, User, FolderOpen, LogOut, Menu, X, Calendar, Search, 
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { logout } from '../../store/authSlice';
import { cn } from '../../utils';
import Avatar from '../ui/Avatar';

const providerNav = [
  { to: '/provider/dashboard', label: 'Home', icon: Home },
  { to: '/provider/bookings', label: 'Bookings', icon: Calendar },
];

const adminNav = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/providers', label: 'Providers', icon: User },
  { to: '/admin/categories', label: 'Categories', icon: FolderOpen },
];

function NavLinks({ items, onNavigate, activeClass, inactiveClass }) {
  const location = useLocation();
  return (
    <nav className="space-y-1.5">
      {items.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          onClick={onNavigate}
          className={cn(
            'flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-all duration-200',
            location.pathname.startsWith(to)
              ? (activeClass || 'bg-brand-50 text-brand-700 shadow-sm')
              : (inactiveClass || 'text-slate-600 hover:bg-slate-50 hover:text-slate-900')
          )}
        >
          <Icon size={18} className={location.pathname.startsWith(to) ? '' : 'opacity-70'} />
          {label}
        </Link>
      ))}
    </nav>
  );
}

function AdminNavLinks({ items }) {
  return (
    <NavLinks
      items={items}
      activeClass="bg-brand-50 text-brand-700 shadow-sm border border-brand-100"
      inactiveClass="text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
    />
  );
}

const DropdownMenu = ({ isOpen, onClose, user, dispatch }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div 
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.95 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        className="absolute right-0 top-full mt-3 w-56 rounded-2xl border border-slate-200 bg-white text-left shadow-xl origin-top-right overflow-hidden"
      >
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">
          <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
          <p className="text-xs text-slate-500 truncate mt-0.5">{user?.email}</p>
        </div>
        <div className="p-2">
          <Link
            to={user?.role === 'PROVIDER' ? '/provider/profile' : '/customer/profile'}
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-brand-600 transition-colors"
            onClick={onClose}
          >
            <User size={16} />
            My Profile
          </Link>
          <button
            type="button"
            onClick={() => {
              dispatch(logout());
              onClose();
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors mt-1"
          >
            <LogOut size={16} />
            Log out
          </button>
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);

const MobileSidebar = ({ isOpen, onClose, navItems, user, dispatch, isAdmin = false }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="lg:hidden fixed inset-0 z-50">
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }} 
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
          onClick={onClose} 
        />
        <motion.aside 
          initial={{ x: '-100%' }} 
          animate={{ x: 0 }} 
          exit={{ x: '-100%' }}
          transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
          className="absolute left-0 top-0 h-full w-72 flex flex-col shadow-2xl bg-white text-slate-900"
        >
          <div className="flex justify-between items-center p-5 mb-2 border-b border-slate-100">
            <span className="text-xl font-bold tracking-tight text-brand-600">{isAdmin ? 'Admin Panel' : 'ProServe'}</span>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900"><X size={20} /></button>
          </div>
          
          <div className="flex-1 overflow-y-auto px-4 py-2">
            {isAdmin ? (
              <AdminNavLinks items={navItems} />
            ) : (
              <NavLinks items={navItems} onNavigate={onClose} />
            )}
          </div>
          
          <div className="p-5 border-t mt-auto border-slate-100 bg-slate-50">
            <div className="flex items-center gap-3 mb-4">
              <Avatar name={user?.name} size="sm" className="ring-2 ring-white shadow-sm" />
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate text-slate-900">{user?.name}</p>
                <p className="text-xs truncate text-slate-500">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={() => {
                dispatch(logout());
                onClose();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300 shadow-sm"
            >
              <LogOut size={16} /> Log out
            </button>
          </div>
        </motion.aside>
      </div>
    )}
  </AnimatePresence>
);

export function ProviderLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const location = useLocation();
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-brand-200 selection:text-brand-900">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl shadow-sm">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <button className="lg:hidden rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-sm hover:bg-slate-50 transition-colors" onClick={() => setSidebarOpen(true)}>
              <Menu size={20} />
            </button>
            <Link to="/provider/dashboard" className="text-2xl font-bold tracking-tight text-brand-700 hover:opacity-90 transition-opacity flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white text-lg leading-none">P</div>
              ProServe
            </Link>
          </div>

          <div className="hidden lg:flex lg:items-center">
            <nav className="flex items-center gap-1.5 rounded-2xl bg-slate-100/80 p-1.5 border border-slate-200/60 shadow-inner">
              {providerNav.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200',
                    location.pathname.startsWith(to)
                      ? 'bg-white text-brand-700 shadow-sm border border-slate-200/50'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50 border border-transparent',
                  )}
                >
                  <Icon size={16} className={location.pathname.startsWith(to) ? 'text-brand-600' : 'text-slate-400'} />
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex items-center rounded-full border-2 border-transparent transition-all duration-200 hover:border-brand-200 focus:outline-none focus:border-brand-300 shadow-sm"
              >
                <Avatar name={user?.name} size="sm" />
              </button>
              <DropdownMenu isOpen={menuOpen} onClose={() => setMenuOpen(false)} user={user} dispatch={dispatch} />
            </div>
          </div>
        </div>
      </header>

      <MobileSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} navItems={providerNav} user={user} dispatch={dispatch} />

      <main className="pt-[72px]">
        <div className="page-container">{children}</div>
      </main>
    </div>
  );
}

export function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-brand-200 selection:text-brand-900">
      
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 flex items-center justify-between bg-white border-b border-slate-200 px-4 h-16 shadow-sm">
        <button onClick={() => setSidebarOpen(true)} className="p-2 -ml-2 rounded-lg hover:bg-slate-50 text-slate-600 transition-colors">
          <Menu size={24} />
        </button>
        <span className="font-bold tracking-wide text-slate-900">ProServe Admin</span>
        <Avatar name={user?.name} size="sm" className="ring-2 ring-slate-100" />
      </div>

      <MobileSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} navItems={adminNav} user={user} dispatch={dispatch} isAdmin={true} />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-[265px] lg:flex-col bg-white border-r border-slate-200 shadow-xl z-30">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/20 text-white text-lg font-bold">
            P
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">ProServe</h1>
            <p className="text-xs font-semibold text-brand-600 uppercase tracking-widest mt-0.5">Admin Panel</p>
          </div>
        </div>
        
        <div className="flex-1 p-4 overflow-y-auto">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-3">Menu</p>
          <AdminNavLinks items={adminNav} />
        </div>
        
        <div className="p-5 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3 mb-4 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
            <Avatar name={user?.name} size="sm" className="ring-2 ring-slate-100 shadow-sm" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 truncate">{user?.name}</p>
              <p className="text-xs font-medium text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => dispatch(logout())}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-rose-600 bg-white border border-rose-200 hover:bg-rose-50 hover:border-rose-300 shadow-sm transition-all"
          >
            <LogOut size={16} /> Log out
          </button>
        </div>
      </aside>

      <main className="lg:pl-72 pt-16 lg:pt-0">
        <div className="page-container py-8">{children}</div>
      </main>
    </div>
  );
}

const customerNav = [
  { to: '/customer/dashboard', label: 'Home', icon: Home },
  { to: '/customer/providers', label: 'Search Pros', icon: Search },
  { to: '/customer/bookings', label: 'My Bookings', icon: Calendar },
];

export function CustomerLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const location = useLocation();
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-brand-200 selection:text-brand-900">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl shadow-sm">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <button className="lg:hidden rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-sm hover:bg-slate-50 transition-colors" onClick={() => setSidebarOpen(true)}>
              <Menu size={20} />
            </button>
            <Link to="/customer/dashboard" className="text-2xl font-bold tracking-tight text-brand-700 hover:opacity-90 transition-opacity flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white text-lg leading-none">P</div>
              ProServe
            </Link>
          </div>

          <div className="hidden lg:flex lg:items-center">
            <nav className="flex items-center gap-1.5 rounded-2xl bg-slate-100/80 p-1.5 border border-slate-200/60 shadow-inner">
              {customerNav.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200',
                    location.pathname === to || (to !== '/customer/dashboard' && location.pathname.startsWith(to))
                      ? 'bg-white text-brand-700 shadow-sm border border-slate-200/50'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50 border border-transparent',
                  )}
                >
                  <Icon size={16} className={location.pathname === to || (to !== '/customer/dashboard' && location.pathname.startsWith(to)) ? 'text-brand-600' : 'text-slate-400'} />
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex items-center rounded-full border-2 border-transparent transition-all duration-200 hover:border-brand-200 focus:outline-none focus:border-brand-300 shadow-sm"
              >
                <Avatar name={user?.name} size="sm" />
              </button>
              <DropdownMenu isOpen={menuOpen} onClose={() => setMenuOpen(false)} user={user} dispatch={dispatch} />
            </div>
          </div>
        </div>
      </header>

      <MobileSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} navItems={customerNav} user={user} dispatch={dispatch} />

      <main className="pt-[72px]">
        <div className="page-container">{children}</div>
      </main>
    </div>
  );
}
