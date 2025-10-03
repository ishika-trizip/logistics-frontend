import { useState, useCallback } from 'react';
import apiClient from '../api/config';

// Generic API hook for making API calls
export const useAPI = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  // Generic API call function
  const callAPI = useCallback(async (apiCall, ...args) => {
    setLoading(true);
    setError(null);
    setData(null);
    
    try {
      const response = await apiCall(...args);
      setData(response.data);
      return { success: true, data: response.data };
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.message || 'API call failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  // GET request
  const get = useCallback(async (url, config = {}) => {
    return callAPI(apiClient.get, url, config);
  }, [callAPI]);

  // POST request
  const post = useCallback(async (url, data = {}, config = {}) => {
    return callAPI(apiClient.post, url, data, config);
  }, [callAPI]);

  // PUT request
  const put = useCallback(async (url, data = {}, config = {}) => {
    return callAPI(apiClient.put, url, data, config);
  }, [callAPI]);

  // PATCH request
  const patch = useCallback(async (url, data = {}, config = {}) => {
    return callAPI(apiClient.patch, url, data, config);
  }, [callAPI]);

  // DELETE request
  const del = useCallback(async (url, config = {}) => {
    return callAPI(apiClient.delete, url, config);
  }, [callAPI]);

  // Clear error and data
  const clear = useCallback(() => {
    setError(null);
    setData(null);
  }, []);

  return {
    loading,
    error,
    data,
    get,
    post,
    put,
    patch,
    delete: del,
    clear,
  };
};
