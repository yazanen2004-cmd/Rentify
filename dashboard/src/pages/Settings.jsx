import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_ROUTES } from '../config/api';
import { useAuth } from '../context/AuthContext';
import {
  User,
  Settings as SettingsIcon,
  Shield,
  Palette,
  CheckCircle2,
  AlertCircle,
  X,
  Lock,
  Phone,
  Monitor,
  Trash2,
  Save,
  Loader2
} from 'lucide-react';

const ToggleButton = ({ enabled, onChange, disabled }) => (
  <button
    type="button"
    onClick={() => !disabled && onChange(!enabled)}
    disabled={disabled}
    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-rentify-600 focus:ring-offset-2 ${enabled ? 'bg-rentify-600' : 'bg-slate-200'} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
  >
    <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${enabled ? 'translate-x-5' : 'translate-x-0'}`} />
  </button>
);

export default function Settings() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('account');
  const [saving, setSaving] = useState(false);

  // Account state
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');

  // Platform state
  const [commission, setCommission] = useState(12.5);
  const [autoApproval, setAutoApproval] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  // Security state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Appearance state
  const [darkMode, setDarkMode] = useState(false);
  const [primaryColor, setPrimaryColor] = useState('#FF385C');

  // Load settings from backend
  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfileEmail(user.email || '');
    }
    const loadSettings = async () => {
      try {
        const res = await axios.get(API_ROUTES.settings);
        if (res.data.success) {
          const s = res.data.data;
          setCommission(parseFloat(s.platform_commission) || 12.5);
          setAutoApproval(s.auto_approve_bookings ?? true);
          setMaintenanceMode(s.maintenance_mode ?? false);
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
      }
    };
    loadSettings();
  }, [user]);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const res = await axios.patch(`${API_ROUTES.settings}/profile`, {
        name: profileName,
        email: profileEmail
      });
      if (res.data.success) {
        toast.success('Profile updated successfully.');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePlatform = async () => {
    setSaving(true);
    try {
      const res = await axios.patch(API_ROUTES.settings, {
        platform_commission: commission,
        auto_approve_bookings: autoApproval,
        maintenance_mode: maintenanceMode
      });
      if (res.data.success) {
        toast.success('Platform settings saved successfully.');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    setSaving(true);
    try {
      const res = await axios.patch(`${API_ROUTES.settings}/password`, {
        currentPassword,
        newPassword
      });
      if (res.data.success) {
        toast.success('Password changed successfully.');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password.');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (activeTab === 'account') handleSaveProfile();
    else if (activeTab === 'platform') handleSavePlatform();
    else if (activeTab === 'security') handleChangePassword();
    else toast.success('Appearance preferences saved locally.');
  };

  const tabs = [
    { id: 'account', label: 'Account Profile', icon: User, desc: 'Manage your personal identity.' },
    { id: 'platform', label: 'Platform Logic', icon: SettingsIcon, desc: 'Configure Rentify behaviors.' },
    { id: 'security', label: 'Security & Access', icon: Shield, desc: 'Protect your account data.' },
    { id: 'appearance', label: 'Appearance', icon: Palette, desc: 'Customize the aesthetic.' }
  ];

  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'AD';

  const renderTabContent = () => {
    switch (activeTab) {
      case 'account':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-8">
            <div>
              <h3 className="text-xl font-bold text-slate-900 tracking-tight">Account Profile</h3>
              <p className="text-sm text-slate-500 mt-1">Update your personal information.</p>
            </div>
            <div className="flex items-center gap-6 pb-6 border-b border-slate-100">
              <div className="w-20 h-20 rounded-full text-white flex items-center justify-center text-2xl font-bold shadow-lg" style={{ background: 'linear-gradient(135deg, #ba0036, #FF385C)' }}>
                {initials}
              </div>
              <div>
                <p className="text-lg font-bold text-slate-900">{user?.name}</p>
                <p className="text-sm text-slate-500">{user?.role?.toUpperCase()}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-700">Full Name</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rentify-600/20 focus:border-rentify-400 transition-all text-slate-900"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-700">Email Address</label>
                <input
                  type="email"
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rentify-600/20 focus:border-rentify-400 transition-all text-slate-900"
                />
              </div>
            </div>
          </motion.div>
        );

      case 'platform':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-8">
            <div>
              <h3 className="text-xl font-bold text-slate-900 tracking-tight">Platform Logic</h3>
              <p className="text-sm text-slate-500 mt-1">Manage global system behaviors and financial parameters.</p>
            </div>
            <div className="space-y-6">
              <div className="space-y-1.5 max-w-md">
                <label className="block text-sm font-semibold text-slate-700">Global Commission (%)</label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="50"
                    value={commission}
                    onChange={(e) => setCommission(parseFloat(e.target.value) || 0)}
                    className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rentify-600/20 focus:border-rentify-400 transition-all text-slate-900"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">%</span>
                </div>
                <p className="text-xs text-slate-500">Current rate applied to all new bookings.</p>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">Automatic Listing Approval</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Allow properties to go live without admin review.</p>
                  </div>
                  <ToggleButton enabled={autoApproval} onChange={setAutoApproval} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">Maintenance Mode</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Temporarily disable the platform for users.</p>
                  </div>
                  <ToggleButton enabled={maintenanceMode} onChange={setMaintenanceMode} />
                </div>
              </div>
            </div>
          </motion.div>
        );

      case 'security':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-8">
            <div>
              <h3 className="text-xl font-bold text-slate-900 tracking-tight">Security Settings</h3>
              <p className="text-sm text-slate-500 mt-1">Update your password to keep your account secure.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-slate-100">
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-700">Current Password</label>
                <input type="password" placeholder="Enter current password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rentify-600/20 focus:border-rentify-400 transition-all text-slate-900 placeholder:text-slate-400" />
              </div>
              <div className="hidden md:block" />
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-700">New Password</label>
                <input type="password" placeholder="Min 6 characters" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rentify-600/20 focus:border-rentify-400 transition-all text-slate-900 placeholder:text-slate-400" />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-700">Confirm New Password</label>
                <input type="password" placeholder="Re-enter new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rentify-600/20 focus:border-rentify-400 transition-all text-slate-900 placeholder:text-slate-400" />
              </div>
            </div>

            <div className="mt-10 pt-8 border-t border-red-100">
              <div className="bg-red-50/50 border border-red-100 rounded-2xl p-6">
                <h4 className="text-lg font-bold text-rose-700 flex items-center gap-2 mb-2">
                  <AlertCircle className="w-5 h-5" /> Danger Zone
                </h4>
                <p className="text-sm text-rose-600/80 mb-5">Once you delete your account or wipe platform data, there is no going back.</p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button type="button" className="px-5 py-2.5 bg-white border border-rose-200 text-rose-600 shadow-sm rounded-lg text-sm font-semibold hover:bg-rose-50 transition-colors" onClick={() => toast.error('Unauthorized! Cannot wipe database in demo mode.')}>
                    Wipe Platform Data
                  </button>
                  <button type="button" className="px-5 py-2.5 bg-rose-600 text-white rounded-lg shadow-sm text-sm font-semibold hover:bg-rose-700 transition-colors flex items-center justify-center gap-2" onClick={() => toast.error('Feature blocked by Admin policy.')}>
                    <Trash2 className="w-4 h-4" /> Delete Account
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        );

      case 'appearance':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-8">
            <div>
              <h3 className="text-xl font-bold text-slate-900 tracking-tight">Appearance & Theme</h3>
              <p className="text-sm text-slate-500 mt-1">Customize the platform's visual aesthetic.</p>
            </div>
            <div className="flex items-center justify-between pb-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-slate-100 text-slate-600 rounded-xl"><Monitor className="w-5 h-5" /></div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Dark Mode</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Toggle the global dark theme.</p>
                </div>
              </div>
              <ToggleButton enabled={darkMode} onChange={setDarkMode} />
            </div>
            <div className="pt-2">
              <h4 className="text-sm font-semibold text-slate-900 mb-4">Brand Accent Color</h4>
              <div className="flex items-center gap-4">
                {[
                  { hex: '#FF385C', label: 'Rentify Red' },
                  { hex: '#10B981', label: 'Emerald' },
                  { hex: '#8B5CF6', label: 'Violet' },
                  { hex: '#F43F5E', label: 'Rose' },
                  { hex: '#0F172A', label: 'Slate' },
                ].map((color) => (
                  <button key={color.hex} type="button" onClick={() => setPrimaryColor(color.hex)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform hover:scale-110 active:scale-95 ${primaryColor === color.hex ? 'ring-2 ring-offset-2 ring-slate-800' : 'ring-1 ring-slate-200'}`}
                    style={{ backgroundColor: color.hex }} title={color.label}>
                    {primaryColor === color.hex && <CheckCircle2 className="w-5 h-5 text-white drop-shadow-sm" />}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#fcf9f8] font-sans text-slate-800 p-6 md:p-8 relative">

      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">System Settings</h1>
          <p className="text-slate-500 mt-1">Configure your Rentify workspace, security, and preferences.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col md:flex-row min-h-[600px]">
          <div className="w-full md:w-64 lg:w-80 bg-slate-50 border-r border-slate-200 p-6">
            <nav className="space-y-1.5">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                      isActive ? 'bg-rentify-600 text-white shadow-md shadow-rentify-600/20' : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900'
                    }`}>
                    <tab.icon className={`w-5 h-5 ${isActive ? 'text-rentify-100' : 'text-slate-400'}`} />
                    <div className="text-left font-medium">
                      <div className="text-sm font-semibold">{tab.label}</div>
                      <div className={`text-[11px] ${isActive ? 'text-rentify-200' : 'text-slate-400'} md:hidden lg:block`}>{tab.desc}</div>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex-1 bg-white relative pb-24 md:pb-0">
            <form onSubmit={handleSave} className="h-full flex flex-col">
              <div className="p-8 flex-1">
                <AnimatePresence mode="wait">{renderTabContent()}</AnimatePresence>
              </div>
              <div className="p-6 border-t border-slate-100 bg-slate-50/50 mt-auto md:sticky md:bottom-0">
                <div className="flex justify-end gap-3">
                  <button type="button" className="px-6 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition-colors">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving}
                    className="px-6 py-2.5 bg-rentify-600 text-white rounded-xl text-sm font-semibold shadow-sm shadow-rentify-600/20 hover:bg-rentify-700 transition-colors flex items-center gap-2 disabled:opacity-50">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
