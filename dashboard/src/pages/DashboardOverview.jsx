import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { API_ROUTES } from '../config/api';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import BASE_URL from '../config/api';
import { useLang } from '../context/LangContext';
import {
  ArrowUpRight,
  DollarSign,
  Home,
  CalendarCheck,
  Clock,
  UserPlus,
  Users,
  CheckCircle,
  MapPin,
  TrendingUp,
  Landmark,
  Building2
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const PIE_COLORS = ['rgb(66, 56, 255)', 'rgba(0, 105, 186, 0.7)', '#6366f1'];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4 } })
};

function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-[#161927] p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-slate-200 dark:bg-zinc-700 rounded-xl" />
        <div className="w-16 h-6 bg-slate-200 dark:bg-zinc-700 rounded-full" />
      </div>
      <div className="w-24 h-4 bg-slate-200 dark:bg-zinc-700 rounded mt-2" />
      <div className="w-32 h-8 bg-slate-200 dark:bg-zinc-700 rounded mt-2" />
    </div>
  );
}

function SkeletonChart() {
  return (
    <div className="bg-white dark:bg-[#161927] p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60 animate-pulse">
      <div className="w-40 h-6 bg-slate-200 dark:bg-zinc-700 rounded mb-6" />
      <div className="h-80 bg-slate-100 dark:bg-zinc-800 rounded-xl" />
    </div>
  );
}

