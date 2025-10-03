import { useMemo } from 'react';
import { useMasterVendorData } from './useMasterVendorData';

export const useVendorCompanyOptions = (shouldLoad = true) => {
  const { masterVendorData, loading, error, refetch } = useMasterVendorData(shouldLoad);

  // Create unique vendor company names
  const vendorCompanyOptions = useMemo(() => {
    if (!masterVendorData || masterVendorData.length === 0) {
      return [];
    }

    // Create a Map to store unique company names
    const uniqueCompanies = new Map();

    masterVendorData.forEach((item) => {
      const companyName = item.vendorCompanyName;
      
      if (companyName && !uniqueCompanies.has(companyName)) {
        uniqueCompanies.set(companyName, {
          id: item.id,
          vendorCode: item.vendorCode,
          vendorCompanyName: item.vendorCompanyName,
          vendorType: item.vendorType,
          // Display text for dropdown
          displayText: companyName,
          // Value for form submission
          value: companyName,
        });
      }
    });

    // Convert Map to array and sort by company name
    return Array.from(uniqueCompanies.values()).sort((a, b) => 
      a.vendorCompanyName.localeCompare(b.vendorCompanyName)
    );
  }, [masterVendorData]);

  return {
    vendorCompanyOptions,
    loading,
    error,
    refetch
  };
};
