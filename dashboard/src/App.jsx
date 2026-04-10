import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { LangProvider } from './context/LangContext';
import { DarkModeProvider } from './context/DarkModeContext';
import ProtectedRoute from './components/ProtectedRoute';

import MainLayout from './layout/MainLayout';
import Login from './pages/Login';

// Lazy-load route-level components for code splitting
const DashboardOverview = lazy(() => import('./pages/DashboardOverview'));
const PropertyManagement = lazy(() => import('./pages/PropertyManagement'));
const FinancialManagement = lazy(() => import('./pages/FinancialManagement'));
const ReservationsManagement = lazy(() => import('./pages/ReservationsManagement'));
const Messages = lazy(() => import('./pages/Messages'));
const Reports = lazy(() => import('./pages/Reports'));
const UserManagement = lazy(() => import('./pages/UserManagement'));
const Settings = lazy(() => import('./pages/Settings'));
const UserProfile = lazy(() => import('./pages/UserProfile'));
const PropertyView = lazy(() => import('./pages/PropertyView'));
const PropertyEdit = lazy(() => import('./pages/PropertyEdit'));
const Verifications = lazy(() => import('./pages/Verifications'));

function PageFallback() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: { background: '#fff', color: '#18181b', fontSize: '14px', fontWeight: 500, borderRadius: '14px', padding: '12px 16px', border: '1px solid #f0f0f0', boxShadow: '0 8px 28px rgba(0,0,0,0.08)' },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error: { style: { background: '#fff', color: '#18181b', border: '1px solid #fecaca' }, iconTheme: { primary: 'rgb(66, 56, 255)', secondary: '#fff' } },
        }}
      />
      <DarkModeProvider>
      <LangProvider>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          
          {/* Protected Area */}
          <Route element={<ProtectedRoute />}>
            <Route path="/*" element={
              <MainLayout>
                <Suspense fallback={<PageFallback />}>
                  <Routes>
                    <Route path="/" element={<DashboardOverview />} />
                    <Route path="/properties" element={<PropertyManagement />} />
                    <Route path="/users" element={<UserManagement />} />
                    <Route path="/verifications" element={<Verifications />} />
                    <Route path="/financials" element={<FinancialManagement />} />
                    <Route path="/reservations" element={<ReservationsManagement />} />
                    <Route path="/messages" element={<Messages />} />
                    <Route path="/reports" element={<Reports />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/profile/:id" element={<UserProfile />} />
                    <Route path="/properties/:id" element={<PropertyView />} />
                    <Route path="/properties/:id/edit" element={<PropertyEdit />} />
                  </Routes>
                </Suspense>
              </MainLayout>
            } />
          </Route>
        </Routes>
      </AuthProvider>
      </LangProvider>
      </DarkModeProvider>
    </BrowserRouter>
  );
}
