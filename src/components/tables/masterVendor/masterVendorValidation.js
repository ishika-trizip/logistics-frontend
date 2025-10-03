import * as yup from "yup"

export const masterVendorValidationSchema = yup.object().shape({
  vendorCode: yup
    .string()
    .optional(),
  vendorCompanyName: yup
    .string()
    .required("Company Name is required")
    .min(2, "Company Name must be at least 2 characters")
    .max(100, "Company Name must not exceed 100 characters")
    .matches(
      /^[a-zA-Z0-9\s\-_&.,()]+$/,
      "Company Name can only contain alphanumeric characters, spaces, hyphens, underscores, and common punctuation"
    ),
  vendorType: yup
    .string()
    .optional()
    .max(50, "Vendor Type must not exceed 50 characters"),
  panNo: yup
    .string()
    .optional()
    .matches(
      /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
      "PAN number must be in valid format (e.g., ABCDE1234F)"
    ),
  email: yup
    .string()
    .optional()
    .email("Please enter a valid email address")
    .max(100, "Email must not exceed 100 characters"),
  source: yup
    .string()
    .optional()
    .max(100, "Source must not exceed 100 characters"),
  destination: yup
    .string()
    .optional()
    .max(100, "Destination must not exceed 100 characters"),
  vehicleType: yup
    .string()
    .optional()
    .max(50, "Vehicle Type must not exceed 50 characters"),
  startDate: yup
    .date()
    .optional()
    .nullable(),
  endDate: yup
    .date()
    .optional()
    .nullable()
    .test('end-date-after-start', 'End date must be after start date', function(value) {
      const { startDate } = this.parent
      if (startDate && value) {
        return new Date(value) >= new Date(startDate)
      }
      return true
    })
})

export const getDefaultFormValues = (masterVendorData) => {
  return {
    vendorCode: masterVendorData?.vendorCode || "",
    vendorCompanyName: masterVendorData?.vendorCompanyName || "",
    vendorType: masterVendorData?.vendorType || "",
    panNo: masterVendorData?.panNo || "",
    email: masterVendorData?.email || "",
    source: masterVendorData?.source || "",
    destination: masterVendorData?.destination || "",
    vehicleType: masterVendorData?.vehicleType || "",
    startDate: masterVendorData?.startDate ? masterVendorData.startDate.split('T')[0] : "",
    endDate: masterVendorData?.endDate ? masterVendorData.endDate.split('T')[0] : "",
  }
}
