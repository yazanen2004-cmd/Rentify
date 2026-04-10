import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute() {
  const { token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-rentify-400 animate-spin" />
      </div>
    );
  }

  // If missing token entirely, boot to login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Good to go, render the protected children/layout
  return <Outlet />;
}
