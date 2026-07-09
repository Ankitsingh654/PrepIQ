import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import {
  GraduationCap,
  LogOut,
  User as UserIcon,
  ShieldAlert,
  Trophy,
  BarChart3,
  BookMarked,
  Newspaper,
  Crown,
  Menu,
  X,
  ChevronDown,
  Globe,
  Settings,
  BookOpen
} from 'lucide-react';

const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [lang, setLang] = useState(localStorage.getItem('prepiq_lang') || 'en');

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setIsProfileDropdownOpen(false);
    setIsOpen(false);
    navigate('/');
  };

  const toggleLanguage = () => {
    const newLang = lang === 'en' ? 'hi' : 'en';
    localStorage.setItem('prepiq_lang', newLang);
    setLang(newLang);
    window.dispatchEvent(new Event('languageChange'));
  };

  const isActive = (path: string) => location.pathname === path;

  // Active styles helper
  const linkClass = (path: string) => {
    const base = "flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200";
    if (isActive(path)) {
      return `${base} bg-primary-50 text-primary-700 font-semibold`;
    }
    return `${base} text-slate-600 hover:text-primary-600 hover:bg-slate-50`;
  };

  // Mobile active styles helper
  const mobileLinkClass = (path: string) => {
    const base = "block px-3 py-2 rounded-lg text-base font-medium transition-all duration-250";
    if (isActive(path)) {
      return `${base} bg-primary-50 text-primary-700 font-semibold border-l-4 border-primary-600`;
    }
    return `${base} text-slate-600 hover:text-primary-600 hover:bg-slate-50`;
  };

  return (
    <nav className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Main Nav */}
          <div className="flex items-center flex-1">
            <Link to={isAuthenticated ? "/dashboard" : "/"} className="flex items-center space-x-2 shrink-0">
              <div className="bg-primary-600 text-white p-1.5 rounded-lg">
                <GraduationCap className="h-6 w-6" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-indigo-650 bg-clip-text text-transparent tracking-tight">
                PrepIQ
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex ml-8 space-x-2">
              {!isAuthenticated ? (
                // Public links when NOT logged in
                <>
                  <Link to="/" className={linkClass('/')}>
                    <span>Home</span>
                  </Link>
                  <Link to="/about" className={linkClass('/about')}>
                    <span>About</span>
                  </Link>
                  <Link to="/contact" className={linkClass('/contact')}>
                    <span>Contact</span>
                  </Link>
                </>
              ) : (
                // Authenticated Portal links when logged in
                <>
                  <Link to="/dashboard" className={linkClass('/dashboard')}>
                    <BookOpen className="w-4 h-4" />
                    <span>Dashboard</span>
                  </Link>
                  <Link to="/leaderboard" className={linkClass('/leaderboard')}>
                    <Trophy className="w-4 h-4" />
                    <span>Leaderboard</span>
                  </Link>
                  <Link to="/bookmarks" className={linkClass('/bookmarks')}>
                    <BookMarked className="w-4 h-4" />
                    <span>Bookmarks</span>
                  </Link>
                  <Link to="/analytics" className={linkClass('/analytics')}>
                    <BarChart3 className="w-4 h-4" />
                    <span>Analytics</span>
                  </Link>
                  <Link to="/state-current-affairs" className={linkClass('/state-current-affairs')}>
                    <Newspaper className="w-4 h-4" />
                    <span>Current Affairs</span>
                  </Link>
                  <Link to="/subscriptions" className={linkClass('/subscriptions')}>
                    <Crown className="w-4 h-4 text-amber-500 fill-amber-100" />
                    <span>Premium Plans</span>
                  </Link>
                  {user?.role === 'ADMIN' && (
                    <Link to="/admin" className={linkClass('/admin')}>
                      <ShieldAlert className="w-4 h-4 text-amber-600" />
                      <span>Admin Panel</span>
                    </Link>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Right Actions */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Language Selector */}
            <button
              onClick={toggleLanguage}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 transition-all active:scale-95"
              title="Toggle Language"
            >
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              <span>{lang === 'en' ? 'EN' : 'हिंदी'}</span>
            </button>

            {isAuthenticated && user ? (
              <div className="relative" ref={dropdownRef}>
                {/* Profile Trigger */}
                <button
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  className="flex items-center space-x-2 p-1.5 rounded-lg hover:bg-slate-50 transition-all border border-transparent hover:border-slate-200"
                >
                  <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-sm shadow-inner uppercase">
                    {user?.fullName?.charAt(0) ?? ""}
                  </div>
                  <div className="text-left leading-none max-w-[120px] hidden sm:block">
                    <p className="text-xs font-semibold text-slate-800 truncate">{user.fullName}</p>
                    <span className="text-[10px] text-slate-500 capitalize">{user?.role?.toLowerCase() ?? ""}</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${isProfileDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Profile Dropdown Menu */}
                {isProfileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white shadow-xl ring-1 ring-black/5 divide-y divide-slate-100 py-1 transition-all z-50">
                    <div className="px-4 py-3">
                      <p className="text-sm font-semibold text-slate-900 truncate">{user.fullName}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                    <div className="py-1">
                      <Link
                        to="/profile"
                        onClick={() => setIsProfileDropdownOpen(false)}
                        className="flex items-center space-x-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        <UserIcon className="w-4 h-4 text-slate-400" />
                        <span>My Profile</span>
                      </Link>
                      {user.role === 'ADMIN' && (
                        <Link
                          to="/admin"
                          onClick={() => setIsProfileDropdownOpen(false)}
                          className="flex items-center space-x-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          <Settings className="w-4 h-4 text-slate-400" />
                          <span>Admin Panel</span>
                        </Link>
                      )}
                    </div>
                    <div className="py-1">
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center space-x-2 px-4 py-2 text-sm text-red-650 hover:bg-red-50 transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4 text-red-500" />
                        <span className="font-medium">Log Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              // Actions when NOT logged in
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="text-slate-600 hover:text-primary-600 font-semibold text-sm px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm px-4 py-2 rounded-lg shadow-sm shadow-primary-100 hover:shadow transition-all active:scale-98"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      {isOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white/98 backdrop-blur-md shadow-inner animate-in slide-in-from-top-4 duration-200">
          <div className="px-3 pt-2 pb-4 space-y-1">
            {/* Language Selector Mobile */}
            <div className="px-3 py-2 border-b border-slate-100 mb-2">
              <button
                onClick={toggleLanguage}
                className="w-full flex items-center justify-center space-x-2 px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 transition-colors"
              >
                <Globe className="w-4 h-4 text-slate-500" />
                <span>Language: {lang === 'en' ? 'English' : 'हिंदी'}</span>
              </button>
            </div>

            {!isAuthenticated ? (
              // Mobile Links when NOT logged in
              <>
                <Link to="/" onClick={() => setIsOpen(false)} className={mobileLinkClass('/')}>
                  Home
                </Link>
                <Link to="/about" onClick={() => setIsOpen(false)} className={mobileLinkClass('/about')}>
                  About
                </Link>
                <Link to="/contact" onClick={() => setIsOpen(false)} className={mobileLinkClass('/contact')}>
                  Contact
                </Link>
                <div className="pt-4 border-t border-slate-100 flex flex-col space-y-2 px-3">
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="w-full text-center py-2.5 rounded-lg border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsOpen(false)}
                    className="w-full text-center py-2.5 rounded-lg bg-primary-600 text-white font-semibold text-sm hover:bg-primary-700 transition-colors"
                  >
                    Sign Up Free
                  </Link>
                </div>
              </>
            ) : (
              // Mobile Links when logged in
              <>
                {user && (
                  <div className="px-3 py-3 border-b border-slate-100 flex items-center space-x-3 mb-2 bg-slate-50/50 rounded-xl">
                    <div className="w-10 h-10 rounded-lg bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-base shadow-sm uppercase">
                      {user?.fullName?.charAt(0) ?? ""}
                    </div>
                    <div className="text-left overflow-hidden">
                      <p className="text-sm font-bold text-slate-800 truncate leading-none">{user?.fullName ?? ""}</p>
                      <p className="text-xs text-slate-500 truncate mt-1">{user.email}</p>
                    </div>
                  </div>
                )}

                <Link to="/dashboard" onClick={() => setIsOpen(false)} className={mobileLinkClass('/dashboard')}>
                  Dashboard
                </Link>
                <Link to="/leaderboard" onClick={() => setIsOpen(false)} className={mobileLinkClass('/leaderboard')}>
                  Leaderboard
                </Link>
                <Link to="/bookmarks" onClick={() => setIsOpen(false)} className={mobileLinkClass('/bookmarks')}>
                  Bookmarks
                </Link>
                <Link to="/analytics" onClick={() => setIsOpen(false)} className={mobileLinkClass('/analytics')}>
                  Analytics
                </Link>
                <Link to="/state-current-affairs" onClick={() => setIsOpen(false)} className={mobileLinkClass('/state-current-affairs')}>
                  Current Affairs
                </Link>
                <Link to="/subscriptions" onClick={() => setIsOpen(false)} className={mobileLinkClass('/subscriptions')}>
                  Premium Plans
                </Link>
                {user?.role === 'ADMIN' && (
                  <Link to="/admin" onClick={() => setIsOpen(false)} className={mobileLinkClass('/admin')}>
                    Admin Panel
                  </Link>
                )}

                <div className="pt-4 mt-4 border-t border-slate-100 space-y-1">
                  <Link
                    to="/profile"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center space-x-2 px-3 py-2 rounded-lg text-base font-medium text-slate-600 hover:text-primary-600 hover:bg-slate-50 transition-colors"
                  >
                    <UserIcon className="w-5 h-5 text-slate-400" />
                    <span>My Profile</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center space-x-2 px-3 py-2 rounded-lg text-base font-medium text-red-600 hover:bg-red-50 transition-colors text-left"
                  >
                    <LogOut className="w-5 h-5 text-red-500" />
                    <span>Log Out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
