import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/context/authHelpers';

export const SuperAdminProtectedRoute: React.FC = () => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) return null;
  
  if (!isAuthenticated || !user?.is_superadmin) {
    return <Navigate to="/super-admin/login" replace />;
  }
  
  return <Outlet />;
};
