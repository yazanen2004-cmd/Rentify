import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Building2, Loader2, Lock, Mail } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const result = await login(email, password);
      if (result.success) {
        toast.success('Welcome back! Redirecting to dashboard...');
        navigate('/');
      } else {
        toast.error(result.error || 'Invalid credentials');
        setError(result.error || 'Invalid credentials');
      }
    } catch (err) {
      const msg = err?.response?.data?.error || 'System error. Please try again.';
      toast.error(msg);
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] flex flex-col justify-center items-center p-4 relative overflow-hidden">

      {/* Background Decor */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] blur-[120px] rounded-full pointer-events-none" style={{ background: 'rgba(0, 105, 186, 0.08)' }} />

      <div className="w-full max-w-md bg-white dark:bg-[#161927] border border-zinc-200/60 dark:border-zinc-700/60 rounded-3xl p-8 relative z-10 shadow-[0_8px_32px_rgba(0,0,0,0.06)]">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-rentify-50 rounded-2xl mb-4">
            <Building2 className="w-10 h-10 text-rentify-600" />
          </div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            Rentify<span className="text-rentify-400">Admin</span>
          </h1>
          <p className="text-zinc-400 dark:text-zinc-500 mt-2 text-sm">Secure Portal Authentication</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/40 rounded-xl flex items-center justify-center text-rentify-600 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-zinc-600 dark:text-zinc-300">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-11 pr-4 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 rounded-xl text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-rentify-400 focus:ring-2 focus:ring-rentify-400/15 transition-colors"
                placeholder="admin@rentify.com"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-zinc-600 dark:text-zinc-300">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-11 pr-4 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 rounded-xl text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-rentify-400 focus:ring-2 focus:ring-rentify-400/15 transition-colors"
                placeholder="••••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 text-white font-semibold rounded-xl transition-all flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed mt-2"
            style={{
              background: 'linear-gradient(135deg, rgba(0, 105, 186, 0.56), rgb(66, 56, 255))',
              boxShadow: '0 8px 24px rgba(0, 105, 186, 0.25)',
            }}
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In To Dashboard'}
          </button>
        </form>
      </div>

      <p className="mt-8 text-sm text-zinc-400 dark:text-zinc-500 z-10 flex items-center gap-2">
        <Lock className="w-4 h-4" /> Ensured by Enterprise Security
      </p>
    </div>
  );
}
