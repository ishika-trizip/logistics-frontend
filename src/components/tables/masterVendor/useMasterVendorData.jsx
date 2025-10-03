import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { authAPI } from '@/api/auth';
import { convertUTCToLocalWithTime } from '@/utils/helpers';

// Transform API response data to match master vendor data structure
const transformMasterVendorData = (vendorList) => {
  if (!vendorList || !Array.isArray(vendorList)) {
    return [];
  }

  return vendorList.map((item, index) => ({
    id: item.id?.toString() || (index + 1).toString(),
    vendorCode: item.vendor_code || '',
    vendorCompanyName: item.vendor_company_name || '',
    vendorType: item.vendor_type || '',
    panNo: item.pan_no || '',
    email: item.email || '',
    source: item.source || '',
    destination: item.destination || '',
    vehicleType: item.vehicle_type || '',
    startDate: item.start_date ? convertUTCToLocalWithTime(item.start_date) : '',
    endDate: item.end_date ? convertUTCToLocalWithTime(item.end_date) : '',
    createdBy: item.created_by || '',
    createdOn: item.created_on ? convertUTCToLocalWithTime(item.created_on) : '',
    modifiedBy: item.modified_by || '',
    modifiedOn: item.modified_on ? convertUTCToLocalWithTime(item.modified_on) : '',
    // Keep original values for internal use if needed
    _originalStartDate: item.start_date,
    _originalEndDate: item.end_date,
    _originalCreatedOn: item.created_on,
    _originalModifiedOn: item.modified_on
  }));
};

export const useMasterVendorData = (shouldLoad = true) => {
  const [masterVendorData, setMasterVendorData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { getAllowedLocations } = useAuth();

  const fetchMasterVendorData = async () => {
    console.log('fetchMasterVendorData called');
    try {
      setLoading(true);
      setError(null);
      
      const locations = getAllowedLocations();
      
      if (!locations || locations.length === 0) {
        console.warn('No locations available for master vendor data');
        setMasterVendorData([]);
        return;
      }

      // Use the master vendor display API
      const response = await authAPI.getMasterVendorDisplay();
      
      if (response && response.vendor_list) {
        const transformedData = transformMasterVendorData(response.vendor_list);
        console.log('Master vendor data fetched successfully:', transformedData.length, 'records');
        setMasterVendorData(transformedData);
      } else {
        console.log('No master vendor data received');
        setMasterVendorData([]);
      }
    } catch (err) {
      console.error('Error fetching master vendor data:', err);
      setError(err.message || 'Failed to fetch master vendor data');
      setMasterVendorData([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data when shouldLoad is true
  useEffect(() => {
    if (shouldLoad) {
      fetchMasterVendorData();
    }
  }, [shouldLoad]);

  return {
    masterVendorData,
    loading,
    error,
    refetch: fetchMasterVendorData
  };
};
