import * as yup from 'yup'
import { parseDateString } from '@/utils/helpers'

// Vehicle validation schema
const vehicleSchema = yup.object().shape({
  vehicleType: yup.string().required('Vehicle type is required'),
  vehicleCapacity: yup.number()
    .transform((value, originalValue) => {
      // Handle empty strings, null, undefined, or NaN
      if (originalValue === '' || originalValue === null || originalValue === undefined || isNaN(originalValue)) {
        return undefined; // This will trigger the required validation
      }
      return value;
    })
    .required('Vehicle capacity is required')
    .positive('Vehicle capacity must be a positive number'),
  vehicleQuantity: yup.number()
    .transform((value, originalValue) => {
      // Handle empty strings, null, undefined, or NaN
      if (originalValue === '' || originalValue === null || originalValue === undefined || isNaN(originalValue)) {
        return undefined; // This will trigger the required validation
      }
      return value;
    })
    .required('Vehicle quantity is required')
    .positive('Vehicle quantity must be a positive number'),
  requiredOn: yup.date().nullable().required('Required date is required').transform((value, originalValue) => {
    // Handle empty strings by returning null for required field validation
    if (originalValue === '' || originalValue === null || originalValue === undefined) {
      return null;
    }
    return value;
  }),
  clientExpectedRate: yup.number()
    .nullable()
    .transform((value, originalValue) => {
      // Handle empty strings, null, undefined, or NaN
      if (originalValue === '' || originalValue === null || originalValue === undefined || isNaN(originalValue)) {
        return null;
      }
      return value;
    })
    .positive('Client expected rate must be a positive number'),
  minWeightGuarantee: yup.number()
    .nullable()
    .transform((value, originalValue) => {
      // Handle empty strings, null, undefined, or NaN
      if (originalValue === '' || originalValue === null || originalValue === undefined || isNaN(originalValue)) {
        return null;
      }
      return value;
    })
    .positive('Min weight guarantee must be a positive number'),
  materialWeight: yup.number()
    .transform((value, originalValue) => {
      // Handle empty strings, null, undefined, or NaN
      if (originalValue === '' || originalValue === null || originalValue === undefined || isNaN(originalValue)) {
        return undefined; // This will trigger the required validation
      }
      return value;
    })
    .required('Material weight is required')
    .positive('Material weight must be a positive number'),
  materialDimensionUnit: yup.string().oneOf(['MM', 'FEET'], 'Invalid dimension unit').required('Dimension unit is required'),
  length: yup.number()
    .nullable()
    .transform((value, originalValue) => {
      // Handle empty strings, null, undefined, or NaN
      if (originalValue === '' || originalValue === null || originalValue === undefined || isNaN(originalValue)) {
        return null;
      }
      return value;
    })
    .positive('Length must be positive'),
  width: yup.number()
    .nullable()
    .transform((value, originalValue) => {
      // Handle empty strings, null, undefined, or NaN
      if (originalValue === '' || originalValue === null || originalValue === undefined || isNaN(originalValue)) {
        return null;
      }
      return value;
    })
    .positive('Width must be positive'),
  height: yup.number()
    .nullable()
    .transform((value, originalValue) => {
      // Handle empty strings, null, undefined, or NaN
      if (originalValue === '' || originalValue === null || originalValue === undefined || isNaN(originalValue)) {
        return null;
      }
      return value;
    })
    .positive('Height must be positive'),
})

// Main enquiry validation schema
export const enquiryValidationSchema = yup.object().shape({
  // Basic Details
  createdOn: yup.date().default(() => new Date()),
  enquiryType: yup.string().oneOf(['AD-HOC', 'CONTRACT'], 'Invalid enquiry type').required('Enquiry type is required'),
  customerName: yup.string().required('Customer name is required'),
  industryType: yup.string().required('Industry type is required'),
  industryTypeOther: yup.string().when('industryType', {
    is: 'OTHER',
    then: (schema) => schema.required('Please specify industry type'),
    otherwise: (schema) => schema.notRequired(),
  }),
  fromLocation: yup.string().required('From location is required'),
  toLocation: yup.string().required('To location is required'),
  rateUomType: yup.string().oneOf(['PMT', 'FTL'], 'Invalid rate UOM type').required('Rate UOM type is required'),
  
  // Vehicle & Material Details (array of vehicles)
  vehicles: yup.array().of(vehicleSchema).min(1, 'At least one vehicle is required'),
  
  // Order Details
  orderNo: yup.string(),
  orderDate: yup.date().nullable().transform((value, originalValue) => {
    // Handle empty strings by returning null
    if (originalValue === '' || originalValue === null || originalValue === undefined) {
      return null;
    }
    return value;
  }),
  keyAccountManager: yup.string().required('Key account manager is required'),
  
  // Additional fields
  remarks: yup.string(),
  // status: yup.string().oneOf(['pending', 'approved', 'rejected', 'processing'], 'Invalid status'),
})
.test('min-weight-guarantee-validation', 'Min weight guarantee is required for PMT', function(value) {
  const { rateUomType, vehicles } = value;
  
  // If rateUomType is PMT, check if all vehicles have minWeightGuarantee
  if (rateUomType === 'PMT' && vehicles && vehicles.length > 0) {
    for (let i = 0; i < vehicles.length; i++) {
      const vehicle = vehicles[i];
      if (vehicle.minWeightGuarantee === null || vehicle.minWeightGuarantee === undefined || vehicle.minWeightGuarantee === '') {
        return this.createError({
          path: `vehicles[${i}].minWeightGuarantee`,
          message: 'Min weight guarantee is required for PMT'
        });
      }
    }
  }
  
  return true;
})

