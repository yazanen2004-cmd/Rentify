import React, { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Plus, Building, Key, Wrench, ArrowLeft } from 'lucide-react';
import { useLang } from '../context/LangContext';
import { API_ROUTES } from '../config/api';
import PropertyTable from '../components/PropertyTable';
import AddPropertyModal from '../components/AddPropertyModal';

export default function PropertyManagement() {
  const navigate = useNavigate();
  const { t } = useLang();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Real Data State
  const [properties, setProperties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProperties = async () => {
    try {
      setIsLoading(true);
      // Connects to our new Express API
      const response = await axios.get(API_ROUTES.properties);
      if(response.data.success) {
         const mappedProps = response.data.data.map(p => ({
             id: p.id,
             title: p.title,
             type: p.property_type || 'Unknown',
             location: p.location_city || 'Unknown Location',
             owner: p.owner_name || 'Unknown',
             ownerId: p.owner_id,
             price: p.price_per_night,
             status: p.status,
             image: p.image_url || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=150&q=80'
         }));
         setProperties(mappedProps);
      }
    } catch (err) {
      console.error("Error fetching properties:", err);
      setError("Could not load properties from server. Please ensure the backend (Port 5000) is running.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleDelete = useCallback(async (propertyId) => {
    try {
      const res = await axios.delete(`${API_ROUTES.properties}/${propertyId}`);
      if (res.data.success) {
        setProperties(prev => prev.filter(p => p.id !== propertyId));
        toast.success('Property deleted successfully');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete property');
    }
  }, []);

  const stats = useMemo(() => [
    { title: 'Total Properties', value: properties.length, icon: Building, color: 'text-rentify-600', bg: 'bg-rentify-100' },
    { title: 'Available', value: properties.filter(p => p.status === 'Available').length, icon: Key, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { title: 'In Maintenance', value: properties.filter(p => p.status === 'Maintenance').length, icon: Wrench, color: 'text-amber-600', bg: 'bg-amber-100' },
  ], [properties]);

  return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] p-6 md:p-8 font-sans text-slate-800 dark:text-zinc-100">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <button onClick={() => navigate(-1)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-700/50 text-slate-400 dark:text-slate-400 hover:text-slate-700 dark:hover:text-zinc-100 transition-colors"><ArrowLeft className="w-5 h-5" /></button>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{t('Property Management')}</h1>
            </div>
            <p className="text-slate-500 dark:text-slate-400 mt-1">{t('Manage your centralized listing inventory, owners, and visibility.')}</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all shadow-sm hover:shadow-md whitespace-nowrap"
            style={{ background: 'linear-gradient(135deg, rgba(0, 105, 186, 0.56), rgb(66, 56, 255))' }}
          >
            <Plus className="w-5 h-5" />
            {t('Add Property')}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-xl text-sm border border-red-100 dark:border-red-800/50 font-medium">
            {error}
          </div>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {stats.map((stat, idx) => (
            <div key={idx} className="bg-white dark:bg-[#161927] p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60 flex items-center gap-4">
              <div className={`p-4 rounded-xl ${stat.bg} ${stat.color} flex-shrink-0`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{stat.title}</p>
                <p className="text-3xl font-black text-slate-900 dark:text-white mt-1 tracking-tight">
                  {isLoading ? '...' : stat.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Toolbar (Search & Filter) */}
        <div className="flex flex-col md:flex-row gap-4 justify-between bg-white dark:bg-[#161927] p-4 rounded-xl shadow-sm border border-slate-100 dark:border-zinc-700/60">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by title or location..."
              className="w-full pl-9 pr-4 py-2.5 bg-[#f4f6fb] dark:bg-zinc-800 border border-slate-200 dark:border-zinc-600 rounded-lg text-sm dark:text-zinc-100 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-rentify-400/30 focus:border-rentify-400 transition-all shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="relative w-full md:w-auto">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <select
              className="w-full md:w-48 pl-9 pr-8 py-2.5 bg-[#f4f6fb] dark:bg-zinc-800 border border-slate-200 dark:border-zinc-600 rounded-lg text-sm font-medium text-slate-700 dark:text-zinc-100 cursor-pointer focus:outline-none focus:ring-2 focus:ring-rentify-400/30 focus:border-rentify-400 appearance-none shadow-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Available">Available</option>
              <option value="Rented">Rented</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>
        </div>

        {/* Data Table */}
        {!isLoading && !error && (
          <PropertyTable
            properties={properties}
            searchTerm={searchTerm}
            statusFilter={statusFilter}
            onDelete={handleDelete}
          />
        )}
        
      </div>

      <AddPropertyModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onPropertyAdded={fetchProperties}
      />
    </div>
  );
}
