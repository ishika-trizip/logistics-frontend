import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';

// ==================== LOADING COMPONENT ====================
const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="flex flex-col items-center space-y-4">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      <p className="text-muted-foreground">Loading...</p>
    </div>
  </div>
);

// ==================== ACCESS DENIED COMPONENT ====================
const AccessDenied = ({ onRetry }) => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="text-center space-y-4 p-8">
      <div className="text-6xl">🔒</div>
      <h1 className="text-2xl font-bold text-foreground">Access Denied</h1>
      <p className="text-muted-foreground">
        You need to be logged in to access this page.
      </p>
      <Button onClick={onRetry} variant="outline">
        Try Again
      </Button>
    </div>
  </div>
);

// ==================== PROTECTED ROUTE COMPONENT ====================
export const ProtectedRoute = ({ 
  children, 
  requiredRole = null,
  fallbackPath = '/login',
  showAccessDenied = true 
}) => {
  const { isAuthenticated, isLoading, hasRole, user } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return <LoadingSpinner />;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return (
      <Navigate 
        to={fallbackPath} 
        state={{ from: location.pathname }} 
        replace 
      />
    );
  }

  // Check role-based access if required
  if (requiredRole && !hasRole(requiredRole)) {
    if (showAccessDenied) {
      return (
        <AccessDenied 
          onRetry={() => window.location.reload()} 
        />
      );
    }
    return (
      <Navigate 
        to="/unauthorized" 
        replace 
      />
    );
  }

  // Render protected content
  return children;
};

// ==================== ROLE-BASED PROTECTED ROUTE ====================
export const RoleProtectedRoute = ({ 
  children, 
  roles = [], 
  fallbackPath = '/unauthorized' 
}) => {
  const { isAuthenticated, isLoading, hasRole } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return (
      <Navigate 
        to="/login" 
        state={{ from: location.pathname }} 
        replace 
      />
    );
  }

  // Check if user has any of the required roles
  const hasRequiredRole = roles.some(role => hasRole(role));
  
  if (!hasRequiredRole) {
    return (
      <Navigate 
        to={fallbackPath} 
        replace 
      />
    );
  }

  return children;
};

// ==================== ADMIN ROUTE COMPONENT ====================
export const AdminRoute = ({ children }) => (
  <RoleProtectedRoute 
    roles={['admin']} 
    fallbackPath="/unauthorized"
  >
    {children}
  </RoleProtectedRoute>
);

// ==================== USER ROUTE COMPONENT ====================
export const UserRoute = ({ children }) => (
  <RoleProtectedRoute 
    roles={['user', 'admin']} 
    fallbackPath="/unauthorized"
  >
    {children}
  </RoleProtectedRoute>
);