function SkeletonActivity() {
  return (
    <div className="bg-white dark:bg-[#161927] p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60 animate-pulse">
      <div className="w-40 h-6 bg-slate-200 dark:bg-zinc-700 rounded mb-8" />
      {[1,2,3,4,5].map(i => (
        <div key={i} className="flex gap-5 mb-6">
          <div className="w-11 h-11 bg-slate-200 dark:bg-zinc-700 rounded-full" />
          <div className="flex-1">
            <div className="w-3/4 h-4 bg-slate-200 dark:bg-zinc-700 rounded" />
            <div className="w-1/3 h-3 bg-slate-200 dark:bg-zinc-700 rounded mt-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DashboardOverview() {
  const navigate = useNavigate();
  const { t } = useLang();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(API_ROUTES.stats.overview);
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch overview:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const fmt = (n) => '$' + n.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 });

  const stats = useMemo(() => {
    if (!data) return [];
    return [
      { id: 1, title: t('Total Properties'), value: String(data.totalProperties), icon: Home, color: 'bg-rentify-50 text-rentify-600' },
      { id: 2, title: t('Total Users'), value: String(data.totalUsers), icon: Users, color: 'bg-purple-50 text-purple-600' },
      { id: 3, title: t('Listing Value'), value: fmt(data.totalRevenue), icon: DollarSign, color: 'bg-green-50 text-green-600' },
      { id: 4, title: t('Avg Price/Night'), value: fmt(data.platformEarnings), icon: TrendingUp, color: 'bg-amber-50 text-amber-600' },
    ];
  }, [data]);

  const pieData = useMemo(() => {
    if (!data) return [];
    return [
      { name: 'Rented', value: data.propertyStatus.Rented },
      { name: 'Available', value: data.propertyStatus.Available },
      { name: 'Maintenance', value: data.propertyStatus.Maintenance },
    ];
  }, [data]);
  const totalUnits = useMemo(() => pieData.reduce((s, e) => s + e.value, 0), [pieData]);

  const activities = useMemo(() => {
    if (!data) return [];
    const items = [];
    if (data.recentReservations) {
      data.recentReservations.forEach(r => {
        const statusIcon = r.status === 'Confirmed' ? CheckCircle : r.status === 'Pending' ? Clock : CalendarCheck;
        const statusBg = r.status === 'Confirmed' ? 'bg-green-100 text-green-600' : r.status === 'Pending' ? 'bg-amber-100 text-amber-600' : 'bg-rentify-100 text-rentify-600';
        items.push({
          id: `res-${r.id}`,
          title: `${r.user_name} booked "${r.property_title}" ($${parseFloat(r.total_price).toLocaleString()})`,
          subtitle: `${r.status} | ${new Date(r.check_in).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${new Date(r.check_out).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
          icon: statusIcon,
          iconClass: statusBg
        });
      });
    }
    if (data.recentProperties) {
      data.recentProperties.forEach(p => {
        items.push({
          id: `prop-${p.id}`,
          title: `New property listed: "${p.title}"`,
          subtitle: `${p.location_city} | $${parseFloat(p.price_per_night).toFixed(0)}/night`,
          icon: MapPin,
          iconClass: 'bg-slate-100 dark:bg-zinc-700 text-slate-600 dark:text-zinc-300'
        });
      });
    }
    return items;
  }, [data]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] p-6 md:p-8 font-sans text-slate-800 dark:text-zinc-100">
        <div className="max-w-7xl mx-auto space-y-8">
          <div>
            <div className="w-64 h-8 bg-slate-200 dark:bg-zinc-700 rounded animate-pulse" />
            <div className="w-96 h-4 bg-slate-200 dark:bg-zinc-700 rounded mt-2 animate-pulse" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1,2,3,4].map(i => <SkeletonCard key={i} />)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2"><SkeletonChart /></div>
            <SkeletonChart />
          </div>
          <SkeletonActivity />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] p-6 md:p-8 font-sans text-slate-800 dark:text-zinc-100">
        <div className="max-w-7xl mx-auto text-center py-20">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Unable to load dashboard data</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Please check your connection and try again.</p>
          <button onClick={() => window.location.reload()} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] p-6 md:p-8 font-sans text-slate-800 dark:text-zinc-100">
      <div className="max-w-7xl mx-auto space-y-8">

        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate(-1)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-700/50 text-slate-400 dark:text-zinc-400 hover:text-slate-700 dark:hover:text-white transition-colors"><ArrowLeft className="w-5 h-5" /></button>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{t('Dashboard Overview')}</h1>
          </div>
          <p className="text-slate-500 dark:text-slate-400 mt-1">{t("Welcome back, here's what's happening with Rentify today.")}</p>
        </motion.div>

        {/* Top Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.id}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="bg-white dark:bg-[#161927] p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-1 text-sm font-semibold rounded-full px-2 py-1 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30">
                  <TrendingUp className="w-4 h-4" />
                  Live
                </div>
              </div>
              <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">{stat.title}</h3>
              <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.4 }}
            className="bg-white dark:bg-[#161927] p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60 lg:col-span-2 flex flex-col"
          >
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">{t('Listing Value by Type')}</h2>
            <div className="h-80 w-full flex-grow">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.monthlyRevenue} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="rgb(66, 56, 255)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="rgb(66, 56, 255)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 14 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 14 }} tickFormatter={(value) => `$${value/1000}k`} />
                  <RechartsTooltip
                    contentStyle={{ borderRadius: '0.75rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value) => [`$${value.toLocaleString()}`, 'Revenue']}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="rgb(66, 56, 255)" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.4 }}
            className="bg-white dark:bg-[#161927] p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60 flex flex-col"
          >
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">{t('Property Status')}</h2>
            <div className="h-56 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={65} outerRadius={85} paddingAngle={4} dataKey="value" stroke="none">
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-bold text-slate-900 dark:text-white">{totalUnits}</span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">Total Units</span>
              </div>
            </div>
            <div className="mt-8 flex flex-col space-y-4">
              {pieData.map((entry, index) => (
                <div key={entry.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3.5 h-3.5 rounded-full shadow-sm" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}></div>
                    <span className="text-sm text-slate-600 dark:text-zinc-400 font-medium">{entry.name}</span>
                  </div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{entry.value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Recent Properties */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.4 }}
          className="bg-white dark:bg-[#161927] p-6 lg:p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t('Recent Properties')}</h2>
            <button onClick={() => navigate('/properties')} className="text-sm font-semibold text-rentify-600 hover:text-rentify-700 transition-colors">
              {t('View All')} &rarr;
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(data.recentProperties || []).slice(0, 8).map(p => {
              const imgSrc = p.image_url ? (p.image_url.startsWith('http') ? p.image_url : `${BASE_URL}${p.image_url}`) : null;
              const statusColor = p.status === 'Available' ? 'bg-emerald-100 text-emerald-700' : p.status === 'Rented' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700';
              return (
                <button key={p.id} onClick={() => navigate(`/properties/${p.id}`)} className="text-left bg-slate-50 dark:bg-zinc-800 rounded-xl border border-slate-100 dark:border-zinc-700/60 overflow-hidden hover:shadow-md hover:border-slate-200 dark:hover:border-zinc-600 transition-all group">
                  {imgSrc ? (
                    <img src={imgSrc} alt="" className="w-full h-32 object-cover" />
                  ) : (
                    <div className="w-full h-32 bg-slate-200 dark:bg-zinc-700 flex items-center justify-center"><Building2 className="w-8 h-8 text-slate-400 dark:text-zinc-500" /></div>
                  )}
                  <div className="p-3">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-rentify-600 transition-colors">{p.title}</p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 flex items-center gap-1 mt-1"><MapPin className="w-3 h-3" /> {p.location_city}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">${parseFloat(p.price_per_night).toFixed(0)}<span className="text-xs font-normal text-slate-400 dark:text-zinc-500">/night</span></span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColor}`}>{p.status}</span>
                    </div>
                    {p.owner_name && (
                      <p className="text-[11px] text-slate-400 dark:text-zinc-500 mt-1.5 truncate">
                        by{' '}
                        <span
                          role="button"
                          onClick={(e) => { e.stopPropagation(); p.owner_id && navigate(`/profile/${p.owner_id}`); }}
                          className="hover:text-rentify-600 hover:underline cursor-pointer transition-colors"
                        >
                          {p.owner_name}
                        </span>
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Top Properties by Price */}
        {data.topProperties && data.topProperties.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.4 }}
            className="bg-white dark:bg-[#161927] p-6 lg:p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60"
          >
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">{t('Top Properties by Price')}</h2>
            <div className="space-y-3">
              {data.topProperties.map((p, i) => (
                <button key={p.id} onClick={() => navigate(`/properties/${p.id}`)} className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-zinc-700/50 transition-colors text-left">
                  <span className="w-8 h-8 rounded-lg bg-rentify-50 text-rentify-600 flex items-center justify-center text-sm font-bold shrink-0">#{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{p.title}</p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      {p.location_city} &middot; {p.property_type} &middot;{' '}
                      <span
                        role="button"
                        onClick={(e) => { e.stopPropagation(); p.owner_id && navigate(`/profile/${p.owner_id}`); }}
                        className="hover:text-rentify-600 hover:underline cursor-pointer transition-colors"
                      >
                        {p.owner_name}
                      </span>
                    </p>
                  </div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white shrink-0">${parseFloat(p.price_per_night).toFixed(0)}<span className="text-xs font-normal text-slate-400 dark:text-zinc-500">/night</span></span>
                </button>
              ))}
            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
}
