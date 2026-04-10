import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import BASE_URL, { API_ROUTES } from '../config/api';
import { ArrowLeft, Save, Loader2, Trash2, Camera } from 'lucide-react';

export default function PropertyEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [form, setForm] = useState({
    title: '', description: '', property_type: '', price_per_night: '',
    max_guests: '', bedrooms: '', location_city: '', status: '', image_url: ''
  });

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(`${API_ROUTES.properties}/${id}`);
        if (res.data.success) {
          const p = res.data.data;
          setForm({
            title: p.title || '',
            description: p.description || '',
            property_type: p.property_type || '',
            price_per_night: p.price_per_night || '',
            max_guests: p.max_guests || '',
            bedrooms: p.bedrooms || '',
            location_city: p.location_city || '',
            status: p.status || 'Available',
            image_url: p.image_url || ''
          });
        }
      } catch {
        toast.error('Failed to load property');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await axios.post(`${BASE_URL}/api/upload`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (res.data.success) {
        handleChange('image_url', res.data.data.url);
        toast.success('Image uploaded');
      }
    } catch {
      toast.error('Failed to upload image');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await axios.patch(`${API_ROUTES.properties}/${id}`, {
        ...form,
        price_per_night: parseFloat(form.price_per_night) || 0,
        max_guests: parseInt(form.max_guests) || null,
        bedrooms: parseInt(form.bedrooms) || null,
      });
      if (res.data.success) {
        toast.success('Property updated successfully');
        navigate(`/properties/${id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update property');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete "${form.title}"? This cannot be undone.`)) return;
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

  const imgSrc = form.image_url
    ? (form.image_url.startsWith('http') ? form.image_url : `${BASE_URL}${form.image_url}`)
    : null;

  const inputClass = "w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-600 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rentify-600/20 focus:border-rentify-400 transition-all text-slate-900 dark:text-zinc-100";

  return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] p-6 md:p-8 font-sans text-slate-800 dark:text-zinc-100">
      <div className="max-w-3xl mx-auto space-y-6">

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-between">
          <button onClick={() => navigate(`/properties/${id}`)} className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Property
          </button>
          <button onClick={handleDelete} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-800 dark:hover:bg-rose-950/50 transition-colors">
            <Trash2 className="w-3.5 h-3.5" /> Delete Property
          </button>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <form onSubmit={handleSave} className="bg-white dark:bg-[#161927] rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60 overflow-hidden">

            {/* Image */}
            <label className="relative block cursor-pointer group">
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploadingImage} />
              {imgSrc ? (
                <img src={imgSrc} alt="" className="w-full h-56 object-cover" />
              ) : (
                <div className="w-full h-56 bg-slate-100 dark:bg-zinc-800 flex items-center justify-center">
                  <Camera className="w-10 h-10 text-slate-300 dark:text-zinc-600" />
                </div>
              )}
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                {uploadingImage ? <Loader2 className="w-8 h-8 text-white animate-spin" /> : <Camera className="w-8 h-8 text-white" />}
              </div>
            </label>

            <div className="p-8 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Edit Property</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Update the property details below.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2 space-y-1.5">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300">Title</label>
                  <input type="text" value={form.title} onChange={e => handleChange('title', e.target.value)} className={inputClass} required />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300">Location</label>
                  <input type="text" value={form.location_city} onChange={e => handleChange('location_city', e.target.value)} className={inputClass} required />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300">Property Type</label>
                  <select value={form.property_type} onChange={e => handleChange('property_type', e.target.value)} className={inputClass}>
                    {['Apartment', 'Villa', 'Loft', 'Studio', 'Cottage', 'Chalet', 'Penthouse', 'Townhouse'].map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300">Price / Night ($)</label>
                  <input type="number" step="0.01" min="0" value={form.price_per_night} onChange={e => handleChange('price_per_night', e.target.value)} className={inputClass} required />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300">Status</label>
                  <select value={form.status} onChange={e => handleChange('status', e.target.value)} className={inputClass}>
                    <option value="Available">Available</option>
                    <option value="Rented">Rented</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300">Bedrooms</label>
                  <input type="number" min="0" value={form.bedrooms} onChange={e => handleChange('bedrooms', e.target.value)} className={inputClass} />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300">Max Guests</label>
                  <input type="number" min="1" value={form.max_guests} onChange={e => handleChange('max_guests', e.target.value)} className={inputClass} />
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300">Description</label>
                  <textarea rows={4} value={form.description} onChange={e => handleChange('description', e.target.value)} className={`${inputClass} resize-none`} />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-zinc-700">
                <button type="button" onClick={() => navigate(`/properties/${id}`)} className="px-5 py-2.5 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-600 rounded-xl text-sm font-semibold text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-700/50 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 text-white rounded-xl text-sm font-semibold shadow-sm flex items-center gap-2 disabled:opacity-50 transition-all hover:shadow-md" style={{ background: 'linear-gradient(135deg, rgba(0,105,186,0.56), rgb(66,56,255))' }}>
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
