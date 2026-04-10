import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import BASE_URL, { API_ROUTES } from '../config/api';
import {
  ArrowLeft, MapPin, DollarSign, Users, BedDouble, Home,
  Calendar, Edit2, Trash2, User, Building2
} from 'lucide-react';

export default function PropertyView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(`${API_ROUTES.properties}/${id}`);
        if (res.data.success) setProperty(res.data.data);
      } catch {
        toast.error('Failed to load property');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleDelete = async () => {
    if (!confirm(`Delete "${property.title}"? This cannot be undone.`)) return;
    try {
      await axios.delete(`${API_ROUTES.properties}/${id}`);
      toast.success('Property deleted');
      navigate('/properties');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete');
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-rentify-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!property) return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] p-8 flex items-center justify-center">
      <p className="text-slate-500 dark:text-slate-400">Property not found.</p>
    </div>
  );

  const imgSrc = property.image_url
    ? (property.image_url.startsWith('http') ? property.image_url : `${BASE_URL}${property.image_url}`)
    : 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80';

  const statusStyles = {
    Available: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    Rented: 'bg-blue-100 text-blue-700 border-blue-200',
    Maintenance: 'bg-amber-100 text-amber-700 border-amber-200',
  };

  const created = new Date(property.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] p-6 md:p-8 font-sans text-slate-800 dark:text-zinc-100">
      <div className="max-w-4xl mx-auto space-y-6">

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-between">
          <button onClick={() => navigate('/properties')} className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Properties
          </button>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate(`/properties/${id}/edit`)} className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all shadow-sm hover:shadow-md" style={{ background: 'linear-gradient(135deg, rgba(0,105,186,0.56), rgb(66,56,255))' }}>
              <Edit2 className="w-4 h-4" /> Edit
            </button>
            <button onClick={handleDelete} className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-800 dark:hover:bg-rose-950/50 transition-colors">
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="bg-white dark:bg-[#161927] rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60 overflow-hidden">
          <img src={imgSrc} alt={property.title} className="w-full h-64 object-cover" />

          <div className="p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{property.title}</h1>
                <p className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mt-1">
                  <MapPin className="w-4 h-4" /> {property.location_city}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${statusStyles[property.status] || 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-zinc-800 dark:text-slate-400 dark:border-zinc-600'}`}>
                {property.status}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-50 dark:bg-zinc-800/50 rounded-xl p-4 text-center">
                <DollarSign className="w-5 h-5 text-rentify-600 mx-auto" />
                <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">${parseFloat(property.price_per_night).toFixed(0)}</p>
                <p className="text-xs text-slate-500 dark:text-zinc-500">Per Night</p>
              </div>
              <div className="bg-slate-50 dark:bg-zinc-800/50 rounded-xl p-4 text-center">
                <Building2 className="w-5 h-5 text-rentify-600 mx-auto" />
                <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{property.property_type}</p>
                <p className="text-xs text-slate-500 dark:text-zinc-500">Type</p>
              </div>
              <div className="bg-slate-50 dark:bg-zinc-800/50 rounded-xl p-4 text-center">
                <BedDouble className="w-5 h-5 text-rentify-600 mx-auto" />
                <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{property.bedrooms || '-'}</p>
                <p className="text-xs text-slate-500 dark:text-zinc-500">Bedrooms</p>
              </div>
              <div className="bg-slate-50 dark:bg-zinc-800/50 rounded-xl p-4 text-center">
                <Users className="w-5 h-5 text-rentify-600 mx-auto" />
                <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{property.max_guests || '-'}</p>
                <p className="text-xs text-slate-500 dark:text-zinc-500">Max Guests</p>
              </div>
            </div>

            {property.description && (
              <div>
                <h3 className="text-sm font-bold text-slate-700 dark:text-zinc-300 mb-2">Description</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{property.description}</p>
              </div>
            )}

            <div className="flex items-center gap-4 pt-4 border-t border-slate-100 dark:border-zinc-700">
              <button onClick={() => property.owner_id && navigate(`/profile/${property.owner_id}`)} className="flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-zinc-700/50 rounded-lg px-3 py-2 -mx-3 transition-colors">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold" style={{ background: 'linear-gradient(135deg, rgba(0,105,186,0.56), rgb(66,56,255))' }}>
                  {(property.owner_name || '?').split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{property.owner_name || 'Unknown'}</p>
                  <p className="text-xs text-slate-500 dark:text-zinc-500">Owner</p>
                </div>
              </button>
              <div className="ml-auto flex items-center gap-1.5 text-xs text-slate-400 dark:text-zinc-500">
                <Calendar className="w-3.5 h-3.5" /> Listed {created}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
