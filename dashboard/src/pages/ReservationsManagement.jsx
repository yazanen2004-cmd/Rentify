import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_ROUTES } from '../config/api';
import { useLang } from '../context/LangContext';
import {
  ArrowLeft,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  Building2,
  Loader2
} from 'lucide-react';

const ITEMS_PER_PAGE = 10;

const getStatusStyles = (status) => {
  switch(status) {
    case 'Confirmed': return 'bg-emerald-100 text-emerald-700';
    case 'Pending': return 'bg-yellow-100 text-yellow-700';
    case 'Cancelled': return 'bg-rose-100 text-rose-700';
    case 'Completed': return 'bg-rentify-100 text-rentify-700';
    default: return 'bg-gray-100 text-gray-700';
  }
};

const formatDate = (dateString) => {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(dateString));
};

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      <td className="px-6 py-4"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-slate-200 dark:bg-zinc-700 rounded-full" /><div><div className="w-24 h-4 bg-slate-200 dark:bg-zinc-700 rounded" /><div className="w-16 h-3 bg-slate-200 dark:bg-zinc-700 rounded mt-1" /></div></div></td>
      <td className="px-6 py-4"><div className="flex items-center gap-3"><div className="w-12 h-10 bg-slate-200 dark:bg-zinc-700 rounded-lg" /><div className="w-32 h-4 bg-slate-200 dark:bg-zinc-700 rounded" /></div></td>
      <td className="px-6 py-4"><div className="w-28 h-4 bg-slate-200 dark:bg-zinc-700 rounded" /></td>
      <td className="px-6 py-4"><div className="w-20 h-4 bg-slate-200 dark:bg-zinc-700 rounded" /></td>
      <td className="px-6 py-4"><div className="w-20 h-6 bg-slate-200 dark:bg-zinc-700 rounded-full mx-auto" /></td>
      <td className="px-6 py-4"><div className="w-32 h-8 bg-slate-200 dark:bg-zinc-700 rounded-lg ml-auto" /></td>
    </tr>
  );
}