// Default form values
export const getDefaultFormValues = (enquiryData = null) => {
  if (enquiryData) {
    // Edit mode - populate with existing data
    // Handle industry type - extract custom value if it's "OTHER-{value}"
    let industryType = enquiryData.industryType || ''
    let industryTypeOther = ''
    if (industryType.startsWith('OTHER-')) {
      industryTypeOther = industryType.substring(6) // Remove "OTHER-" prefix
      industryType = 'OTHER'
    }
    
    // Parse material dimensions from "0x0x0" format
    let materialDimensions = { length: null, width: null, height: null }
    if (enquiryData.materialDimensions && enquiryData.materialDimensions !== '0x0x0') {
      const dimensions = enquiryData.materialDimensions.split('x')
      if (dimensions.length === 3) {
        materialDimensions = {
          length: dimensions[0] !== '0' ? parseFloat(dimensions[0]) : null,
          width: dimensions[1] !== '0' ? parseFloat(dimensions[1]) : null,
          height: dimensions[2] !== '0' ? parseFloat(dimensions[2]) : null
        }
      }
    }
    
    // Parse weight values (remove unit suffixes)
    const parseWeight = (weightStr) => {
      if (!weightStr) return null
      const match = weightStr.match(/^([\d.]+)/)
      return match ? parseFloat(match[1]) : null
    }
    
    return {
      createdOn: parseDateString(enquiryData.createdOn) || new Date(),
      enquiryType: enquiryData.enquiryType || 'AD-HOC',
      customerName: enquiryData.customerName || '',
      industryType: industryType,
      industryTypeOther: industryTypeOther,
      fromLocation: enquiryData.fromLocation || '',
      toLocation: enquiryData.toLocation || '',
      rateUomType: enquiryData.rateUomType || 'PMT',
      vehicles: [{
        vehicleType: enquiryData.vehicleType && enquiryData.vehicleTonnage 
          ? `${enquiryData.vehicleType}|${enquiryData.vehicleTonnage}` 
          : enquiryData.vehicleType || '',
        vehicleCapacity: parseWeight(enquiryData.vehicleWeightCapacity),
        minWeightGuarantee: parseWeight(enquiryData.minWeightGuarantee),
        vehicleQuantity: 1, // Will be disabled in edit mode
        requiredOn: parseDateString(enquiryData.requiredOnDate) || '',
        clientExpectedRate: enquiryData.targetRate || null,
        materialWeight: parseWeight(enquiryData.materialWeight),
        weightUnit: enquiryData.weightUnit || 'KG',
        materialDimensionUnit: enquiryData.materialDimensionsUnit || 'MM',
        length: materialDimensions.length,
        width: materialDimensions.width,
        height: materialDimensions.height
      }],
      orderNo: enquiryData.orderNumber || '',
      orderDate: parseDateString(enquiryData.orderDate) || '',
      keyAccountManager: enquiryData.keyAccountManager || '',
      remarks: enquiryData.remarks || '',
    }
  }
  
  // New mode - default values
  return {
    createdOn: new Date(),
    enquiryType: 'AD-HOC',
    customerName: '',
    industryType: '',
    industryTypeOther: '',
    fromLocation: '',
    toLocation: '',
    rateUomType: 'PMT',
    vehicles: [getDefaultVehicleValues()],
    orderNo: '',
    orderDate: '',
    keyAccountManager: '',
    remarks: '',
  }
}

// Default vehicle values
export const getDefaultVehicleValues = () => ({
  vehicleType: '',
  vehicleCapacity: null,
  minWeightGuarantee: null,
  vehicleQuantity: 1,
  requiredOn: '',
  clientExpectedRate: null,
  materialWeight: null,
  weightUnit: 'KG',
  materialDimensionUnit: 'MM',
  length: null,
  width: null,
  height: null,
})

// Field options
export const fieldOptions = {
  enquiryType: [
    { value: 'AD-HOC', label: 'AD-HOC' },
    { value: 'CONTRACT', label: 'CONTRACT' },
  ],
  industryType: [
    { value: 'STEEL', label: 'STEEL' },
    { value: 'CEMENT', label: 'CEMENT' },
    { value: 'CHEMICAL', label: 'CHEMICAL' },
    { value: 'FOOD', label: 'FOOD' },
    { value: 'TEXTILE', label: 'TEXTILE' },
    { value: 'AUTOMOTIVE', label: 'AUTOMOTIVE' },
    { value: 'PHARMACEUTICAL', label: 'PHARMACEUTICAL' },
    { value: 'OTHER', label: 'OTHER' },
  ],
  rateUomType: [
    { value: 'PMT', label: 'PMT' },
    { value: 'FTL', label: 'FTL' },
  ],
  vehicleType: [
    { value: 'TRUCK', label: 'TRUCK' },
    { value: 'VAN', label: 'VAN' },
    { value: 'CONTAINER', label: 'CONTAINER' },
    { value: 'TRAILER', label: 'TRAILER' },
    { value: 'PICKUP', label: 'PICKUP' },
  ],
  materialDimensionUnit: [
    { value: 'MM', label: 'MM' },
    { value: 'FEET', label: 'FEET' },
  ],
  status: [
    { value: 'PENDING', label: 'PENDING' },
    { value: 'APPROVED', label: 'APPROVED' },
    { value: 'REJECTED', label: 'REJECTED' },
    { value: 'PROCESSING', label: 'PROCESSING' },
  ],
}
