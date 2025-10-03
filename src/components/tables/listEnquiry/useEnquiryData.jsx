import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { authAPI } from '@/api/auth';
import { convertUTCToLocalWithTime, convertUTCToLocalDateOnly, convertUTCToLocalTimeOnly } from '@/utils/helpers';

// Transform API response data to match current enquiryData structure
const transformIndentData = (indentList) => {
  if (!indentList || !Array.isArray(indentList)) {
    return [];
  }

  return indentList.map((item, index) => ({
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
    // Additional fields from API response
    department: item.department || '',
    pincode: item.pincode || '',
    state: item.state || '',
    city: item.city || '',
    distanceInfo: item.distance_info || null,
    // Keep original UTC values for internal use if needed
    _originalCreatedOn: item.created_on,
    _originalRequiredOnDate: item.required_on_date,
    _originalOrderDate: item.order_date
  }));
};

export const useEnquiryData = () => {
  const [enquiryData, setEnquiryData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { getAllowedLocations } = useAuth();
  const hasFetched = useRef(false);

  const fetchEnquiryData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const locations = getAllowedLocations();
      
      if (!locations || locations.length === 0) {
        console.warn('No locations available for enquiry data');
        setEnquiryData([]);
        return;
      }

      const response = await authAPI.getDisplayIndent(locations);
      
      if (response && response.indent_list) {
        const transformedData = transformIndentData(response.indent_list);
        setEnquiryData(transformedData);
      } else {
        setEnquiryData([]);
      }
    } catch (err) {
      console.error('Error fetching enquiry data:', err);
      setError(err.message || 'Failed to fetch enquiry data');
      setEnquiryData([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on mount (only once, even in StrictMode)
  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      fetchEnquiryData();
    }
  }, []);

  return {
    enquiryData,
    loading,
    error,
    refetch: fetchEnquiryData
  };
};
