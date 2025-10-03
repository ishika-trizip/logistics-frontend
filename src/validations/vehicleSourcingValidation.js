import * as yup from 'yup'

// Vehicle sourcing validation schema
export const vehicleSourcingValidationSchema = yup.object().shape({
  enquiryId: yup.string().required('Enquiry ID is required'),
  l1Rate: yup
    .number()
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined
      }
      return value
    })
    .required('L1 Rate is required')
    .positive('L1 Rate must be a positive number'),
  l1Vendor: yup.string().required('L1 Vendor is required'),
  l2Rate: yup
    .number()
    .nullable()
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return null
      }
      return value
    })
    .positive('L2 Rate must be a positive number'),
  l2Vendor: yup.string().nullable(),
  l3Rate: yup
    .number()
    .nullable()
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return null
      }
      return value
    })
    .positive('L3 Rate must be a positive number'),
  l3Vendor: yup.string().nullable(),
})

// Default form values
export const getDefaultVehicleSourcingFormValues = (vehicleSourcingData = null) => {
  if (vehicleSourcingData) {
    // Edit mode - populate with existing data
    return {
      enquiryId: vehicleSourcingData.enquiryNo || vehicleSourcingData.enquiryId || null,
      l1Rate: vehicleSourcingData.l1Rate || '',
      l1Vendor: vehicleSourcingData.l1VendorName || '',
      l2Rate: vehicleSourcingData.l2Rate || '',
      l2Vendor: vehicleSourcingData.l2VendorName || '',
      l3Rate: vehicleSourcingData.l3Rate || '',
      l3Vendor: vehicleSourcingData.l3VendorName || '',
    }
  }

  // New mode - default values
  return {
    enquiryId: null,
    l1Rate: '',
    l1Vendor: '',
    l2Rate: '',
    l2Vendor: '',
    l3Rate: '',
    l3Vendor: '',
  }
}
