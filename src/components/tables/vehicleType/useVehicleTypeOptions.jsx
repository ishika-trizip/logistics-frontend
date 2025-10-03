import { useMemo } from 'react';
import { useVehicleTypeData } from './useVehicleTypeData';

export const useVehicleTypeOptions = (shouldLoad = true) => {
  const { vehicleTypeData, loading, error, refetch } = useVehicleTypeData(shouldLoad);

  // Create unique combinations of vehicle type name and tonnage
  const vehicleTypeOptions = useMemo(() => {
    if (!vehicleTypeData || vehicleTypeData.length === 0) {
      return [];
    }

    // Create a Map to store unique combinations
    const uniqueCombinations = new Map();

    vehicleTypeData.forEach((item) => {
      const key = `${item.vehicleTypeName}_${item.vehicleTonnage}`;
      
      if (!uniqueCombinations.has(key)) {
        uniqueCombinations.set(key, {
          id: item.id,
          vehicleTypeCode: item.vehicleTypeCode,
          vehicleTypeName: item.vehicleTypeName,
          vehicleTonnage: item.vehicleTonnage,
          // Format for display: "VEHICLE NAME (TONNAGE VALUE TON)"
          displayText: `${item.vehicleTypeName} (${item.vehicleTonnage} TON)`,
          // Value for form submission
          value: `${item.vehicleTypeName}|${item.vehicleTonnage}`,
        });
      }
    });

    // Convert Map to array and sort by vehicle type name
    return Array.from(uniqueCombinations.values()).sort((a, b) => 
      a.vehicleTypeName.localeCompare(b.vehicleTypeName)
    );
  }, [vehicleTypeData]);

  return {
    vehicleTypeOptions,
    loading,
    error,
    refetch
  };
};
