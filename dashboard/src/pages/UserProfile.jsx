import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import BASE_URL, { API_ROUTES } from '../config/api';
import {
  ArrowLeft,
  Mail,
  Shield,
  Calendar,
  Home,
  MapPin,
  DollarSign,
  CalendarCheck,
  MessageSquare
} from 'lucide-react';

const getStatusStyles = (status) => {
  switch(status) {
    case 'Available': return 'bg-emerald-100 text-emerald-700';
    case 'Rented': return 'bg-rentify-100 text-rentify-700';
    case 'Maintenance': return 'bg-amber-100 text-amber-700';
    case 'Confirmed': return 'bg-emerald-100 text-emerald-700';
    case 'Pending': return 'bg-yellow-100 text-yellow-700';
    case 'Completed': return 'bg-rentify-100 text-rentify-700';
    case 'Cancelled': return 'bg-rose-100 text-rose-700';
    default: return 'bg-gray-100 text-gray-700';
  }
};

function SkeletonProfile() {
  return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] p-6 md:p-8 font-sans animate-pulse">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="w-20 h-8 bg-slate-200 dark:bg-zinc-700 rounded" />
        <div className="bg-white dark:bg-[#161927] p-8 rounded-2xl flex items-center gap-6">
          <div className="w-20 h-20 bg-slate-200 dark:bg-zinc-700 rounded-full" />
          <div><div className="w-48 h-6 bg-slate-200 dark:bg-zinc-700 rounded" /><div className="w-36 h-4 bg-slate-200 dark:bg-zinc-700 rounded mt-2" /></div>
        </div>
        <div className="bg-white dark:bg-[#161927] p-6 rounded-2xl"><div className="w-40 h-6 bg-slate-200 dark:bg-zinc-700 rounded mb-4" /><div className="space-y-3">{[1,2,3].map(i=><div key={i} className="h-16 bg-slate-100 dark:bg-zinc-800 rounded-xl" />)}</div></div>
      </div>
    </div>
  );
}