export default function ReservationsManagement() {
  const navigate = useNavigate();
  const { t } = useLang();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchReservations = useCallback(async () => {
    try {
      const res = await axios.get(API_ROUTES.reservations);
      if (res.data.success) setReservations(res.data.data);
    } catch (err) {
      console.error('Failed to fetch reservations:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchReservations(); }, [fetchReservations]);

  const updateStatus = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      const res = await axios.patch(`${API_ROUTES.reservations}/${id}`, { status: newStatus });
      if (res.data.success) {
        setReservations(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r));
        const label = newStatus === 'Confirmed' ? 'approved' : newStatus === 'Cancelled' ? 'rejected' : 'marked as ' + newStatus.toLowerCase();
        toast.success(`Reservation RES-${String(id).padStart(4, '0')} ${label}`);
      }
    } catch (err) {
      toast.error('Failed to update reservation status');
      console.error('Failed to update reservation:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return reservations.filter(res => {
      const matchesSearch =
        res.user_name?.toLowerCase().includes(term) ||
        res.property_title?.toLowerCase().includes(term) ||
        String(res.id).includes(searchTerm);
      const matchesStatus = statusFilter === 'all' || res.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [reservations, searchTerm, statusFilter]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedData = useMemo(
    () => filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE),
    [filtered, currentPage]
  );

  // Reset to page 1 when filters change
  useEffect(() => { setCurrentPage(1); }, [searchTerm, statusFilter]);

  const getInitials = (name) => name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '??';

  return (
    <div className="min-h-screen bg-white dark:bg-[#0f1117] font-sans text-slate-800 dark:text-zinc-100 p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">

        <div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate(-1)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-700/50 text-slate-400 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-300 transition-colors"><ArrowLeft className="w-5 h-5" /></button>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{t('Reservations Management')}</h1>
          </div>
          <p className="text-slate-500 dark:text-slate-400 mt-1">{t('Review and manage all property bookings, schedules, and guest requests.')}</p>
        </div>

        {/* Stats Bar */}
        {!loading && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total', count: reservations.length, color: 'bg-slate-100 dark:bg-zinc-800/50 text-slate-700 dark:text-zinc-300' },
              { label: 'Pending', count: reservations.filter(r => r.status === 'Pending').length, color: 'bg-yellow-50 text-yellow-700' },
              { label: 'Confirmed', count: reservations.filter(r => r.status === 'Confirmed').length, color: 'bg-emerald-50 text-emerald-700' },
              { label: 'Completed', count: reservations.filter(r => r.status === 'Completed').length, color: 'bg-rentify-50 text-rentify-700' },
            ].map(s => (
              <div key={s.label} className={`p-4 rounded-xl ${s.color} flex items-center justify-between`}>
                <span className="text-sm font-medium">{s.label}</span>
                <span className="text-2xl font-bold">{s.count}</span>
              </div>
            ))}
          </div>
        )}

        {/* Search & Filter Bar */}
        <div
          className="flex flex-col md:flex-row gap-4 justify-between bg-slate-50 dark:bg-zinc-800/50 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-zinc-700/60"
        >
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by guest, property, or ID..."
              className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-600 rounded-lg text-sm dark:text-zinc-100 dark:placeholder:text-zinc-500 focus:outline-none focus:border-rentify-400 focus:ring-1 focus:ring-rentify-400/30 transition-all shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3">
            <div className="relative w-full md:w-auto">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <select
                className="w-full md:w-48 pl-9 pr-8 py-2.5 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-600 rounded-lg text-sm font-medium text-slate-700 dark:text-zinc-300 cursor-pointer focus:outline-none focus:border-rentify-400 focus:ring-1 focus:ring-rentify-400/30 appearance-none shadow-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Any Status</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Reservations Table */}
        <div
          className="bg-white dark:bg-[#161927] rounded-xl shadow-sm border border-slate-100 dark:border-zinc-700/60 overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 dark:bg-zinc-800/50 border-b border-slate-100 dark:border-zinc-700">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Guest</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Property</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Dates</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-700">
                {loading ? (
                  [1,2,3,4,5,6,7,8].map(i => <SkeletonRow key={i} />)
                ) : paginatedData.length > 0 ? (
                  paginatedData.map((res) => (
                    <tr key={res.id} className="hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors">

                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full text-white flex items-center justify-center font-bold text-xs shadow-sm" style={{ background: 'linear-gradient(135deg, rgba(0, 105, 186, 0.56), rgb(66, 56, 255))' }}>
                            {getInitials(res.user_name)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">{res.user_name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">RES-{String(res.id).padStart(4, '0')}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          {res.property_image ? (
                            <img src={res.property_image} alt="" className="w-12 h-10 rounded-lg object-cover border border-slate-200 dark:border-zinc-600" />
                          ) : (
                            <div className="w-12 h-10 rounded-lg bg-slate-200 dark:bg-zinc-700 flex items-center justify-center">
                              <Building2 className="w-4 h-4 text-slate-400 dark:text-zinc-500" />
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-semibold text-slate-800 dark:text-white max-w-[200px] truncate">{res.property_title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{res.location_city}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-zinc-300">
                          <Calendar className="w-4 h-4 text-slate-400 dark:text-zinc-500" />
                          <div className="flex flex-col">
                            <span className="font-medium text-slate-900 dark:text-white">{formatDate(res.check_in)}</span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">to {formatDate(res.check_out)}</span>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <span className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                            ${parseFloat(res.total_price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </span>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Fee: ${parseFloat(res.commission_fee).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </p>
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex justify-center">
                          <span className={`inline-flex items-center capitalize px-2.5 py-1 rounded-full text-xs font-bold ${getStatusStyles(res.status)}`}>
                            {res.status}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2">
                          {updatingId === res.id ? (
                            <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                          ) : (
                            <>
                              {res.status === 'Pending' && (
                                <>
                                  <button
                                    onClick={() => updateStatus(res.id, 'Confirmed')}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-semibold hover:bg-emerald-100 transition-colors"
                                  >
                                    <CheckCircle className="w-3.5 h-3.5" /> Approve
                                  </button>
                                  <button
                                    onClick={() => updateStatus(res.id, 'Cancelled')}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold hover:bg-rose-100 transition-colors"
                                  >
                                    <XCircle className="w-3.5 h-3.5" /> Reject
                                  </button>
                                </>
                              )}
                              {res.status === 'Confirmed' && (
                                <>
                                  <button
                                    onClick={() => updateStatus(res.id, 'Completed')}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-rentify-50 text-rentify-700 border border-rentify-200 rounded-lg text-xs font-semibold hover:bg-rentify-100 transition-colors"
                                  >
                                    <CheckCircle className="w-3.5 h-3.5" /> Complete
                                  </button>
                                  <button
                                    onClick={() => updateStatus(res.id, 'Cancelled')}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold hover:bg-rose-100 transition-colors"
                                  >
                                    <XCircle className="w-3.5 h-3.5" /> Cancel
                                  </button>
                                </>
                              )}
                              {(res.status === 'Completed' || res.status === 'Cancelled') && (
                                <span className="text-xs text-slate-400 dark:text-zinc-500 font-medium italic">No actions</span>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center justify-center text-slate-400 dark:text-zinc-500">
                        <Search className="w-10 h-10 mb-3 text-slate-300 dark:text-zinc-500" />
                        <p className="text-lg font-medium text-slate-600 dark:text-slate-400">No reservations found</p>
                        <p className="text-sm mt-1">Adjust your filters to see more results.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {!loading && filtered.length > ITEMS_PER_PAGE && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              Showing <span className="text-slate-900 dark:text-white font-bold">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to{' '}
              <span className="text-slate-900 dark:text-white font-bold">{Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)}</span> of{' '}
              <span className="text-slate-900 dark:text-white font-bold">{filtered.length}</span> results
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="flex items-center justify-center p-2 rounded-lg border border-slate-200 dark:border-zinc-600 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-zinc-700/50 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm bg-white dark:bg-[#161927] transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="hidden sm:flex gap-1">
                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 7) {
                    pageNum = i + 1;
                  } else if (currentPage <= 4) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 3) {
                    pageNum = totalPages - 6 + i;
                  } else {
                    pageNum = currentPage - 3 + i;
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-10 h-10 flex items-center justify-center rounded-lg text-sm font-medium shadow-sm transition-colors ${
                        currentPage === pageNum
                          ? 'bg-rentify-600 text-white font-bold'
                          : 'bg-white dark:bg-[#161927] border border-slate-200 dark:border-zinc-600 hover:bg-slate-50 dark:hover:bg-zinc-700/50 text-slate-700 dark:text-slate-400'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="flex items-center justify-center p-2 rounded-lg border border-slate-200 dark:border-zinc-600 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-zinc-700/50 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm bg-white dark:bg-[#161927] transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
