import React, { useEffect, useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Building, User, Mail, MapPin, Truck, Calendar } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { authAPI } from "@/api/auth"
import { use_toast } from "@/hooks/useToast"
import {
  masterVendorValidationSchema,
  getDefaultFormValues
} from "@/components/tables/masterVendor"
import { capitalizeAllLetters, handlePositiveNumberChange, preventNonNumericInput } from "@/utils/helpers"

const MasterVendorForm = ({
  isOpen,
  onClose,
  mode = "new",
  masterVendorData = null,
  onSuccess = null
}) => {
  const { hasFieldAccess } = useAuth()
  const { show_success, show_error } = use_toast()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const isEditMode = mode === "edit"

  // Form setup
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(masterVendorValidationSchema),
    defaultValues: getDefaultFormValues(masterVendorData)
  })

  // Reset form when data changes
  useEffect(() => {
    if (masterVendorData) {
      reset(getDefaultFormValues(masterVendorData))
    } else {
      reset(getDefaultFormValues(null))
    }
  }, [masterVendorData, reset])

  // Get field access permissions
  const hasFieldAccessPermission = (field) => {
    return hasFieldAccess ? hasFieldAccess(field) : true
  }

  // Error styling helper
  const getErrorStyling = (fieldName) => {
    return errors[fieldName] ? "border-red-500 focus:border-red-500" : ""
  }

  // Prepare vendor info for display
  const vendorInfo = masterVendorData ? {
    vendorCode: masterVendorData.vendorCode || "",
    createdBy: masterVendorData.createdBy || "",
    createdOn: masterVendorData.createdOn || "",
    modifiedBy: masterVendorData.modifiedBy || "",
    modifiedOn: masterVendorData.modifiedOn || ""
  } : null

  // Form submission
  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true)
      
      // Transform data for API
      const apiData = {
        vendor_code: data.vendorCode,
        vendor_company_name: data.vendorCompanyName,
        vendor_type: data.vendorType,
        pan_no: data.panNo,
        email: data.email,
        source: data.source,
        destination: data.destination,
        vehicle_type: data.vehicleType,
        start_date: data.startDate ? new Date(data.startDate).toISOString() : null,
        end_date: data.endDate ? new Date(data.endDate).toISOString() : null
      }

      let response
      if (isEditMode) {
        response = await authAPI.updateMasterVendor(masterVendorData.id, apiData)
      } else {
        response = await authAPI.createMasterVendor(apiData)
      }

      show_success(isEditMode ? "Master vendor updated successfully!" : "Master vendor created successfully!")
      
      if (onSuccess) {
        onSuccess(response)
      }
    } catch (error) {
      console.error("Error submitting form:", error)
      let errorMessage = "An error occurred"
      
      if (error.response?.data?.error) {
        const backendError = error.response.data.error
        if (backendError.includes("already exists")) {
          errorMessage = "Master vendor already exists"
        } else if (backendError.includes("required")) {
          errorMessage = "Please fill all required fields"
        } else if (backendError.includes("No record found")) {
          errorMessage = "Master vendor not found"
        } else {
          errorMessage = backendError
        }
      } else if (error.message) {
        errorMessage = error.message
      } else {
        errorMessage = isEditMode ? "Failed to update master vendor" : "Failed to create master vendor"
      }
      
      show_error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleFormSubmit = async (data) => {
    await onSubmit(data)
  }

  return (
    <Drawer open={isOpen} onOpenChange={onClose}>
      <DrawerContent className="max-h-[85vh]">
        <DrawerHeader className="pb-4">
          <DrawerTitle className="flex items-center gap-2">
            <Building className="h-5 w-5 text-primary" />
            {isEditMode ? "Edit Master Vendor" : "Create New Master Vendor"}
          </DrawerTitle>
          <DrawerDescription>
            {isEditMode ? "Update master vendor information" : "Add a new master vendor to the system"}
          </DrawerDescription>
        </DrawerHeader>

        <div className="px-4 pb-4 overflow-y-auto max-h-[60vh]">
          {/* Header Info for Edit Mode */}
          {vendorInfo && (
            <div className="flex items-center gap-4 text-right mb-4">
              {hasFieldAccessPermission('master_vendor_vendor_code') && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-gray-600">Vendor Code</div>
                  <div className="text-xs font-semibold text-blue-600">{vendorInfo.vendorCode}</div>
                </div>
              )}
              {hasFieldAccessPermission('master_vendor_created_by') && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-gray-600">Created By</div>
                  <div className="text-xs text-gray-800">{vendorInfo.createdBy}</div>
                </div>
              )}
              {hasFieldAccessPermission('master_vendor_created_on') && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-gray-600">Created On</div>
                  <div className="text-xs text-gray-800">{vendorInfo.createdOn}</div>
                </div>
              )}
              {isEditMode && hasFieldAccessPermission('master_vendor_modified_by') && vendorInfo.modifiedBy && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-gray-600">Modified By</div>
                  <div className="text-xs text-gray-800">{vendorInfo.modifiedBy}</div>
                </div>
              )}
              {isEditMode && hasFieldAccessPermission('master_vendor_modified_on') && vendorInfo.modifiedOn && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-gray-600">Modified On</div>
                  <div className="text-xs text-gray-800">{vendorInfo.modifiedOn}</div>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
            <Card>
              <CardContent className="space-y-3 pt-6">
                {/* Row 1: Vendor Code (edit mode only), Company Name */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {/* Vendor Code - Only show in edit mode */}
                  {isEditMode && hasFieldAccessPermission('master_vendor_vendor_code') && (
                    <div className="space-y-1">
                      <Label>Vendor Code</Label>
                      <Input
                        value={watch('vendorCode')}
                        disabled
                        className="h-7 text-xs bg-gray-100 cursor-not-allowed"
                        placeholder="Auto-generated code"
                      />
                    </div>
                  )}

                  {/* Company Name */}
                  {hasFieldAccessPermission('master_vendor_vendor_company_name') && (
                    <div className="space-y-1">
                      <Label htmlFor="vendorCompanyName">Company Name <span className="text-red-500">*</span></Label>
                      <Input
                        id="vendorCompanyName"
                        {...register('vendorCompanyName', {
                          onChange: (e) => {
                            e.target.value = capitalizeAllLetters(e.target.value);
                          }
                        })}
                        placeholder="Enter company name"
                        className={`h-7 text-xs bg-white ${getErrorStyling('vendorCompanyName')}`}
                      />
                      {errors.vendorCompanyName && (
                        <p className="text-xs text-destructive">{errors.vendorCompanyName.message}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Row 2: Vendor Type, PAN No */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {/* Vendor Type */}
                  {hasFieldAccessPermission('master_vendor_vendor_type') && (
                    <div className="space-y-1">
                      <Label htmlFor="vendorType">Vendor Type</Label>
                      <Input
                        id="vendorType"
                        {...register('vendorType')}
                        placeholder="Enter vendor type"
                        className={`h-7 text-xs bg-white ${getErrorStyling('vendorType')}`}
                      />
                      {errors.vendorType && (
                        <p className="text-xs text-destructive">{errors.vendorType.message}</p>
                      )}
                    </div>
                  )}

                  {/* PAN No */}
                  {hasFieldAccessPermission('master_vendor_pan_no') && (
                    <div className="space-y-1">
                      <Label htmlFor="panNo">PAN No</Label>
                      <Input
                        id="panNo"
                        {...register('panNo')}
                        placeholder="Enter PAN number"
                        className={`h-7 text-xs bg-white ${getErrorStyling('panNo')}`}
                      />
                      {errors.panNo && (
                        <p className="text-xs text-destructive">{errors.panNo.message}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Row 3: Email */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {/* Email */}
                  {hasFieldAccessPermission('master_vendor_email') && (
                    <div className="space-y-1">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        {...register('email')}
                        placeholder="Enter email address"
                        className={`h-7 text-xs bg-white ${getErrorStyling('email')}`}
                      />
                      {errors.email && (
                        <p className="text-xs text-destructive">{errors.email.message}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Row 4: Source, Destination */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {/* Source */}
                  {hasFieldAccessPermission('master_vendor_source') && (
                    <div className="space-y-1">
                      <Label htmlFor="source">Source</Label>
                      <Input
                        id="source"
                        {...register('source')}
                        placeholder="Enter source"
                        className={`h-7 text-xs bg-white ${getErrorStyling('source')}`}
                      />
                      {errors.source && (
                        <p className="text-xs text-destructive">{errors.source.message}</p>
                      )}
                    </div>
                  )}

                  {/* Destination */}
                  {hasFieldAccessPermission('master_vendor_destination') && (
                    <div className="space-y-1">
                      <Label htmlFor="destination">Destination</Label>
                      <Input
                        id="destination"
                        {...register('destination')}
                        placeholder="Enter destination"
                        className={`h-7 text-xs bg-white ${getErrorStyling('destination')}`}
                      />
                      {errors.destination && (
                        <p className="text-xs text-destructive">{errors.destination.message}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Row 5: Vehicle Type */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {/* Vehicle Type */}
                  {hasFieldAccessPermission('master_vendor_vehicle_type') && (
                    <div className="space-y-1">
                      <Label htmlFor="vehicleType">Vehicle Type</Label>
                      <Input
                        id="vehicleType"
                        {...register('vehicleType')}
                        placeholder="Enter vehicle type"
                        className={`h-7 text-xs bg-white ${getErrorStyling('vehicleType')}`}
                      />
                      {errors.vehicleType && (
                        <p className="text-xs text-destructive">{errors.vehicleType.message}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Row 6: Start Date, End Date */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {/* Start Date */}
                  {hasFieldAccessPermission('master_vendor_start_date') && (
                    <div className="space-y-1">
                      <Label htmlFor="startDate">Start Date</Label>
                      <Input
                        id="startDate"
                        type="date"
                        {...register('startDate')}
                        className={`h-7 text-xs bg-white ${getErrorStyling('startDate')}`}
                      />
                      {errors.startDate && (
                        <p className="text-xs text-destructive">{errors.startDate.message}</p>
                      )}
                    </div>
                  )}

                  {/* End Date */}
                  {hasFieldAccessPermission('master_vendor_end_date') && (
                    <div className="space-y-1">
                      <Label htmlFor="endDate">End Date</Label>
                      <Input
                        id="endDate"
                        type="date"
                        {...register('endDate')}
                        className={`h-7 text-xs bg-white ${getErrorStyling('endDate')}`}
                      />
                      {errors.endDate && (
                        <p className="text-xs text-destructive">{errors.endDate.message}</p>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </form>
        </div>

        <DrawerFooter className="pt-4">
          <div className="flex justify-end gap-2">
            <DrawerClose asChild>
              <Button variant="outline" className="h-9 px-4 text-sm">
                Cancel
              </Button>
            </DrawerClose>
            <Button
              onClick={handleSubmit(handleFormSubmit)}
              disabled={isSubmitting}
              className="h-9 px-4 text-sm"
            >
              {isSubmitting
                ? (isEditMode ? "Updating..." : "Saving...")
                : (isEditMode ? "Update" : "Save")
              }
            </Button>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

export default MasterVendorForm