export default function UserProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_ROUTES.users}/${id}`);
        if (res.data.success) setData(res.data.data);
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  if (loading) return <SkeletonProfile />;
  if (!data) return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] p-8 flex items-center justify-center">
      <p className="text-slate-500 dark:text-slate-400">User not found.</p>
    </div>
  );

  const { user, properties, reservations } = data;
  const initials = user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const memberSince = new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] p-6 md:p-8 font-sans text-slate-800 dark:text-zinc-100">
      <div className="max-w-5xl mx-auto space-y-8">

        <motion.button
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </motion.button>

        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
          className="bg-white dark:bg-[#161927] rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60 overflow-hidden"
        >
          <div className="h-36" style={{ background: 'linear-gradient(135deg, rgba(0, 105, 186, 0.56), rgb(66, 56, 255))' }} />
          <div className="px-8 pb-8 -mt-16">
            <div className="flex flex-col sm:flex-row items-start sm:items-start gap-5">
              {user.avatar_url ? (
                <img src={user.avatar_url.startsWith('http') ? user.avatar_url : `${BASE_URL}${user.avatar_url}`} alt={user.name} className="w-24 h-24 rounded-2xl object-cover shadow-lg border-4 border-white dark:border-[#161927] shrink-0" />
              ) : (
                <div className="w-24 h-24 rounded-2xl text-white flex items-center justify-center text-2xl font-bold shadow-lg border-4 border-white dark:border-[#161927] shrink-0" style={{ background: 'linear-gradient(135deg, rgba(0, 105, 186, 0.56), rgb(66, 56, 255))' }}>
                  {initials}
                </div>
              )}
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{user.name}</h1>
                <div className="flex flex-wrap items-center gap-3 mt-2 bg-slate-50 dark:bg-zinc-800/50 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5">
                  <span className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                    <Mail className="w-4 h-4" /> {user.email}
                  </span>
                  <span className="w-px h-4 bg-slate-200 dark:bg-zinc-700" />
                  <span className={`flex items-center gap-1.5 text-xs font-bold uppercase px-2.5 py-1 rounded-full ${
                    user.role === 'admin' ? 'bg-rentify-100 text-rentify-700' : user.role === 'owner' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 dark:bg-zinc-700 text-slate-600 dark:text-zinc-300'
                  }`}>
                    <Shield className="w-3.5 h-3.5" /> {user.role}
                  </span>
                  <span className="w-px h-4 bg-slate-200 dark:bg-zinc-700" />
                  <span className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                    <Calendar className="w-4 h-4" /> Member since {memberSince}
                  </span>
                </div>
              </div>
              <button
                onClick={() => navigate('/messages')}
                className="flex items-center gap-2 text-slate-700 dark:text-zinc-300 px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm hover:shadow-md hover:scale-[1.03] active:scale-95 border border-slate-200 dark:border-zinc-600 bg-slate-50 dark:bg-zinc-800"
              >
                <MessageSquare className="w-4 h-4" /> Send Message
              </button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
              <div className="bg-slate-50 dark:bg-zinc-800/50 p-4 rounded-xl text-center">
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{properties.length}</p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">Properties</p>
              </div>
              <div className="bg-slate-50 dark:bg-zinc-800/50 p-4 rounded-xl text-center">
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{reservations.length}</p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">Reservations</p>
              </div>
              <div className="bg-slate-50 dark:bg-zinc-800/50 p-4 rounded-xl text-center">
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  ${reservations.reduce((sum, r) => sum + parseFloat(r.total_price || 0), 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">Total Revenue</p>
              </div>
              <div className="bg-slate-50 dark:bg-zinc-800/50 p-4 rounded-xl text-center">
                <p className="text-2xl font-bold text-slate-900 dark:text-white">User #{user.id}</p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">User ID</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Managed Properties */}
        {properties.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="bg-white dark:bg-[#161927] rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60 p-6"
          >
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <Home className="w-5 h-5 text-rentify-600" /> Managed Properties ({properties.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {properties.map(p => (
                <div key={p.id} className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors">
                  {p.image_url ? (
                    <img src={p.image_url} alt="" className="w-16 h-12 rounded-lg object-cover border border-slate-200 dark:border-zinc-700" />
                  ) : (
                    <div className="w-16 h-12 rounded-lg bg-slate-100 dark:bg-zinc-700 flex items-center justify-center">
                      <Home className="w-5 h-5 text-slate-400 dark:text-zinc-500" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{p.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin className="w-3 h-3" /> {p.location_city}
                      </span>
                      <span className="text-xs font-bold text-slate-700 dark:text-zinc-300">${parseFloat(p.price_per_night).toFixed(0)}/night</span>
                    </div>
                  </div>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${getStatusStyles(p.status)}`}>
                    {p.status}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Reservation History */}
        {reservations.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="bg-white dark:bg-[#161927] rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60 overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 dark:border-zinc-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-rentify-600" /> Reservation History ({reservations.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-zinc-800/50 text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3">Property</th>
                    <th className="px-6 py-3">Check In</th>
                    <th className="px-6 py-3">Check Out</th>
                    <th className="px-6 py-3">Amount</th>
                    <th className="px-6 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-700">
                  {reservations.map(r => (
                    <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors">
                      <td className="px-6 py-3">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate max-w-[200px]">{r.property_title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{r.location_city}</p>
                      </td>
                      <td className="px-6 py-3 text-sm text-slate-700 dark:text-zinc-300">
                        {new Date(r.check_in).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-3 text-sm text-slate-700 dark:text-zinc-300">
                        {new Date(r.check_out).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-3 text-sm font-bold text-slate-900 dark:text-white">
                        ${parseFloat(r.total_price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-3 text-center">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${getStatusStyles(r.status)}`}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
}
