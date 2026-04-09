import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { API_ROUTES } from '../config/api';
import {
  ArrowUpRight,
  DollarSign,
  Home,
  CalendarCheck,
  Clock,
  UserPlus,
  CheckCircle,
  MapPin,
  TrendingUp,
  Landmark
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

const PIE_COLORS = ['#ba0036', '#FF385C', '#ef4444'];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4 } })
};

function SkeletonCard() {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-slate-200 rounded-xl" />
        <div className="w-16 h-6 bg-slate-200 rounded-full" />
      </div>
      <div className="w-24 h-4 bg-slate-200 rounded mt-2" />
      <div className="w-32 h-8 bg-slate-200 rounded mt-2" />
    </div>
  );
}

function SkeletonChart() {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 animate-pulse">
      <div className="w-40 h-6 bg-slate-200 rounded mb-6" />
      <div className="h-80 bg-slate-100 rounded-xl" />
    </div>
  );
}

function SkeletonActivity() {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 animate-pulse">
      <div className="w-40 h-6 bg-slate-200 rounded mb-8" />
      {[1,2,3,4,5].map(i => (
        <div key={i} className="flex gap-5 mb-6">
          <div className="w-11 h-11 bg-slate-200 rounded-full" />
          <div className="flex-1">
            <div className="w-3/4 h-4 bg-slate-200 rounded" />
            <div className="w-1/3 h-3 bg-slate-200 rounded mt-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DashboardOverview() {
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
      { id: 1, title: 'Total Revenue', value: fmt(data.totalRevenue), icon: DollarSign, color: 'bg-rentify-50 text-rentify-600' },
      { id: 2, title: 'Platform Earnings', value: fmt(data.platformEarnings), icon: Landmark, color: 'bg-purple-50 text-purple-600' },
      { id: 3, title: 'Active Bookings', value: String(data.activeBookings), icon: CalendarCheck, color: 'bg-green-50 text-green-600' },
      { id: 4, title: 'Pending Approvals', value: String(data.pendingApprovals), icon: Clock, color: 'bg-amber-50 text-amber-600' },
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
          iconClass: 'bg-slate-100 text-slate-600'
        });
      });
    }
    return items;
  }, [data]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fcf9f8] p-6 md:p-8 font-sans text-slate-800">
        <div className="max-w-7xl mx-auto space-y-8">
          <div>
            <div className="w-64 h-8 bg-slate-200 rounded animate-pulse" />
            <div className="w-96 h-4 bg-slate-200 rounded mt-2 animate-pulse" />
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
      <div className="min-h-screen bg-[#fcf9f8] p-6 md:p-8 font-sans text-slate-800">
        <div className="max-w-7xl mx-auto text-center py-20">
          <h1 className="text-2xl font-bold text-slate-900">Unable to load dashboard data</h1>
          <p className="text-slate-500 mt-2">Please check your connection and try again.</p>
          <button onClick={() => window.location.reload()} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcf9f8] p-6 md:p-8 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto space-y-8">

        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard Overview</h1>
          <p className="text-slate-500 mt-1">Welcome back, here's what's happening with Rentify today.</p>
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
              className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-1 text-sm font-semibold rounded-full px-2 py-1 text-green-600 bg-green-50">
                  <TrendingUp className="w-4 h-4" />
                  Live
                </div>
              </div>
              <h3 className="text-slate-500 text-sm font-medium">{stat.title}</h3>
              <p className="text-3xl font-bold text-slate-900 mt-1">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.4 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 lg:col-span-2 flex flex-col"
          >
            <h2 className="text-xl font-bold text-slate-900 mb-6">Monthly Revenue</h2>
            <div className="h-80 w-full flex-grow">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.monthlyRevenue} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF385C" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#FF385C" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 14 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 14 }} tickFormatter={(value) => `$${value/1000}k`} />
                  <RechartsTooltip
                    contentStyle={{ borderRadius: '0.75rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value) => [`$${value.toLocaleString()}`, 'Revenue']}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#ba0036" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.4 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col"
          >
            <h2 className="text-xl font-bold text-slate-900 mb-6">Property Status</h2>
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
                <span className="text-2xl font-bold text-slate-900">{totalUnits}</span>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest mt-1">Total Units</span>
              </div>
            </div>
            <div className="mt-8 flex flex-col space-y-4">
              {pieData.map((entry, index) => (
                <div key={entry.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3.5 h-3.5 rounded-full shadow-sm" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}></div>
                    <span className="text-sm text-slate-600 font-medium">{entry.name}</span>
                  </div>
                  <span className="text-sm font-bold text-slate-900">{entry.value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* System Activity Feed */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.4 }}
          className="bg-white p-6 lg:p-8 rounded-2xl shadow-sm border border-slate-100"
        >
          <h2 className="text-xl font-bold text-slate-900 mb-8">System Activity Feed</h2>
          <div className="space-y-8">
            {activities.slice(0, 10).map((activity, index) => (
              <div key={activity.id} className="flex gap-5 relative">
                {index !== Math.min(activities.length, 10) - 1 && (
                  <div className="absolute left-[1.375rem] top-12 bottom-[-32px] w-[2px] bg-slate-100"></div>
                )}
                <div className={`w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 z-10 ${activity.iconClass}`}>
                  <activity.icon className="w-5 h-5" />
                </div>
                <div className="flex-1 pb-1 pt-2">
                  <p className="text-sm md:text-base font-semibold text-slate-800">{activity.title}</p>
                  <p className="text-xs md:text-sm text-slate-500 mt-1.5">{activity.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

      </div>
    </div>
  );
}
