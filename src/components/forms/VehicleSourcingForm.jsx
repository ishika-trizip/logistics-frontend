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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { BarChart3, IndianRupee, Building } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { authAPI } from "@/api/auth"
import { use_toast } from "@/hooks/useToast"
import { useVendorCompanyOptions } from "@/components/tables/masterVendor"
import { vehicleSourcingValidationSchema, getDefaultVehicleSourcingFormValues } from "@/validations/vehicleSourcingValidation"
import { preventNonNumericInput } from "@/utils/helpers"

const VehicleSourcingForm = ({
  isOpen,
  onClose,
  mode = "new",
  vehicleSourcingData = null,
  onSuccess = null // Callback for successful form submission
}) => {
  const { hasFieldAccess } = useAuth()
  const { show_success, show_error } = use_toast()

  // Vendor company options hook
  const { vendorCompanyOptions, loading: vendorLoading } = useVendorCompanyOptions(true)

  // Helper function to get error styling for inputs
  const getErrorStyling = (fieldName) => {
    const hasError = errors[fieldName]
    return hasError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''
  }

  // Helper function to scroll to first error field
  const scrollToFirstError = () => {
    const firstErrorField = document.querySelector('.border-red-500')
    if (firstErrorField) {
      firstErrorField.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      })
      firstErrorField.focus()
    }
  }

  // Form setup
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
    setValue,
    trigger,
  } = useForm({
    resolver: yupResolver(vehicleSourcingValidationSchema),
    defaultValues: getDefaultVehicleSourcingFormValues(vehicleSourcingData),
  })

  // Watch rate values to enable/disable vendor dropdowns
  const l1Rate = watch('l1Rate')
  const l2Rate = watch('l2Rate')
  const l3Rate = watch('l3Rate')

  // Handle ESC key press
  useEffect(() => {
    const handleEscKey = (event) => {
      if (event.key === "Escape" && isOpen) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener("keydown", handleEscKey)
      // Prevent body scroll when drawer is open
      document.body.style.overflow = "hidden"
      // Reset form when opening with proper default values
      const defaultValues = getDefaultVehicleSourcingFormValues(vehicleSourcingData)
      console.log("Resetting form with values:", defaultValues)
      reset(defaultValues)

      return () => {
        document.removeEventListener("keydown", handleEscKey)
        document.body.style.overflow = "unset"
      }
    }

    return () => {
      document.removeEventListener("keydown", handleEscKey)
      document.body.style.overflow = "unset"
    }
  }, [isOpen, onClose, vehicleSourcingData, reset])

  const isEditMode = mode === "edit"
  const title = isEditMode ? "Edit Vehicle Sourcing" : "Create Vehicle Sourcing"
  const description = isEditMode
    ? "Update the vehicle sourcing rate details below"
    : "Fill in the rate details to create a new vehicle sourcing entry"

  // Debug log for edit mode
  if (isEditMode && vehicleSourcingData) {
    console.log("Vehicle Sourcing Data for edit:", vehicleSourcingData)
    console.log("Default form values:", getDefaultVehicleSourcingFormValues(vehicleSourcingData))
  }

  // Transform form data to API format
  const transformFormDataToAPI = (formData) => {
    return {
      enquiry_no: formData.enquiryId || vehicleSourcingData?.enquiryNo || null,
      l1_rate: formData.l1Rate ? parseFloat(formData.l1Rate) : null,
      l1_vendor_name: formData.l1Vendor || null,
      l2_rate: formData.l2Rate ? parseFloat(formData.l2Rate) : null,
      l2_vendor_name: formData.l2Vendor || null,
      l3_rate: formData.l3Rate ? parseFloat(formData.l3Rate) : null,
      l3_vendor_name: formData.l3Vendor || null,
    }
  }

  // Form submission
  const onSubmit = async (data) => {
    try {
      console.log("Form data:", data)

      // Transform data to API format
      const apiData = transformFormDataToAPI(data)
      console.log("API data:", apiData)

      // Call the insert or update rate sourcing API
      const response = await authAPI.insertOrUpdateRateSourcing(apiData)
      console.log("API response:", response)

      // Show success message
      if (response.message) {
        show_success(response.message)

        // Call success callback to refresh table
        if (onSuccess) {
          onSuccess()
        }

        // Close the form
        onClose()
      }
    } catch (error) {
      console.error("Form submission error:", error)
      
      // Handle validation errors
      if (error.response?.data?.error) {
        const errorMessage = error.response.data.error
        show_error(errorMessage)
      } else {
        show_error("Failed to save rate sourcing data")
      }
    }
  }

  // Handle form submission with error handling
  const handleFormSubmit = (data) => {
    onSubmit(data)
  }

  return (
    <Drawer open={isOpen} onOpenChange={onClose}>
      <DrawerContent className="h-screen">
        <DrawerHeader onClose={onClose}>
          <div className="flex items-center justify-between">
            <div>
              <DrawerTitle className="text-lg font-semibold">{title}</DrawerTitle>
              <DrawerDescription className="text-sm text-muted-foreground">{description}</DrawerDescription>
            </div>
          </div>
        </DrawerHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            <Card className="border-0 shadow-sm bg-gray-50/50">
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-medium flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Rate Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Enquiry ID Field (Hidden) */}
                <input
                  type="hidden"
                  {...register('enquiryId')}
                />
                
                {/* L1 Rate Details */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-primary" />
                    <h3 className="text-lg font-semibold">L1 Rate Details</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* L1 Rate */}
                    <div className="space-y-2">
                      <Label htmlFor="l1Rate" className="flex items-center gap-2">
                        <IndianRupee className="h-4 w-4" />
                        L1 Rate (Rs) <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="l1Rate"
                        {...register('l1Rate', {
                          onKeyDown: preventNonNumericInput,
                          onChange: (e) => {
                            e.target.value = e.target.value.replace(/[^0-9.]/g, '')
                          }
                        })}
                        placeholder="Enter L1 Rate (Rs)"
                        className={`h-9 ${getErrorStyling('l1Rate')}`}
                      />
                      {errors.l1Rate && (
                        <p className="text-xs text-destructive">{errors.l1Rate.message}</p>
                      )}
                    </div>

                    {/* L1 Vendor */}
                    <div className="space-y-2">
                      <Label htmlFor="l1Vendor" className="flex items-center gap-2">
                        <Building className="h-4 w-4" />
                        L1 Vendor <span className="text-red-500">*</span>
                      </Label>
                      <Controller
                        name="l1Vendor"
                        control={control}
                        render={({ field }) => (
                          <Select 
                            value={field.value} 
                            onValueChange={field.onChange}
                            disabled={!l1Rate || l1Rate === '' || l1Rate === '0'}
                          >
                            <SelectTrigger className={`h-9 ${getErrorStyling('l1Vendor')}`}>
                              <SelectValue placeholder={!l1Rate || l1Rate === '' || l1Rate === '0' ? "Rate must be filled first" : "Select L1 Vendor"} />
                            </SelectTrigger>
                            <SelectContent>
                              {vendorLoading ? (
                                <SelectItem value="" disabled>
                                  Loading vendors...
                                </SelectItem>
                              ) : vendorCompanyOptions.length > 0 ? (
                                vendorCompanyOptions.map((option) => (
                                  <SelectItem key={option.id} value={option.value}>
                                    {option.displayText}
                                  </SelectItem>
                                ))
                              ) : (
                                <SelectItem value="" disabled>
                                  No vendors available
                                </SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                        )}
                      />
                      {errors.l1Vendor && (
                        <p className="text-xs text-destructive">{errors.l1Vendor.message}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* L2 Rate Details */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-primary" />
                    <h3 className="text-lg font-semibold">L2 Rate Details</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* L2 Rate */}
                    <div className="space-y-2">
                      <Label htmlFor="l2Rate" className="flex items-center gap-2">
                        <IndianRupee className="h-4 w-4" />
                        L2 Rate (Rs)
                      </Label>
                      <Input
                        id="l2Rate"
                        {...register('l2Rate', {
                          onKeyDown: preventNonNumericInput,
                          onChange: (e) => {
                            e.target.value = e.target.value.replace(/[^0-9.]/g, '')
                          }
                        })}
                        placeholder="Enter L2 Rate (Rs)"
                        className={`h-9 ${getErrorStyling('l2Rate')}`}
                      />
                      {errors.l2Rate && (
                        <p className="text-xs text-destructive">{errors.l2Rate.message}</p>
                      )}
                    </div>

                    {/* L2 Vendor */}
                    <div className="space-y-2">
                      <Label htmlFor="l2Vendor" className="flex items-center gap-2">
                        <Building className="h-4 w-4" />
                        L2 Vendor
                      </Label>
                      <Controller
                        name="l2Vendor"
                        control={control}
                        render={({ field }) => (
                          <Select 
                            value={field.value} 
                            onValueChange={field.onChange}
                            disabled={!l2Rate || l2Rate === '' || l2Rate === '0'}
                          >
                            <SelectTrigger className={`h-9 ${getErrorStyling('l2Vendor')}`}>
                              <SelectValue placeholder={!l2Rate || l2Rate === '' || l2Rate === '0' ? "Rate must be filled first" : "Select L2 Vendor"} />
                            </SelectTrigger>
                            <SelectContent>
                              {vendorLoading ? (
                                <SelectItem value="" disabled>
                                  Loading vendors...
                                </SelectItem>
                              ) : vendorCompanyOptions.length > 0 ? (
                                vendorCompanyOptions.map((option) => (
                                  <SelectItem key={option.id} value={option.value}>
                                    {option.displayText}
                                  </SelectItem>
                                ))
                              ) : (
                                <SelectItem value="" disabled>
                                  No vendors available
                                </SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                        )}
                      />
                      {errors.l2Vendor && (
                        <p className="text-xs text-destructive">{errors.l2Vendor.message}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* L3 Rate Details */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-primary" />
                    <h3 className="text-lg font-semibold">L3 Rate Details</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* L3 Rate */}
                    <div className="space-y-2">
                      <Label htmlFor="l3Rate" className="flex items-center gap-2">
                        <IndianRupee className="h-4 w-4" />
                        L3 Rate (Rs)
                      </Label>
                      <Input
                        id="l3Rate"
                        {...register('l3Rate', {
                          onKeyDown: preventNonNumericInput,
                          onChange: (e) => {
                            e.target.value = e.target.value.replace(/[^0-9.]/g, '')
                          }
                        })}
                        placeholder="Enter L3 Rate (Rs)"
                        className={`h-9 ${getErrorStyling('l3Rate')}`}
                      />
                      {errors.l3Rate && (
                        <p className="text-xs text-destructive">{errors.l3Rate.message}</p>
                      )}
                    </div>

                    {/* L3 Vendor */}
                    <div className="space-y-2">
                      <Label htmlFor="l3Vendor" className="flex items-center gap-2">
                        <Building className="h-4 w-4" />
                        L3 Vendor
                      </Label>
                      <Controller
                        name="l3Vendor"
                        control={control}
                        render={({ field }) => (
                          <Select 
                            value={field.value} 
                            onValueChange={field.onChange}
                            disabled={!l3Rate || l3Rate === '' || l3Rate === '0'}
                          >
                            <SelectTrigger className={`h-9 ${getErrorStyling('l3Vendor')}`}>
                              <SelectValue placeholder={!l3Rate || l3Rate === '' || l3Rate === '0' ? "Rate must be filled first" : "Select L3 Vendor"} />
                            </SelectTrigger>
                            <SelectContent>
                              {vendorLoading ? (
                                <SelectItem value="" disabled>
                                  Loading vendors...
                                </SelectItem>
                              ) : vendorCompanyOptions.length > 0 ? (
                                vendorCompanyOptions.map((option) => (
                                  <SelectItem key={option.id} value={option.value}>
                                    {option.displayText}
                                  </SelectItem>
                                ))
                              ) : (
                                <SelectItem value="" disabled>
                                  No vendors available
                                </SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                        )}
                      />
                      {errors.l3Vendor && (
                        <p className="text-xs text-destructive">{errors.l3Vendor.message}</p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <DrawerFooter className="border-t bg-background">
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="h-9 px-4 text-sm"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-9 px-4 text-sm"
              >
                {isSubmitting
                  ? (isEditMode ? "Updating..." : "Creating...")
                  : (isEditMode ? "Update" : "Create")
                }
              </Button>
            </div>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  )
}

export default VehicleSourcingForm
