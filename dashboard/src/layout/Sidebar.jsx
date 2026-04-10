import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Building2,
  LayoutDashboard,
  Wallet,
  CalendarDays,
  MessageSquare,
  ShieldAlert,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Home,
  Users,
  ShieldCheck
} from 'lucide-react';
import { cn } from '../utils';
import { useLang } from '../context/LangContext';
import { useDarkMode } from '../context/DarkModeContext';

const navItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/' },
  { id: 'properties', label: 'Properties', icon: Home, path: '/properties' },
  { id: 'users', label: 'Users', icon: Users, path: '/users' },
  { id: 'verifications', label: 'Verifications', icon: ShieldCheck, path: '/verifications' },
  { id: 'financials', label: 'Financials', icon: Wallet, path: '/financials' },
  { id: 'reservations', label: 'Reservations', icon: CalendarDays, path: '/reservations' },
  { id: 'messages', label: 'Messages', icon: MessageSquare, path: '/messages' },
  { id: 'reports', label: 'Reports', icon: ShieldAlert, path: '/reports' },
  { id: 'settings', label: 'Settings', icon: Settings, path: '/settings' },
];

export default function Sidebar({ isCollapsed, setIsCollapsed }) {
  const location = useLocation();
  const { logout } = useAuth();
  const { t } = useLang();
  const { darkMode } = useDarkMode();

  return (
    <aside
      className={cn(
        "fixed top-0 left-0 z-40 h-screen transition-all duration-300 ease-in-out bg-white dark:bg-[#161927] border-r border-zinc-200/60 dark:border-zinc-700/60 flex flex-col",
        isCollapsed ? "w-20" : "w-64 max-md:-translate-x-full md:translate-x-0"
      )}
    >
      {/* Logo & Toggle */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-zinc-100 dark:border-zinc-700/60 shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="p-1.5 rounded-lg shrink-0" style={{ background: 'linear-gradient(135deg, rgba(0, 105, 186, 0.56), rgb(66, 56, 255))' }}>
            <Building2 className="w-6 h-6 text-white" />
          </div>
          {!isCollapsed && (
            <span className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight whitespace-nowrap" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Rentify<span style={{ color: 'rgb(66, 56, 255)' }}>Admin</span>
            </span>
          )}
        </div>
        {!isCollapsed && (
          <button
            onClick={() => setIsCollapsed(true)}
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors hidden md:block shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav Links */}
      <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
        {isCollapsed && (
          <div className="mb-4 flex justify-center md:flex">
             <button
                onClick={() => setIsCollapsed(false)}
                className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
                title="Expand Sidebar"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
          </div>
        )}

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <NavLink
              key={item.id}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative",
                isActive
                  ? "font-semibold"
                  : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-700/50 hover:text-zinc-800 dark:hover:text-zinc-200 font-medium"
              )}
              style={isActive ? { background: darkMode ? 'rgba(66, 56, 255, 0.15)' : '#f0f0ff', color: 'rgb(66, 56, 255)' } : undefined}
              title={isCollapsed ? t(item.label) : undefined}
            >
              <Icon className={cn(
                "w-5 h-5 shrink-0 transition-colors",
                isActive ? "" : "text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200"
              )}
              style={isActive ? { color: 'rgb(66, 56, 255)' } : undefined}
              />

              {!isCollapsed && (
                <span className="whitespace-nowrap">{t(item.label)}</span>
              )}

              {/* Active Indicator */}
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-md rounded-l-none" style={{ background: 'rgb(66, 56, 255)' }} />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-zinc-100 dark:border-zinc-700/60 shrink-0">
        <button
          onClick={logout}
          className={cn(
          "flex items-center w-full gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-zinc-500 dark:text-zinc-400 hover:bg-red-50 dark:hover:bg-red-900/20 font-medium group",
          isCollapsed ? "justify-center" : "justify-start"
        )}
        style={{ '--hover-color': 'rgb(66, 56, 255)' }}
        >
          <LogOut className="w-5 h-5 shrink-0 group-hover:text-red-500" />
          {!isCollapsed && <span className="group-hover:text-red-500">Logout</span>}
        </button>
      </div>
    </aside>
  );
}
