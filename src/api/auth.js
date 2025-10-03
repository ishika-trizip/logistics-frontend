import apiClient from './config';

// Auth API endpoints
export const authAPI = {
  // Login user
  login: async (credentials) => {
    const response = await apiClient.post('/login', credentials);
    return response.data;
  },


  // Refresh token
  refreshToken: async () => {
    const response = await apiClient.post('/refresh-token');
    return response.data;
  },

  // Get user profile
  getProfile: async () => {
    const response = await apiClient.get('/profile');
    return response.data;
  },

  // Update user profile
  updateProfile: async (profileData) => {
    const response = await apiClient.put('/profile', profileData);
    return response.data;
  },

  // Change password
  changePassword: async (passwordData) => {
    const response = await apiClient.put('/change-password', passwordData);
    return response.data;
  },

  // Verify token
  verifyToken: async (token) => {
    const response = await apiClient.post('/verify-token', { token });
    return response.data;
  },

  // Get enquiry/indent data
  getDisplayIndent: async (locations) => {
    const response = await apiClient.post('/display_indent', { location: locations });
    return response.data;
  },

  // Create indent
  createIndent: async (indentData) => {
    const response = await apiClient.post('/create_indent', indentData);
    return response.data;
  },

  // Delete indent
  deleteIndent: async (enquiryNo, deletionType = 'single') => {
    const response = await apiClient.delete('/delete_indent', {
      data: {
        enquiry_no: enquiryNo,
        deletion_type: deletionType
      }
    });
    return response.data;
  },

  // Get rate sourcing display data
  getRateSourcingDisplay: async (locations, statusFilter = 'all') => {
    const response = await apiClient.post('/rate_sourcing_display', {
      location: locations,
      status_filter: statusFilter
    });
    return response.data;
  },

  // Vehicle Sourcing APIs
  insertOrUpdateRateSourcing: async (rateSourcingData) => {
    const response = await apiClient.post('/insert_or_update_rate_sourcing', rateSourcingData);
    return response.data;
  },

  // Get display rate sourcing (legacy)
  getDisplayRateSourcing: async (locations) => {
    const response = await apiClient.post('/display_rate_sourcing', { location: locations });
    return response.data;
  },

  // Get rate sourcing completed (legacy)
  getRateSourcingCompleted: async (locations) => {
    const response = await apiClient.post('/rate_sourcing_completed', { location: locations });
    return response.data;
  },

  // Get vehicle type display data
  getVehicleTypeDisplay: async () => {
    const response = await apiClient.get('/display_vehicle_type');
    return response.data;
  },

  // Create vehicle type
  createVehicleType: async (vehicleTypeData) => {
    const response = await apiClient.post('/create_vehicle_type', vehicleTypeData);
    return response.data;
  },

  // Update vehicle type
  updateVehicleType: async (vehicleTypeId, vehicleTypeData) => {
    const response = await apiClient.post('/update_vehicle_type', {
      id: vehicleTypeId,
      ...vehicleTypeData
    });
    return response.data;
  },

  // Delete vehicle type
  deleteVehicleType: async (vehicleTypeId) => {
    const response = await apiClient.delete('/delete_vehicle_type', {
      data: { id: vehicleTypeId }
    });
    return response.data;
  },

  // Master Vendor APIs
  // Get master vendor display
  getMasterVendorDisplay: async () => {
    const response = await apiClient.get('/display_vendor');
    return response.data;
  },

  // Create master vendor
  createMasterVendor: async (masterVendorData) => {
    const response = await apiClient.post('/create_vendor', masterVendorData);
    return response.data;
  },

  // Update master vendor
  updateMasterVendor: async (masterVendorId, masterVendorData) => {
    const response = await apiClient.post('/update_vendor', {
      id: masterVendorId,
      ...masterVendorData
    });
    return response.data;
  },

  // Delete master vendor
  deleteMasterVendor: async (masterVendorId) => {
    const response = await apiClient.delete('/delete_vendor', {
      data: { id: masterVendorId }
    });
    return response.data;
  },


};
