import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Search, Menu, User, Home, MapPin, Shield } from 'lucide-react';
import { cn } from '../utils';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import axios from 'axios';
import BASE_URL, { API_ROUTES } from '../config/api';

export default function Header({ isSidebarCollapsed, toggleSidebar }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { lang, toggleLang, t } = useLang();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);
  const debounceRef = useRef(null);

  const getBreadcrumbs = () => {
    const path = location.pathname;
    const paths = {
      '/': 'Overview',
      '/properties': 'Properties',
      '/financials': 'Financials',
      '/reservations': 'Reservations',
      '/messages': 'Messages',
      '/settings': 'Settings',
    };
    const currentPage = path.startsWith('/profile/') ? 'User Profile' : (paths[path] || 'Unknown');
    return (
      <div className="flex items-center text-sm">
        <span className="text-slate-400 dark:text-slate-500 hidden sm:inline">Admin</span>
        <span className="text-slate-400 dark:text-slate-500 mx-2 hidden sm:inline">/</span>
        <span className="font-semibold text-slate-800 dark:text-slate-200">{currentPage}</span>
      </div>
    );
  };

  useEffect(() => {
    if (!query || query.trim().length < 2) {
      setResults(null);
      setShowDropdown(false);
      return;
    }
    setLoading(true);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await axios.get(`${API_ROUTES.search}?q=${encodeURIComponent(query.trim())}`);
        if (res.data.success) {
          setResults(res.data.data);
          setShowDropdown(true);
        }
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleUserClick = (userId) => {
    setShowDropdown(false);
    setQuery('');
    navigate(`/profile/${userId}`);
  };

  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'AD';

  return (
    <header
      className={cn(
        "h-16 bg-white dark:bg-[#161927] border-b border-zinc-200/60 dark:border-zinc-700/60 fixed top-0 right-0 z-30 transition-all duration-300 flex items-center justify-between px-4 sm:px-6 shadow-sm dark:shadow-none",
        isSidebarCollapsed ? "md:left-20" : "md:left-64",
        "left-0"
      )}
    >
      <div className="flex items-center gap-4">
        <button
          className="md:hidden p-2 -ml-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-700 rounded-lg"
          onClick={toggleSidebar}
        >
          <Menu className="w-5 h-5" />
        </button>
        {getBreadcrumbs()}
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        {/* Global Search */}
        <div className="relative hidden md:block" ref={dropdownRef}>
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search users, properties..."
            className="pl-9 pr-4 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-rentify-500/40 focus:border-rentify-500 focus:bg-white dark:focus:bg-zinc-700 w-48 lg:w-72 transition-all dark:text-zinc-100 dark:placeholder:text-zinc-500"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => { if (results) setShowDropdown(true); }}
          />

          {/* Search Dropdown */}
          {showDropdown && results && (
            <div className="absolute top-full mt-2 left-0 w-80 lg:w-96 bg-white dark:bg-[#1e2235] rounded-xl shadow-xl border border-slate-200 dark:border-zinc-700 overflow-hidden z-50 max-h-[420px] overflow-y-auto">
              {loading && (
                <div className="p-4 text-center text-sm text-slate-400">Searching...</div>
              )}

              {/* Users Section */}
              {results.users.length > 0 && (
                <div>
                  <div className="px-4 py-2 bg-slate-50 dark:bg-zinc-800 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Users / Admins
                  </div>
                  {results.users.map(u => (
                    <button
                      key={u.id}
                      onClick={() => handleUserClick(u.id)}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-blue-50 dark:hover:bg-zinc-700/50 transition-colors text-left"
                    >
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shadow-sm ${
                        u.role === 'admin'
                          ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-zinc-700 text-slate-600 dark:text-slate-300'
                      }`}>
                        {u.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">{u.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{u.email}</p>
                      </div>
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md ${
                        u.role === 'admin' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {u.role}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Properties Section */}
              {results.properties.length > 0 && (
                <div>
                  <div className="px-4 py-2 bg-slate-50 dark:bg-zinc-800 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider border-t border-slate-100 dark:border-zinc-700">
                    Properties
                  </div>
                  {results.properties.map(p => (
                    <button
                      key={p.id}
                      onClick={() => { setShowDropdown(false); setQuery(''); navigate('/properties'); }}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-blue-50 dark:hover:bg-zinc-700/50 transition-colors text-left"
                    >
                      {p.image_url ? (
                        <img src={p.image_url} alt="" className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-zinc-600" />
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-zinc-700 flex items-center justify-center">
                          <Home className="w-4 h-4 text-slate-400" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">{p.title}</p>
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="w-3 h-3" /> {p.location_city}
                        </div>
                      </div>
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100">${parseFloat(p.price_per_night).toFixed(0)}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* No results */}
              {results.users.length === 0 && results.properties.length === 0 && !loading && (
                <div className="p-6 text-center">
                  <Search className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm text-slate-500">No results for "{query}"</p>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          onClick={toggleLang}
          className="px-2.5 py-1 rounded-full text-xs font-bold border border-slate-200 dark:border-zinc-600 hover:bg-slate-100 dark:hover:bg-zinc-700 transition-colors text-slate-600 dark:text-slate-300"
          title={lang === 'en' ? 'التبديل إلى العربية' : 'Switch to English'}
        >
          {lang === 'en' ? 'AR' : 'EN'}
        </button>

        <button onClick={() => navigate('/messages')} className="relative p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-700 rounded-full transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        <div className="h-8 w-px bg-slate-200 dark:bg-zinc-700 mx-1 hidden sm:block"></div>

        <button
          onClick={() => navigate(`/profile/${user?.id}`)}
          className="flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-zinc-700 p-1 rounded-full transition-colors"
        >
          {user?.avatar_url ? (
            <img src={user.avatar_url.startsWith('http') ? user.avatar_url : `${BASE_URL}${user.avatar_url}`} alt="" className="w-8 h-8 rounded-full object-cover" />
          ) : (
            <div className="w-8 h-8 text-white rounded-full flex items-center justify-center font-bold text-sm" style={{ background: 'linear-gradient(135deg, rgba(0, 105, 186, 0.56), rgb(66, 56, 255))' }}>
              {initials}
            </div>
          )}
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300 hidden sm:block pr-2">
            {user?.name?.split(' ')[0] || 'Admin'}
          </span>
        </button>
      </div>
    </header>
  );
}
