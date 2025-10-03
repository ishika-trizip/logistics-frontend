import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { authAPI } from '@/api/auth';
import { convertUTCToLocalWithTime } from '@/utils/helpers';

// Transform API response data to match vehicle type data structure
export const transformVehicleTypeData = (vehicleTypeList) => {
  if (!vehicleTypeList || !Array.isArray(vehicleTypeList)) {
    return [];
  }

  return vehicleTypeList.map((item, index) => ({
    id: item.id?.toString() || (index + 1).toString(),
    vehicleTypeCode: item.vehicle_type_code || '',
    vehicleTypeName: item.vehicle_type_name || '',
    vehicleTonnage: item.vehicle_tonnage ? parseFloat(item.vehicle_tonnage) : null,
    createdBy: item.created_by || '',
    createdOn: item.created_on ? convertUTCToLocalWithTime(item.created_on) : '',
    modifiedBy: item.modified_by || '',
    modifiedOn: item.modified_on ? convertUTCToLocalWithTime(item.modified_on) : '',
    // Keep original values for internal use if needed
    _originalCreatedOn: item.created_on,
    _originalModifiedOn: item.modified_on
  }));
};

export const useVehicleTypeData = (shouldLoad = true) => {
  const [vehicleTypeData, setVehicleTypeData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { getAllowedLocations } = useAuth();

  const fetchVehicleTypeData = async () => {
    console.log('fetchVehicleTypeData called');
    try {
      setLoading(true);
      setError(null);
      
      const locations = getAllowedLocations();
      
      if (!locations || locations.length === 0) {
        console.warn('No locations available for vehicle type data');
        setVehicleTypeData([]);
        return;
      }

      // Use the vehicle type display API
      const response = await authAPI.getVehicleTypeDisplay();
      
      if (response && response.vehicle_type_list) {
        const transformedData = transformVehicleTypeData(response.vehicle_type_list);
        console.log('Vehicle type data fetched successfully:', transformedData.length, 'records');
        setVehicleTypeData(transformedData);
      } else {
        console.log('No vehicle type data received');
        setVehicleTypeData([]);
      }
    } catch (err) {
      console.error('Error fetching vehicle type data:', err);
      setError(err.message || 'Failed to fetch vehicle type data');
      setVehicleTypeData([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data when shouldLoad is true
  useEffect(() => {
    if (shouldLoad) {
      fetchVehicleTypeData();
    }
  }, [shouldLoad]);

  return {
    vehicleTypeData,
    loading,
    error,
    refetch: fetchVehicleTypeData
  };
};
