import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { authAPI } from '@/api/auth';
import { convertUTCToLocalWithTime, convertUTCToLocalDateOnly, convertUTCToLocalTimeOnly } from '@/utils/helpers';

// Transform API response data to match vehicle sourcing data structure
const transformVehicleSourcingData = (rateSourcingList) => {
  if (!rateSourcingList || !Array.isArray(rateSourcingList)) {
    return [];
  }

  return rateSourcingList.map((item, index) => ({
    id: item.id?.toString() || (index + 1).toString(),
    enquiryNo: item.enquiry_no || '',
    enquiryType: item.enquiry_type || '',
    // Convert UTC to local timezone for display
    createdOn: convertUTCToLocalWithTime(item.created_on) || '',
    customerName: item.customer_name || '',
    industryType: item.industry_type || '',
    fromLocation: item.from_location || '',
    toLocation: item.to_location || '',
    vehicleType: item.vehicle_type || '',
    vehicleWeightCapacity: item.vehicle_weight_capacity ? `${item.vehicle_weight_capacity} TON` : '',
    // Convert UTC to local timezone for display
    requiredOnDate: convertUTCToLocalWithTime(item.required_on_date) || '',
    minWeightGuarantee: item.min_weight_guarantee ? `${item.min_weight_guarantee} TON` : '',
    materialWeight: item.material_weight?.toString() || '',
    weightUnit: item.weight_unit || '',
    materialDimensions: item.material_dimensions ? 
      `${item.material_dimensions.length || 0}x${item.material_dimensions.width || 0}x${item.material_dimensions.height || 0}` : '',
    materialDimensionsUnit: item.material_dimensions_unit || '',
    orderNumber: item.order_number || '',
    // Convert UTC to local timezone for display
    orderDate: convertUTCToLocalWithTime(item.order_date) || '',
    targetRate: item.target_rate ? parseFloat(item.target_rate) : 0,
    rateUomType: item.rate_uom_type || '',
    keyAccountManager: item.key_account_manager || '',
    remarks: item.remarks || '',
    createdBy: item.created_by || '',
    status: item.status || 'pending',
    // Rate sourcing specific fields
    l1Rate: item.l1_rate ? parseFloat(item.l1_rate) : null,
    l1VendorName: item.l1_vendor_name || '',
    l2Rate: item.l2_rate ? parseFloat(item.l2_rate) : null,
    l2VendorName: item.l2_vendor_name || '',
    l3Rate: item.l3_rate ? parseFloat(item.l3_rate) : null,
    l3VendorName: item.l3_vendor_name || '',
    rateSourcingStatus: item.rate_sourcing_status || '',
    distanceInfo: item.distance_info || null,
    // Keep original UTC values for internal use if needed
    _originalCreatedOn: item.created_on,
    _originalRequiredOnDate: item.required_on_date,
    _originalOrderDate: item.order_date
  }));
};

export const useVehicleSourcingData = (statusFilter = "all") => {
  const [vehicleSourcingData, setVehicleSourcingData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { getAllowedLocations } = useAuth();
  const hasFetched = useRef(false);

  const fetchVehicleSourcingData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const locations = getAllowedLocations();
      
      if (!locations || locations.length === 0) {
        console.warn('No locations available for vehicle sourcing data');
        setVehicleSourcingData([]);
        return;
      }

      // Use the new unified rate sourcing display API
      const response = await authAPI.getRateSourcingDisplay(locations, statusFilter);
      
      if (response && response.rate_sourcing_data) {
        const transformedData = transformVehicleSourcingData(response.rate_sourcing_data);
        setVehicleSourcingData(transformedData);
      } else {
        setVehicleSourcingData([]);
      }
    } catch (err) {
      console.error('Error fetching vehicle sourcing data:', err);
      setError(err.message || 'Failed to fetch vehicle sourcing data');
      setVehicleSourcingData([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on mount and when statusFilter changes
  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      fetchVehicleSourcingData();
    }
  }, [statusFilter]);

  return {
    vehicleSourcingData,
    loading,
    error,
    refetch: fetchVehicleSourcingData
  };
};
