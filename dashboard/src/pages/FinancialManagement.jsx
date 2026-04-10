import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import BASE_URL, { API_ROUTES } from '../config/api';
import { useLang } from '../context/LangContext';
import {
  ArrowLeft, Download, Search, Filter, DollarSign, Home, TrendingUp,
  Building2, MapPin, Wallet, Landmark, BarChart3, ChevronLeft, ChevronRight
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, Legend, PieChart, Pie, Cell
} from 'recharts';

const PIE_COLORS = ['rgb(66, 56, 255)', 'rgba(0, 105, 186, 0.7)', '#6366f1', '#a78bfa', '#818cf8'];

const statusColor = (s) =>
  s === 'Available' ? 'bg-emerald-100 text-emerald-700' :
  s === 'Rented' ? 'bg-blue-100 text-blue-700' :
  'bg-amber-100 text-amber-700';

const fmt = (n) => '$' + Number(n).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 });
const fmt2 = (n) => '$' + Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function FinancialManagement() {
  const navigate = useNavigate();
  const { t } = useLang();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(API_ROUTES.financials);
        if (res.data.success) setData(res.data.data);
      } catch (err) {
        console.error('Failed to fetch financials:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filteredProperties = useMemo(() => {
    if (!data) return [];
    const term = searchTerm.toLowerCase();
    return data.propertyList.filter(p => {
      const matchesSearch = p.title.toLowerCase().includes(term) || p.location_city.toLowerCase().includes(term) || (p.owner_name || '').toLowerCase().includes(term);
      const matchesType = typeFilter === 'all' || p.property_type === typeFilter;
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [data, searchTerm, typeFilter, statusFilter]);

  // Reset page when filters change
  useEffect(() => { setPage(1); }, [searchTerm, typeFilter, statusFilter]);

  const totalPages = Math.ceil(filteredProperties.length / PAGE_SIZE);
  const pagedProperties = filteredProperties.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const propertyTypes = useMemo(() => data ? [...new Set(data.propertyList.map(p => p.property_type))] : [], [data]);

  if (loading) return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] p-6 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="w-64 h-8 bg-slate-200 dark:bg-zinc-700 rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">{[1,2,3,4].map(i => <div key={i} className="h-28 bg-white dark:bg-[#161927] rounded-2xl animate-pulse" />)}</div>
        <div className="h-80 bg-white dark:bg-[#161927] rounded-2xl animate-pulse" />
      </div>
    </div>
  );

  if (!data) return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] p-8 flex items-center justify-center">
      <div className="text-center">
        <p className="text-xl font-bold text-slate-900 dark:text-white">Unable to load financial data</p>
        <button onClick={() => window.location.reload()} className="mt-4 px-4 py-2 bg-rentify-600 text-white rounded-lg">Retry</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] p-6 md:p-8 font-sans text-slate-800 dark:text-zinc-100">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <button onClick={() => navigate(-1)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-700/50 text-slate-400 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-300 transition-colors"><ArrowLeft className="w-5 h-5" /></button>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{t('Financial Management')}</h1>
            </div>
            <p className="text-slate-500 dark:text-slate-400 mt-1">{t('Property portfolio value, revenue estimates, and financial breakdown.')}</p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: t('Total Listing Value'), value: fmt(data.totalListingValue), icon: Wallet, color: 'bg-rentify-50 text-rentify-600' },
            { title: t('Est. Monthly Revenue'), value: fmt(data.estimatedRevenue), icon: TrendingUp, color: 'bg-emerald-50 text-emerald-600', sub: `${data.rentedCount} ${t('rented properties')}` },
            { title: `${t('Est. Commission')} (${data.commissionRate}%)`, value: fmt(data.estimatedCommission), icon: Landmark, color: 'bg-purple-50 text-purple-600' },
            { title: t('Avg Price / Night'), value: fmt2(data.avgPrice), icon: DollarSign, color: 'bg-amber-50 text-amber-600', sub: `${fmt(data.minPrice)} – ${fmt(data.maxPrice)}` },
          ].map((card, i) => (
            <div key={i} className="bg-white dark:bg-[#161927] p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60">
              <div className="flex items-center gap-3 mb-3">
                <div className={`p-2.5 rounded-xl ${card.color}`}><card.icon className="w-5 h-5" /></div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{card.title}</p>
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{card.value}</p>
              {card.sub && <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">{card.sub}</p>}
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Value by Property Type */}
          <div className="bg-white dark:bg-[#161927] p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60 lg:col-span-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">{t('Listing Value by Property Type')}</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.byType} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={v => `$${v >= 1000 ? (v/1000).toFixed(0) + 'k' : v}`} />
                  <RechartsTooltip contentStyle={{ borderRadius: '0.75rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(v, n) => [fmt(v), n === 'value' ? 'Total Value' : 'Avg/Night']} />
                  <Legend wrapperStyle={{ paddingTop: '0.5rem' }} />
                  <Bar dataKey="value" name="Total Value" fill="rgb(66, 56, 255)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="avg" name="Avg/Night" fill="#a78bfa" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Status Distribution Pie */}
          <div className="bg-white dark:bg-[#161927] p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60 flex flex-col">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">{t('Status Distribution')}</h2>
            <div className="h-48 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data.byStatus} cx="50%" cy="50%" innerRadius={55} outerRadius={75} paddingAngle={4} dataKey="value" stroke="none">
                    {data.byStatus.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(v) => [fmt(v), 'Value']} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-bold text-slate-900 dark:text-white">{data.totalProperties}</span>
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Properties</span>
              </div>
            </div>
            <div className="mt-4 space-y-2.5">
              {data.byStatus.map((s, i) => (
                <div key={s.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="text-sm text-slate-600 dark:text-slate-400">{s.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{s.count}</span>
                    <span className="text-xs text-slate-400 dark:text-zinc-500 ml-2">{fmt(s.value)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Cities */}
        <div className="bg-white dark:bg-[#161927] p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">{t('Top Locations by Listing Value')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {data.byCity.slice(0, 10).map((c, i) => (
              <div key={c.name} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-100 dark:border-zinc-700/60">
                <span className="w-7 h-7 rounded-lg bg-rentify-50 text-rentify-600 flex items-center justify-center text-xs font-bold shrink-0">#{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{c.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{c.count} properties &middot; {fmt(c.value)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Property Financial Table */}
        <div className="bg-white dark:bg-[#161927] rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-700/60 overflow-hidden">
          <div className="p-5 border-b border-slate-100 dark:border-zinc-700 flex flex-col md:flex-row justify-between items-center gap-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t('Property Portfolio')}</h2>
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
              <div className="relative w-full sm:w-56">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="text" placeholder="Search properties..." className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-600 rounded-lg text-sm dark:text-zinc-100 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-rentify-500/40 focus:border-rentify-500 focus:bg-white dark:focus:bg-zinc-800 transition-all" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              </div>
              <select className="appearance-none bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-600 rounded-lg pl-3 pr-8 py-2 text-sm text-slate-700 dark:text-zinc-300 font-medium focus:outline-none focus:ring-2 focus:ring-rentify-500/40 focus:border-rentify-500 cursor-pointer" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
                <option value="all">All Types</option>
                {propertyTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <select className="appearance-none bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-600 rounded-lg pl-3 pr-8 py-2 text-sm text-slate-700 dark:text-zinc-300 font-medium focus:outline-none focus:ring-2 focus:ring-rentify-500/40 focus:border-rentify-500 cursor-pointer" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="all">All Status</option>
                <option value="Available">Available</option>
                <option value="Rented">Rented</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 dark:bg-zinc-800/50 text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Property</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5">Owner</th>
                  <th className="px-5 py-3.5 text-right">Price/Night</th>
                  <th className="px-5 py-3.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-700">
                {pagedProperties.length > 0 ? pagedProperties.map((p, idx) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer" onClick={() => navigate(`/properties/${p.id}`)}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded bg-slate-100 dark:bg-zinc-800/50 text-slate-500 dark:text-slate-400 flex items-center justify-center text-[10px] font-bold shrink-0">{(page - 1) * PAGE_SIZE + idx + 1}</span>
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate max-w-[200px]">{p.title}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-slate-400 dark:text-zinc-500" />{p.location_city}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-xs font-semibold px-2 py-1 rounded-md bg-slate-100 dark:bg-zinc-800/50 text-slate-600 dark:text-slate-400">{p.property_type}</span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <button
                        onClick={(e) => { e.stopPropagation(); p.owner_id && navigate(`/profile/${p.owner_id}`); }}
                        className="flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-zinc-700/50 rounded-lg px-1.5 py-1 -mx-1.5 -my-1 transition-colors"
                      >
                        <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] font-bold">
                          {(p.owner_name || '?').split(' ').map(n=>n[0]).join('').slice(0, 2)}
                        </div>
                        <span className="text-sm font-medium text-slate-700 dark:text-zinc-300 hover:text-rentify-600 transition-colors">{p.owner_name || 'Unknown'}</span>
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right text-sm font-bold text-slate-900 dark:text-white">{fmt2(p.price_per_night)}</td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColor(p.status)}`}>{p.status}</span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="6" className="px-5 py-12 text-center text-slate-500 dark:text-slate-400">
                      <Search className="w-8 h-8 mx-auto mb-3 text-slate-300 dark:text-zinc-500" />
                      <p className="font-medium">No properties found</p>
                      <p className="text-sm text-slate-400 dark:text-zinc-500 mt-1">Try adjusting your search or filters.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-4 border-t border-slate-100 dark:border-zinc-700">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Showing <span className="font-bold text-slate-700 dark:text-zinc-300">{(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filteredProperties.length)}</span> of <span className="font-bold text-slate-700 dark:text-zinc-300">{filteredProperties.length}</span> properties
              </p>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-600 hover:bg-slate-50 dark:hover:bg-zinc-700/50 disabled:opacity-30 transition-colors">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                  .reduce((acc, p, i, arr) => {
                    if (i > 0 && p - arr[i - 1] > 1) acc.push('...');
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((p, i) =>
                    p === '...' ? (
                      <span key={`dot-${i}`} className="px-1 text-slate-400 dark:text-zinc-500 text-sm">...</span>
                    ) : (
                      <button key={p} onClick={() => setPage(p)}
                        className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${page === p ? 'text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-zinc-700/50 border border-slate-200 dark:border-zinc-600'}`}
                        style={page === p ? { background: 'linear-gradient(135deg, rgba(0,105,186,0.56), rgb(66,56,255))' } : undefined}
                      >
                        {p}
                      </button>
                    )
                  )
                }
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-600 hover:bg-slate-50 dark:hover:bg-zinc-700/50 disabled:opacity-30 transition-colors">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
