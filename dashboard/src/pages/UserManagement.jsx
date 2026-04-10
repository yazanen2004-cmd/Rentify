import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import Cropper from 'react-easy-crop';
import {
  Users, Search, Filter, ChevronLeft, ChevronRight, Eye, Ban,
  CheckCircle2, Shield, Trash2, UserX, UserCheck, Crown,
  Mail, Phone, Calendar, Home, CalendarDays, ChevronDown, ArrowLeft, Camera, XCircle
} from 'lucide-react';
import { useLang } from '../context/LangContext';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ROLE_CFG = {
  admin: { label: 'Admin', color: 'text-purple-700', bg: 'bg-purple-50', border: 'border-purple-200' },
  owner: { label: 'Owner', color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200' },
  user:  { label: 'User',  color: 'text-zinc-600', bg: 'bg-zinc-50', border: 'border-zinc-200' },
};

function formatDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function UserManagement() {
  const navigate = useNavigate();
  const { t } = useLang();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, banned: 0, verified: 0 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [roleDropdown, setRoleDropdown] = useState(null);
  const [banModal, setBanModal] = useState(null);
  const [banReason, setBanReason] = useState('');
  const avatarInputRef = useRef(null);
  const [avatarUploadId, setAvatarUploadId] = useState(null);
  const [cropImage, setCropImage] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [savingAvatar, setSavingAvatar] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (search) params.set('search', search);
      if (roleFilter) params.set('role', roleFilter);
      if (statusFilter) params.set('status', statusFilter);
      const res = await axios.get(BASE_URL + '/api/users?' + params);
      if (res.data.success) {
        setUsers(res.data.data);
        setStats(res.data.stats);
        setTotal(res.data.total);
        setTotalPages(res.data.totalPages);
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [page, search, roleFilter, statusFilter]);

  useEffect(() => { setLoading(true); fetchUsers(); }, [fetchUsers]);

  // Debounce search
  const [searchInput, setSearchInput] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => { setSearch(searchInput); setPage(1); }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleBan = async (userId) => {
    setUpdating(userId);
    try {
      await axios.patch(BASE_URL + '/api/users/' + userId + '/ban', { reason: banReason || 'Banned by admin' });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_banned: true, ban_reason: banReason || 'Banned by admin', banned_at: new Date().toISOString() } : u));
      setStats(prev => ({ ...prev, active: Number(prev.active) - 1, banned: Number(prev.banned) + 1 }));
      toast.success('User banned');
      setBanModal(null);
      setBanReason('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to ban user');
    } finally {
      setUpdating(null);
    }
  };

  const handleUnban = async (userId) => {
    setUpdating(userId);
    try {
      await axios.patch(BASE_URL + '/api/users/' + userId + '/unban');
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_banned: false, ban_reason: null, banned_at: null } : u));
      setStats(prev => ({ ...prev, active: Number(prev.active) + 1, banned: Number(prev.banned) - 1 }));
      toast.success('User unbanned');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to unban user');
    } finally {
      setUpdating(null);
    }
  };

  const handleVerify = async (userId) => {
    setUpdating(userId);
    try {
      await axios.patch(BASE_URL + '/api/users/' + userId + '/verify');
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_verified: true } : u));
      setStats(prev => ({ ...prev, verified: Number(prev.verified) + 1 }));
      toast.success('User verified');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to verify user');
    } finally {
      setUpdating(null);
    }
  };

  const handleUnverify = async (userId) => {
    setUpdating(userId);
    try {
      await axios.patch(BASE_URL + '/api/users/' + userId + '/unverify');
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_verified: false } : u));
      setStats(prev => ({ ...prev, verified: Math.max(0, Number(prev.verified) - 1) }));
      toast.success('User unverified');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to unverify user');
    } finally {
      setUpdating(null);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    setUpdating(userId);
    setRoleDropdown(null);
    try {
      await axios.patch(BASE_URL + '/api/users/' + userId + '/role', { role: newRole });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
      toast.success('Role updated to ' + newRole);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change role');
    } finally {
      setUpdating(null);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setCropImage(reader.result);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  function getCroppedImg(imageSrc, pixelCrop) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = pixelCrop.width;
        canvas.height = pixelCrop.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(
          img,
          pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height,
          0, 0, pixelCrop.width, pixelCrop.height
        );
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Canvas toBlob failed'));
        }, 'image/jpeg', 0.92);
      };
      img.onerror = reject;
      img.src = imageSrc;
    });
  }

  const handleCropSave = async () => {
    if (!cropImage || !croppedAreaPixels || !avatarUploadId) return;
    const userId = avatarUploadId;
    setSavingAvatar(true);
    try {
      const croppedBlob = await getCroppedImg(cropImage, croppedAreaPixels);
      const formData = new FormData();
      formData.append('image', croppedBlob, 'avatar.jpg');
      const uploadRes = await axios.post(BASE_URL + '/api/upload', formData);
      if (uploadRes.data.success) {
        const avatarUrl = uploadRes.data.data.url;
        await axios.patch(BASE_URL + '/api/users/' + userId + '/avatar', { avatar_url: avatarUrl });
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, avatar_url: avatarUrl } : u));
        toast.success('Avatar updated');
      }
      setCropImage(null);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setAvatarUploadId(null);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to upload avatar');
    } finally {
      setSavingAvatar(false);
    }
  };

  const handleDelete = async (userId, userName) => {
    if (!confirm('Permanently delete ' + userName + '? This cannot be undone.')) return;
    setUpdating(userId);
    try {
      await axios.delete(BASE_URL + '/api/users/' + userId);
      setUsers(prev => prev.filter(u => u.id !== userId));
      setTotal(prev => prev - 1);
      toast.success('User deleted');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete user');
    } finally {
      setUpdating(null);
    }
  };

  const statCards = [
    { key: 'total', label: 'Total Users', value: stats.total, color: 'text-slate-700 dark:text-zinc-300', bg: 'bg-slate-50 dark:bg-zinc-800/50', border: 'border-slate-200 dark:border-zinc-700', Icon: Users },
    { key: 'active', label: 'Active', value: stats.active, color: 'text-green-700', bg: 'bg-green-50', border: 'border-green-200', Icon: UserCheck },
    { key: 'banned', label: 'Banned', value: stats.banned, color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', Icon: UserX },
    { key: 'verified', label: 'Verified', value: stats.verified, color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200', Icon: CheckCircle2 },
  ];

  return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] p-6 md:p-8 font-sans text-slate-800 dark:text-zinc-100">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-1">
            <button onClick={() => navigate(-1)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-700/50 text-slate-400 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-200 transition-colors"><ArrowLeft className="w-5 h-5" /></button>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
              <Users className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                {t('User Management')}
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm">{t('Manage users, roles, and account status.')}</p>
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {statCards.map(card => (
            <div key={card.key} className={`flex items-center gap-3 p-3.5 rounded-xl border ${card.border} bg-white dark:bg-[#161927]`}>
              <div className={`w-9 h-9 rounded-lg ${card.bg} flex items-center justify-center`}>
                <card.Icon className={`w-4 h-4 ${card.color}`} />
              </div>
              <div>
                <p className="text-xl font-bold text-slate-900 dark:text-white">{card.value}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{card.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="relative flex-1 w-full sm:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-sm dark:text-zinc-100 dark:placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400 focus:ring-1 focus:ring-zinc-200 dark:focus:ring-zinc-600 transition-all"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-4 h-4 text-zinc-400" />
            {/* Role filter */}
            {['', 'admin', 'owner', 'user'].map(f => (
              <button
                key={'role-' + f}
                onClick={() => { setRoleFilter(f); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  roleFilter === f
                    ? 'bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm'
                    : 'bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 text-zinc-600 dark:text-zinc-300 hover:border-zinc-400'
                }`}
              >
                {f ? ROLE_CFG[f].label : 'All Roles'}
              </button>
            ))}

            <span className="w-px h-5 bg-zinc-200 dark:bg-zinc-700 mx-1 hidden sm:block" />

            {/* Status filter */}
            {['', 'active', 'banned', 'verified'].map(f => (
              <button
                key={'status-' + f}
                onClick={() => { setStatusFilter(f); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  statusFilter === f
                    ? 'bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm'
                    : 'bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 text-zinc-600 dark:text-zinc-300 hover:border-zinc-400'
                }`}
              >
                {f ? f.charAt(0).toUpperCase() + f.slice(1) : 'All Status'}
              </button>
            ))}
          </div>

          <span className="text-xs text-zinc-400 ms-auto">{total} total</span>
        </div>

        {/* User list */}
        <div className="space-y-2.5">
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-[#161927] rounded-2xl border border-zinc-200 dark:border-zinc-700/60">
              <Users className="w-12 h-12 text-zinc-200 dark:text-zinc-600 mx-auto mb-3" />
              <p className="text-zinc-500 dark:text-zinc-400 font-semibold">No users found</p>
              <p className="text-zinc-400 dark:text-zinc-500 text-sm mt-1">Try adjusting your search or filters.</p>
            </div>
          ) : (
            users.map(user => {
              const roleCfg = ROLE_CFG[user.role] || ROLE_CFG.user;
              const isOpen = expandedId === user.id;
              const avatarUrl = user.avatar_url
                ? (user.avatar_url.startsWith('http') ? user.avatar_url : BASE_URL + user.avatar_url)
                : null;

              return (
                <div
                  key={user.id}
                  className={`bg-white dark:bg-[#161927] rounded-2xl border transition-all overflow-hidden ${
                    user.is_banned ? 'border-red-200/80 ring-1 ring-red-100 dark:border-red-800/60 dark:ring-red-900/30' : 'border-zinc-200 dark:border-zinc-700/60'
                  }`}
                >
                  {/* Summary row */}
                  <button
                    onClick={() => setExpandedId(isOpen ? null : user.id)}
                    className="w-full flex items-center gap-3 sm:gap-4 p-4 text-start hover:bg-zinc-50/50 dark:hover:bg-zinc-800/50 transition-colors"
                  >
                    {/* Avatar */}
                    <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-700 flex items-center justify-center shrink-0 overflow-hidden">
                      {avatarUrl ? (
                        <img src={avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <span className="text-sm font-bold text-zinc-400 dark:text-zinc-300">
                          {(user.name || '?').charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-bold dark:text-white">{user.name}</span>
                        {user.is_verified && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />
                        )}
                        {user.is_banned && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-red-50 text-red-600">
                            <Ban className="w-2.5 h-2.5" />
                            Banned
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">{user.email}</p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${roleCfg.bg} ${roleCfg.color}`}>
                        {user.role === 'admin' ? <Crown className="w-3 h-3" /> : <Shield className="w-3 h-3" />}
                        {roleCfg.label}
                      </span>
                      <span className="text-[11px] text-zinc-400 hidden md:block w-20 text-end">{formatDate(user.created_at)}</span>
                      <Eye className={`w-4 h-4 text-zinc-400 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`} />
                    </div>
                  </button>

                  {/* Expanded panel */}
                  {isOpen && (
                    <div className="px-4 pb-4 pt-0 border-t border-zinc-100 dark:border-zinc-700">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                        {/* User info */}
                        <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-xl p-3.5">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-2">User Details</p>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                              <Mail className="w-3.5 h-3.5 text-zinc-400" />
                              {user.email}
                            </div>
                            {user.phone && (
                              <div className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                                <Phone className="w-3.5 h-3.5 text-zinc-400" />
                                {user.phone}
                              </div>
                            )}
                            <div className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                              <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                              Joined {formatDate(user.created_at)}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                              <Home className="w-3.5 h-3.5 text-zinc-400" />
                              {user.properties_count || 0} properties
                            </div>
                            <div className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                              <CalendarDays className="w-3.5 h-3.5 text-zinc-400" />
                              {user.reservations_count || 0} reservations
                            </div>
                          </div>
                          {user.bio && (
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 italic">&ldquo;{user.bio}&rdquo;</p>
                          )}
                        </div>

                        {/* Status info */}
                        <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-xl p-3.5">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-2">Account Status</p>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold ${roleCfg.bg} ${roleCfg.color}`}>
                                {user.role === 'admin' ? <Crown className="w-3 h-3" /> : <Shield className="w-3 h-3" />}
                                {roleCfg.label}
                              </span>
                              {user.is_host && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold bg-teal-50 text-teal-700">
                                  Host
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <CheckCircle2 className={`w-3.5 h-3.5 ${user.is_verified ? 'text-blue-500' : 'text-zinc-300'}`} />
                              <span className={user.is_verified ? 'text-blue-700 font-medium' : 'text-zinc-400'}>
                                {user.is_verified ? 'Verified' : 'Not verified'}
                              </span>
                            </div>
                            {user.is_banned && (
                              <div className="bg-red-50 rounded-lg p-2.5 border border-red-100">
                                <p className="text-xs font-bold text-red-700 flex items-center gap-1">
                                  <Ban className="w-3 h-3" />
                                  Banned
                                </p>
                                {user.ban_reason && (
                                  <p className="text-xs text-red-600 mt-1">Reason: {user.ban_reason}</p>
                                )}
                                {user.banned_at && (
                                  <p className="text-[10px] text-red-400 mt-0.5">Since {formatDate(user.banned_at)}</p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 flex-wrap mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-700">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 me-1">Actions</span>

                        {/* Change Avatar */}
                        <button
                          onClick={() => { setAvatarUploadId(user.id); avatarInputRef.current?.click(); }}
                          disabled={updating === user.id}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-violet-50 text-violet-600 hover:bg-violet-100 border border-violet-200 transition-colors disabled:opacity-50"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          Change Avatar
                        </button>

                        {/* Verify / Unverify */}
                        {!user.is_verified ? (
                          <button
                            onClick={() => handleVerify(user.id)}
                            disabled={updating === user.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 transition-colors disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Verify
                          </button>
                        ) : (
                          <button
                            onClick={() => handleUnverify(user.id)}
                            disabled={updating === user.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-orange-50 text-orange-600 hover:bg-orange-100 border border-orange-200 transition-colors disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Unverify
                          </button>
                        )}

                        {/* Ban / Unban */}
                        {user.is_banned ? (
                          <button
                            onClick={() => handleUnban(user.id)}
                            disabled={updating === user.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 transition-colors disabled:opacity-50"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            Unban
                          </button>
                        ) : (
                          <button
                            onClick={() => setBanModal(user.id)}
                            disabled={updating === user.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 transition-colors disabled:opacity-50"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            Ban
                          </button>
                        )}

                        {/* Change Role */}
                        <div className="relative">
                          <button
                            onClick={() => setRoleDropdown(roleDropdown === user.id ? null : user.id)}
                            disabled={updating === user.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 transition-colors disabled:opacity-50"
                          >
                            <Crown className="w-3.5 h-3.5" />
                            Change Role
                            <ChevronDown className="w-3 h-3" />
                          </button>
                          {roleDropdown === user.id && (
                            <div className="absolute top-full left-0 mt-1 bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-600 shadow-lg z-10 overflow-hidden min-w-[120px]">
                              {['user', 'owner', 'admin'].map(r => (
                                <button
                                  key={r}
                                  onClick={() => handleRoleChange(user.id, r)}
                                  className={`w-full px-3 py-2 text-xs font-semibold text-start hover:bg-zinc-50 dark:hover:bg-zinc-700/50 transition-colors flex items-center gap-2 ${
                                    user.role === r ? 'bg-zinc-50 dark:bg-zinc-700/50 text-zinc-400 dark:text-zinc-500' : 'text-zinc-700 dark:text-zinc-300'
                                  }`}
                                  disabled={user.role === r}
                                >
                                  {r === 'admin' ? <Crown className="w-3 h-3" /> : <Shield className="w-3 h-3" />}
                                  {r.charAt(0).toUpperCase() + r.slice(1)}
                                  {user.role === r && <span className="text-[10px] text-zinc-400 ms-auto">(current)</span>}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Delete */}
                        <button
                          onClick={() => handleDelete(user.id, user.name)}
                          disabled={updating === user.id}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-zinc-900 text-white hover:bg-zinc-700 transition-colors disabled:opacity-50 ms-auto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>

                      {/* Ban modal inline */}
                      {banModal === user.id && (
                        <div className="mt-3 p-3.5 bg-red-50 rounded-xl border border-red-200">
                          <p className="text-xs font-bold text-red-700 mb-2">Ban {user.name}</p>
                          <input
                            type="text"
                            value={banReason}
                            onChange={e => setBanReason(e.target.value)}
                            placeholder="Reason for ban (optional)..."
                            className="w-full px-3 py-2 rounded-lg border border-red-200 dark:border-red-700 bg-white dark:bg-zinc-800 text-sm dark:text-zinc-100 dark:placeholder:text-zinc-500 focus:outline-none focus:border-red-400 mb-2"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleBan(user.id)}
                              disabled={updating === user.id}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-red-600 text-white hover:bg-red-500 transition-colors disabled:opacity-50"
                            >
                              <Ban className="w-3.5 h-3.5" />
                              Confirm Ban
                            </button>
                            <button
                              onClick={() => { setBanModal(null); setBanReason(''); }}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-500 hover:bg-red-100 transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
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
        {/* Hidden file input for avatar upload */}
        <input
          ref={avatarInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileSelect}
        />

        {/* Crop Avatar Modal */}
        {cropImage && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#161927] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl border border-zinc-200 dark:border-zinc-700">
              <div className="p-5 border-b border-zinc-200 dark:border-zinc-700 flex justify-between items-center">
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Adjust Photo</h3>
                <button
                  onClick={() => { setCropImage(null); setCrop({ x: 0, y: 0 }); setZoom(1); setAvatarUploadId(null); }}
                  className="w-8 h-8 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-700 flex items-center justify-center text-zinc-500"
                >
                  ✕
                </button>
              </div>
              <div className="relative w-full" style={{ height: 350 }}>
                <Cropper
                  image={cropImage}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  cropShape="round"
                  showGrid={false}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={(_, pixels) => setCroppedAreaPixels(pixels)}
                />
              </div>
              <div className="px-6 pt-4 pb-2">
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-indigo-600 h-1"
                />
              </div>
              <div className="p-5 flex gap-3">
                <button
                  onClick={() => { setCropImage(null); setCrop({ x: 0, y: 0 }); setZoom(1); setAvatarUploadId(null); }}
                  className="flex-1 px-6 py-2.5 rounded-xl font-bold border border-zinc-300 dark:border-zinc-600 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCropSave}
                  disabled={savingAvatar}
                  className="flex-1 px-6 py-2.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors disabled:opacity-50 text-sm"
                >
                  {savingAvatar ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
