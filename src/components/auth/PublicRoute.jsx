import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

// ==================== LOADING COMPONENT ====================
const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="flex flex-col items-center space-y-4">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      <p className="text-muted-foreground">Loading...</p>
    </div>
  </div>
);

// ==================== PUBLIC ROUTE COMPONENT ====================
export const PublicRoute = ({ 
  children, 
  redirectTo = '/dashboard',
  allowAuthenticated = false 
}) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return <LoadingSpinner />;
  }

  // If user is authenticated and we don't allow authenticated users on public routes
  if (isAuthenticated && !allowAuthenticated) {
    // Get the intended destination or default redirect
    const from = location.state?.from || redirectTo;
    return <Navigate to={from} replace />;
  }

  // If user is not authenticated or we allow authenticated users, render the public content
  return children;
};

// ==================== LOGIN ROUTE COMPONENT ====================
export const LoginRoute = ({ children }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  // If user is already authenticated, redirect to intended destination or dashboard
  if (isAuthenticated) {
    const from = location.state?.from || '/dashboard';
    return <Navigate to={from} replace />;
  }

  // Render login form
  return children;
};

// ==================== GUEST ROUTE COMPONENT ====================
export const GuestRoute = ({ children }) => (
  <PublicRoute allowAuthenticated={false}>
    {children}
  </PublicRoute>
);

// ==================== AUTHENTICATED ROUTE COMPONENT ====================
export const AuthenticatedRoute = ({ children }) => (
  <PublicRoute allowAuthenticated={true}>
    {children}
  </PublicRoute>
);
