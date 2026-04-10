import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ArrowLeft, ShieldAlert, CheckCircle2, XCircle, Clock, Filter, ChevronLeft, ChevronRight, Eye, Ban, MailWarning, MessageSquareWarning, Flag, Trash2, AlertTriangle, UserX } from 'lucide-react';
import { useLang } from '../context/LangContext';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const REASON_CFG = {
  spam:          { label: 'Spam',          color: 'text-orange-600', bg: 'bg-orange-50',  Icon: Ban },
  harassment:    { label: 'Harassment',    color: 'text-red-600',    bg: 'bg-red-50',     Icon: ShieldAlert },
  scam:          { label: 'Scam / Fraud',  color: 'text-purple-600', bg: 'bg-purple-50',  Icon: MailWarning },
  inappropriate: { label: 'Inappropriate', color: 'text-pink-600',   bg: 'bg-pink-50',    Icon: MessageSquareWarning },
  other:         { label: 'Other',         color: 'text-zinc-600',   bg: 'bg-zinc-100',   Icon: Flag },
};

const STATUS_CFG = {
  pending:   { label: 'Pending',   color: 'text-amber-700',  bg: 'bg-amber-50',  border: 'border-amber-200', Icon: Clock },
  reviewed:  { label: 'Reviewed',  color: 'text-green-700',  bg: 'bg-green-50',  border: 'border-green-200', Icon: CheckCircle2 },
  dismissed: { label: 'Dismissed', color: 'text-zinc-500',   bg: 'bg-zinc-50',   border: 'border-zinc-200',  Icon: XCircle },
};

function timeAgo(d) {
  const diff = Date.now() - new Date(d).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return m + 'm ago';
  const h = Math.floor(m / 60);
  if (h < 24) return h + 'h ago';
  return Math.floor(h / 24) + 'd ago';
}

