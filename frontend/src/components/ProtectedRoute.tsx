import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

interface ProtectedRouteProps {
  allowedRoles?: ('STUDENT' | 'ADMIN')[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();


  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect to onboarding if not completed and user is STUDENT
  if (user.role === 'STUDENT' && !user.onboardingCompleted) {
    if (location.pathname !== '/onboarding' && location.pathname !== '/welcome') {
      return <Navigate to="/onboarding" replace />;
    }
  }

  // Redirect away from onboarding/welcome if already completed
  if (user.role === 'STUDENT' && user.onboardingCompleted) {
    if (location.pathname === '/onboarding' || location.pathname === '/welcome') {
      return <Navigate to="/dashboard" replace />;
    }
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If user role is not allowed, redirect to correct landing space
    if (user.role === 'ADMIN') {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
