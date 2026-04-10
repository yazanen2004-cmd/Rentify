import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  ShieldCheck, CheckCircle2, XCircle, Clock, Eye, ArrowLeft,
  FileText, User, ChevronDown
} from 'lucide-react';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ID_TYPE_LABELS = {
  national_id: 'National ID',
  passport: 'Passport',
  other: 'Other Document',
};

export default function Verifications() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [previewImage, setPreviewImage] = useState(null);

  const fetchPending = useCallback(async () => {
    try {
      const res = await axios.get(BASE_URL + '/api/verification/pending');
      if (res.data.success) setRequests(res.data.data);
    } catch (err) {
      console.error('Failed to fetch verifications:', err);
      toast.error('Failed to load verification requests');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPending(); }, [fetchPending]);

  const handleApprove = async (id) => {
    setProcessing(id);
    try {
      await axios.patch(BASE_URL + '/api/verification/' + id, { action: 'approve' });
      setRequests(prev => prev.filter(r => r.id !== id));
      toast.success('Verification approved');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to approve');
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (id) => {
    setProcessing(id);
    try {
      await axios.patch(BASE_URL + '/api/verification/' + id, {
        action: 'reject',
        reject_reason: rejectReason || 'Verification rejected by admin',
      });
      setRequests(prev => prev.filter(r => r.id !== id));
      toast.success('Verification rejected');
      setRejectModal(null);
      setRejectReason('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to reject');
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] p-6 md:p-8 font-sans text-slate-800 dark:text-zinc-100">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-700/50 text-slate-400 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-200 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-violet-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Pending Verifications
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Review and approve user identity verification requests.
            </p>
          </div>
          <span className="ms-auto text-sm font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            {requests.length} pending
          </span>
        </div>

        {/* Requests list */}
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : requests.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-[#161927] rounded-2xl border border-zinc-200 dark:border-zinc-700/60">
            <ShieldCheck className="w-12 h-12 text-zinc-200 dark:text-zinc-600 mx-auto mb-3" />
            <p className="text-zinc-500 dark:text-zinc-400 font-semibold">No pending verifications</p>
            <p className="text-zinc-400 dark:text-zinc-500 text-sm mt-1">All caught up!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => {
              const avatarUrl = req.avatar_url
                ? (req.avatar_url.startsWith('http') ? req.avatar_url : BASE_URL + req.avatar_url)
                : null;
              const docUrl = req.document_url
                ? (req.document_url.startsWith('http') ? req.document_url : BASE_URL + req.document_url)
                : null;

              return (
                <div
                  key={req.id}
                  className="bg-white dark:bg-[#161927] rounded-2xl border border-zinc-200 dark:border-zinc-700/60 overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex flex-col md:flex-row gap-6">

                      {/* User info + avatar */}
                      <div className="flex items-start gap-4 flex-1">
                        <div className="shrink-0">
                          {avatarUrl ? (
                            <img src={avatarUrl} alt={req.name} className="w-20 h-20 rounded-2xl object-cover border-2 border-zinc-200 dark:border-zinc-700" />
                          ) : (
                            <div className="w-20 h-20 rounded-2xl bg-zinc-100 dark:bg-zinc-700 flex items-center justify-center text-2xl font-bold text-zinc-400">
                              {(req.name || '?').charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-bold text-slate-900 dark:text-white">{req.name}</h3>
                          <p className="text-sm text-zinc-500 dark:text-zinc-400">{req.email}</p>
                          {req.phone && <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">{req.phone}</p>}
                          <div className="flex items-center gap-3 mt-3">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700">
                              <FileText className="w-3.5 h-3.5" />
                              {ID_TYPE_LABELS[req.id_type] || req.id_type}
                            </span>
                            <span className="text-sm font-mono font-bold text-slate-700 dark:text-zinc-200 tracking-wider">
                              {req.id_number}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400 mt-2">
                            Submitted {new Date(req.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>

                      {/* Document image */}
                      <div className="shrink-0">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-2">Document Photo</p>
                        {docUrl ? (
                          <button
                            onClick={() => setPreviewImage(docUrl)}
                            className="relative group"
                          >
                            <img src={docUrl} alt="Document" className="w-48 h-32 object-cover rounded-xl border border-zinc-200 dark:border-zinc-700" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center">
                              <Eye className="w-6 h-6 text-white" />
                            </div>
                          </button>
                        ) : (
                          <div className="w-48 h-32 bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center justify-center">
                            <FileText className="w-8 h-8 text-zinc-300" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3 mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-700">
                      <button
                        onClick={() => handleApprove(req.id)}
                        disabled={processing === req.id}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors disabled:opacity-50 shadow-sm"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => setRejectModal(req.id)}
                        disabled={processing === req.id}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 transition-colors disabled:opacity-50"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                      <button
                        onClick={() => navigate('/profile/' + req.user_id)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 transition-colors ms-auto"
                      >
                        <User className="w-4 h-4" />
                        View Profile
                      </button>
                    </div>

                    {/* Reject reason input */}
                    {rejectModal === req.id && (
                      <div className="mt-3 p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
                        <p className="text-xs font-bold text-red-700 dark:text-red-400 mb-2">Reason for rejection</p>
                        <input
                          type="text"
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="e.g. Document is blurry, ID number doesn't match..."
                          className="w-full px-3 py-2 rounded-lg border border-red-200 dark:border-red-700 bg-white dark:bg-zinc-800 text-sm dark:text-zinc-100 focus:outline-none focus:border-red-400 mb-2"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleReject(req.id)}
                            disabled={processing === req.id}
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-red-600 text-white hover:bg-red-500 transition-colors disabled:opacity-50"
                          >
                            Confirm Reject
                          </button>
                          <button
                            onClick={() => { setRejectModal(null); setRejectReason(''); }}
                            className="px-4 py-1.5 rounded-lg text-xs font-semibold text-zinc-500 hover:bg-red-100 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Image preview modal */}
      {previewImage && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setPreviewImage(null)}
        >
          <img src={previewImage} alt="Document preview" className="max-w-3xl max-h-[85vh] object-contain rounded-2xl shadow-2xl" />
        </div>
      )}
    </div>
  );
}