export default function Reports() {
  const navigate = useNavigate();
  const { t } = useLang();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [updating, setUpdating] = useState(null);

  const fetchReports = async () => {
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (statusFilter) params.set('status', statusFilter);
      const res = await axios.get(BASE_URL + '/api/messages/reports?' + params);
      if (res.data.success) {
        setReports(res.data.data);
        setTotal(res.data.total);
        setTotalPages(res.data.totalPages);
      }
    } catch (err) {
      console.error('Failed to fetch reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { setLoading(true); fetchReports(); }, [page, statusFilter]);

  const updateStatus = async (id, status) => {
    setUpdating(id);
    try {
      await axios.patch(BASE_URL + '/api/messages/reports/' + id, { status });
      setReports(prev => prev.map(r => r.id === id ? { ...r, status } : r));
      toast.success('Status updated');
    } catch (err) {
      console.error('Failed to update:', err);
      toast.error('Failed to update status');
    } finally {
      setUpdating(null);
    }
  };

  const deleteMessage = async (reportId) => {
    if (!confirm('Delete this message permanently? This cannot be undone.')) return;
    setUpdating(reportId);
    try {
      await axios.delete(BASE_URL + '/api/messages/reports/' + reportId + '/message');
      setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: 'reviewed', message_content: '[Message deleted by admin]' } : r));
      toast.success('Message deleted');
    } catch (err) {
      console.error('Failed to delete:', err);
      toast.error('Failed to delete message');
    } finally {
      setUpdating(null);
    }
  };

  const warnUser = async (reportId) => {
    setUpdating(reportId);
    try {
      const res = await axios.post(BASE_URL + '/api/messages/reports/' + reportId + '/warn');
      setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: 'reviewed' } : r));
      toast.success('Warning sent to ' + res.data.data.name);
    } catch (err) {
      console.error('Failed to warn:', err);
      toast.error('Failed to send warning');
    } finally {
      setUpdating(null);
    }
  };

  const banUser = async (reportId, senderName) => {
    if (!confirm('Ban ' + senderName + '? They will not be able to log in.')) return;
    setUpdating(reportId);
    try {
      const res = await axios.post(BASE_URL + '/api/messages/reports/' + reportId + '/ban', { reason: 'Violated community guidelines based on report #' + reportId });
      setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: 'reviewed' } : r));
      toast.success(res.data.data.name + ' has been banned');
    } catch (err) {
      console.error('Failed to ban:', err);
      toast.error('Failed to ban user');
    } finally {
      setUpdating(null);
    }
  };

  const counts = useMemo(() => {
    const c = { pending: 0, reviewed: 0, dismissed: 0 };
    reports.forEach(r => { if (c[r.status] !== undefined) c[r.status]++; });
    return c;
  }, [reports]);

  return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] p-6 md:p-8 font-sans text-slate-800 dark:text-zinc-100">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-1">
            <button onClick={() => navigate(-1)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-700/50 text-slate-400 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-200 transition-colors"><ArrowLeft className="w-5 h-5" /></button>
            <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-900/30 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                {t('Message Reports')}
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm">{t('Review flagged messages and take action.')}</p>
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-3 gap-3">
          {Object.entries(STATUS_CFG).map(([key, cfg]) => (
            <div key={key} className={`flex items-center gap-3 p-3.5 rounded-xl border ${cfg.border} dark:border-zinc-700/60 bg-white dark:bg-[#161927]`}>
              <div className={`w-9 h-9 rounded-lg ${cfg.bg} flex items-center justify-center`}>
                <cfg.Icon className={`w-4 h-4 ${cfg.color}`} />
              </div>
              <div>
                <p className="text-xl font-bold text-slate-900 dark:text-white">{counts[key]}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{cfg.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-zinc-400 dark:text-zinc-500" />
          {['', 'pending', 'reviewed', 'dismissed'].map(f => (
            <button
              key={f}
              onClick={() => { setStatusFilter(f); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                statusFilter === f
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-zinc-900 shadow-sm'
                  : 'bg-white dark:bg-[#161927] border border-zinc-200 dark:border-zinc-600 text-zinc-600 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-zinc-500'
              }`}
            >
              {f ? STATUS_CFG[f].label : 'All'}
            </button>
          ))}
          <span className="text-xs text-zinc-400 dark:text-zinc-500 ms-auto">{total} total</span>
        </div>

        {/* List */}
        <div className="space-y-2.5">
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : reports.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-[#161927] rounded-2xl border border-zinc-200 dark:border-zinc-700/60">
              <ShieldAlert className="w-12 h-12 text-zinc-200 dark:text-zinc-600 mx-auto mb-3" />
              <p className="text-zinc-500 dark:text-zinc-400 font-semibold">No reports found</p>
              <p className="text-zinc-400 dark:text-zinc-500 text-sm mt-1">All clear!</p>
            </div>
          ) : (
            reports.map(report => {
              const reason = REASON_CFG[report.reason] || REASON_CFG.other;
              const status = STATUS_CFG[report.status] || STATUS_CFG.pending;
              const isOpen = expandedId === report.id;

              return (
                <div
                  key={report.id}
                  className={`bg-white dark:bg-[#161927] rounded-2xl border transition-all overflow-hidden ${
                    report.status === 'pending' ? 'border-amber-200/80 dark:border-amber-700/40 ring-1 ring-amber-100 dark:ring-amber-900/30' : 'border-zinc-200 dark:border-zinc-700/60'
                  }`}
                >
                  {/* Summary row */}
                  <button
                    onClick={() => setExpandedId(isOpen ? null : report.id)}
                    className="w-full flex items-center gap-3 sm:gap-4 p-4 text-start hover:bg-zinc-50/50 dark:hover:bg-zinc-700/30 transition-colors"
                  >
                    <div className={`w-10 h-10 rounded-xl ${reason.bg} flex items-center justify-center shrink-0`}>
                      <reason.Icon className={`w-5 h-5 ${reason.color}`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-bold dark:text-white">{report.reporter_name}</span>
                        <span className="text-[11px] text-zinc-400 dark:text-zinc-500">reported</span>
                        <span className="text-sm font-bold dark:text-white">{report.sender_name}</span>
                      </div>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5 max-w-md">
                        &ldquo;{report.message_content}&rdquo;
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${status.bg} ${status.color}`}>
                        <status.Icon className="w-3 h-3" />
                        {status.label}
                      </span>
                      <span className="text-[11px] text-zinc-400 dark:text-zinc-500 hidden md:block w-14 text-end">{timeAgo(report.created_at)}</span>
                      <Eye className={`w-4 h-4 text-zinc-400 dark:text-zinc-500 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`} />
                    </div>
                  </button>

                  {/* Expanded panel */}
                  {isOpen && (
                    <div className="px-4 pb-4 pt-0 border-t border-zinc-100 dark:border-zinc-700">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                        {/* Message */}
                        <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-xl p-3.5">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-2">Reported Message</p>
                          <div className="bg-white dark:bg-[#161927] rounded-lg p-3 border border-zinc-100 dark:border-zinc-700">
                            <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">&ldquo;{report.message_content}&rdquo;</p>
                          </div>
                          <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-2">
                            By <b>{report.sender_name}</b> ({report.sender_email}) &middot; {new Date(report.message_date).toLocaleString()}
                          </p>
                        </div>

                        {/* Report info */}
                        <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-xl p-3.5">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-2">Report Info</p>
                          <div className="flex items-center gap-2 mb-2">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold ${reason.bg} ${reason.color}`}>
                              <reason.Icon className="w-3 h-3" />
                              {reason.label}
                            </span>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${status.bg} ${status.color}`}>
                              <status.Icon className="w-3 h-3" />
                              {status.label}
                            </span>
                          </div>
                          {report.details ? (
                            <p className="text-sm text-zinc-700 dark:text-zinc-300">&ldquo;{report.details}&rdquo;</p>
                          ) : (
                            <p className="text-sm text-zinc-400 dark:text-zinc-500 italic">No details provided</p>
                          )}
                          <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-2">
                            Reported by <b>{report.reporter_name}</b> ({report.reporter_email}) &middot; {timeAgo(report.created_at)}
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-3 mt-3">
                        {/* Moderation actions */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 me-1">Actions</span>

                          <button
                            onClick={() => deleteMessage(report.id)}
                            disabled={updating === report.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 border border-red-200 dark:border-red-800/50 transition-colors disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete Message
                          </button>

                          <button
                            onClick={() => warnUser(report.id)}
                            disabled={updating === report.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/50 border border-amber-200 dark:border-amber-800/50 transition-colors disabled:opacity-50"
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Warn User
                          </button>

                          <button
                            onClick={() => banUser(report.id, report.sender_name)}
                            disabled={updating === report.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-zinc-900 dark:bg-zinc-200 text-white dark:text-zinc-900 hover:bg-zinc-700 dark:hover:bg-zinc-300 transition-colors disabled:opacity-50"
                          >
                            <UserX className="w-3.5 h-3.5" />
                            Ban {report.sender_name}
                          </button>
                        </div>

                        {/* Status actions */}
                        <div className="flex items-center gap-2 justify-end border-t border-zinc-100 dark:border-zinc-700 pt-3">
                          {report.status !== 'dismissed' && (
                            <button
                              onClick={() => updateStatus(report.id, 'dismissed')}
                              disabled={updating === report.id}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700/50 transition-colors disabled:opacity-50"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              Dismiss
                            </button>
                          )}
                          {report.status !== 'reviewed' && (
                            <button
                              onClick={() => updateStatus(report.id, 'reviewed')}
                              disabled={updating === report.id}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-green-600 text-white hover:bg-green-500 transition-colors shadow-sm disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Mark Reviewed
                            </button>
                          )}
                          {report.status !== 'pending' && (
                            <button
                              onClick={() => updateStatus(report.id, 'pending')}
                              disabled={updating === report.id}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/30 transition-colors disabled:opacity-50"
                            >
                              <Clock className="w-3.5 h-3.5" />
                              Reopen
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-600 hover:bg-zinc-50 dark:hover:bg-zinc-700/50 disabled:opacity-30">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Page {page} / {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-600 hover:bg-zinc-50 dark:hover:bg-zinc-700/50 disabled:opacity-30">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
