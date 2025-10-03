import { useState, useCallback } from 'react';
import { authAPI } from '../api';
import { useAuth as useAuthContext } from '../contexts/AuthContext';

// Custom hook for authentication operations
export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { login: contextLogin, logout: contextLogout } = useAuthContext();

  // Login function
  const login = useCallback(async (credentials) => {
    setLoading(true);
    setError(null);
    
    try {
      console.log("API login called with:", credentials);
      const response = await authAPI.login(credentials);
      console.log("API login response:", response);
      
      if (response.token) {
        // Use context login to store token and user info
        await contextLogin(response.token);
        return { success: true, data: response };
      } else {
        throw new Error('No token received from server');
      }
    } catch (err) {
      console.log("API login error:", err);
      console.log("Error response:", err.response);
      console.log("Error data:", err.response?.data);
      const errorMessage = err.response?.data?.error || err.response?.data?.message || err.message || 'Login failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [contextLogin]);

  // Logout function - only local logout, no API call
  const logout = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Only perform local logout - clear token and user data
      contextLogout();
    } catch (err) {
      console.error('Logout error:', err);
      // Still logout locally even if there's an error
      contextLogout();
    } finally {
      setLoading(false);
    }
  }, [contextLogout]);

  // Get user profile
  const getProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await authAPI.getProfile();
      return { success: true, data: response };
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to fetch profile';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  // Update profile
  const updateProfile = useCallback(async (profileData) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await authAPI.updateProfile(profileData);
      return { success: true, data: response };
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to update profile';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  // Change password
  const changePassword = useCallback(async (passwordData) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await authAPI.changePassword(passwordData);
      return { success: true, data: response };
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to change password';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    loading,
    error,
    login,
    logout,
    getProfile,
    updateProfile,
    changePassword,
    clearError,
  };
};
