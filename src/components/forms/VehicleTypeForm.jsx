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
import { Truck } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { authAPI } from "@/api/auth"
import { use_toast } from "@/hooks/useToast"
import {
  vehicleTypeValidationSchema,
  getDefaultFormValues
} from "@/validations/vehicleTypeValidation"
import { capitalizeAllLetters, handlePositiveNumberChange, preventNonNumericInput } from "@/utils/helpers"

const VehicleTypeForm = ({
  isOpen,
  onClose,
  mode = "new",
  vehicleTypeData = null,
  onSuccess = null // Callback for successful form submission
}) => {
  const { hasFieldAccess } = useAuth()
  const { show_success, show_error } = use_toast()

  // Debug logs removed for production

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
    resolver: yupResolver(vehicleTypeValidationSchema),
    defaultValues: getDefaultFormValues(vehicleTypeData),
  })

  // Handle ESC key press and live time update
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
      // Reset form when opening
      reset(getDefaultFormValues(vehicleTypeData))

      return () => {
        document.removeEventListener("keydown", handleEscKey)
        document.body.style.overflow = "unset"
      }
    }

    return () => {
      document.removeEventListener("keydown", handleEscKey)
      document.body.style.overflow = "unset"
    }
  }, [isOpen, onClose, vehicleTypeData, reset])

  const isEditMode = mode === "edit"
  const title = isEditMode ? "Edit Vehicle Type" : "Create New Vehicle Type"
  const description = isEditMode
    ? "Update the vehicle type details below"
    : "Fill in the details to create a new vehicle type"

  // Get vehicle type info for edit mode header
  const vehicleTypeInfo = isEditMode && vehicleTypeData ? {
    vehicleTypeCode: vehicleTypeData.vehicleTypeCode,
    createdBy: vehicleTypeData.createdBy,
    createdOn: vehicleTypeData.createdOn,
    modifiedBy: vehicleTypeData.modifiedBy,
    modifiedOn: vehicleTypeData.modifiedOn
  } : null

  // Transform form data to API format
  const transformFormDataToAPI = (formData) => {
    return {
      vehicle_type_code: formData.vehicleTypeCode || null, // null for new mode (auto-generated)
      vehicle_type_name: formData.vehicleTypeName,
      vehicle_tonnage: formData.vehicleTonnage,
    }
  }

  // Form submission
  const onSubmit = async (data) => {
    try {
      console.log("Form data:", data)

      // Transform data to API format
      const apiData = transformFormDataToAPI(data)
      console.log("API data:", apiData)

      let response
      if (isEditMode) {
        // Call the update vehicle type API
        response = await authAPI.updateVehicleType(vehicleTypeData.id, apiData)
        console.log("Update API response:", response)
      } else {
        // Call the create vehicle type API
        response = await authAPI.createVehicleType(apiData)
        console.log("Create API response:", response)
      }

      // Show success message
      if (response.message) {
        show_success(isEditMode ? "Vehicle type updated successfully!" : "Vehicle type created successfully!")

        // Call success callback to refresh table
        if (onSuccess) {
          onSuccess(response)
        }
      } else {
        show_success(isEditMode ? "Vehicle type updated successfully!" : "Vehicle type created successfully!")

        // Call success callback to refresh table
        if (onSuccess) {
          onSuccess(response)
        }
      }

      onClose()
    } catch (error) {
      console.error("Error submitting form:", error)

      // Extract user-friendly error message
      let errorMessage = "An error occurred"
      
      if (error.response?.data?.error) {
        // Use the backend error message directly - make it more concise
        const backendError = error.response.data.error
        if (backendError.includes("already exists")) {
          errorMessage = "Vehicle type already exists"
        } else if (backendError.includes("required")) {
          errorMessage = "Please fill all required fields"
        } else if (backendError.includes("No record found")) {
          errorMessage = "Vehicle type not found"
        } else {
          errorMessage = backendError
        }
      } else if (error.message) {
        // Use generic error message
        errorMessage = error.message
      } else {
        // Fallback message
        errorMessage = isEditMode ? "Failed to update vehicle type" : "Failed to create vehicle type"
      }

      // Show only one error message
      show_error(errorMessage)

      // Don't re-throw to prevent duplicate error handling
    }
  }

  // Handle form submission with error handling
  const handleFormSubmit = async (data) => {
    await onSubmit(data)
  }

  // Form validation errors are handled by react-hook-form automatically

  return (
    <Drawer open={isOpen} onOpenChange={onClose}>
      <DrawerContent className="max-h-[85vh]">
        <DrawerHeader className="pb-4">
          <DrawerTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5 text-primary" />
            {isEditMode ? "Edit Vehicle Type" : "Create New Vehicle Type"}
          </DrawerTitle>
          <DrawerDescription>
            {isEditMode ? "Update vehicle type information" : "Add a new vehicle type to the system"}
          </DrawerDescription>
        </DrawerHeader>

        <div className="px-4 pb-4 overflow-y-auto max-h-[60vh]">
          {/* Header Info for Edit Mode */}
          {vehicleTypeInfo && (
            <div className="flex items-center gap-4 text-right mb-4">
              {hasFieldAccess('vehicle_type_code') && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-gray-600">Vehicle Type Code</div>
                  <div className="text-xs font-semibold text-blue-600">{vehicleTypeInfo.vehicleTypeCode}</div>
                </div>
              )}
              {hasFieldAccess('vehicle_type_created_by') && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-gray-600">Created By</div>
                  <div className="text-xs text-gray-800">{vehicleTypeInfo.createdBy}</div>
                </div>
              )}
              {hasFieldAccess('vehicle_type_created_on') && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-gray-600">Created On</div>
                  <div className="text-xs text-gray-800">{vehicleTypeInfo.createdOn}</div>
                </div>
              )}
              {isEditMode && hasFieldAccess('vehicle_type_modified_by') && vehicleTypeInfo.modifiedBy && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-gray-600">Modified By</div>
                  <div className="text-xs text-gray-800">{vehicleTypeInfo.modifiedBy}</div>
                </div>
              )}
              {isEditMode && hasFieldAccess('vehicle_type_modified_on') && vehicleTypeInfo.modifiedOn && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-gray-600">Modified On</div>
                  <div className="text-xs text-gray-800">{vehicleTypeInfo.modifiedOn}</div>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
            <Card>
              <CardContent className="space-y-3 pt-6">
                {/* Row 1: Vehicle Type Code (edit mode only), Vehicle Type Name */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {/* Vehicle Type Code - Only show in edit mode */}
                  {isEditMode && hasFieldAccess('vehicle_type_code') && (
                    <div className="space-y-1">
                      <Label>Vehicle Type Code</Label>
                      <Input
                        value={watch('vehicleTypeCode')}
                        disabled
                        className="h-7 text-xs bg-gray-100 cursor-not-allowed"
                        placeholder="Auto-generated code"
                      />
                    </div>
                  )}

                  {/* Vehicle Type Name */}
                  {hasFieldAccess('vehicle_type_name') && (
                    <div className="space-y-1">
                      <Label htmlFor="vehicleTypeName">Vehicle Type Name <span className="text-red-500">*</span></Label>
                      <Input
                        id="vehicleTypeName"
                        {...register('vehicleTypeName', {
                          onChange: (e) => {
                            e.target.value = capitalizeAllLetters(e.target.value);
                          }
                        })}
                        placeholder="Enter vehicle type name"
                        className={`h-7 text-xs bg-white ${getErrorStyling('vehicleTypeName')}`}
                      />
                      {errors.vehicleTypeName && (
                        <p className="text-xs text-destructive">{errors.vehicleTypeName.message}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Row 2: Vehicle Tonnage */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {/* Vehicle Tonnage */}
                  {hasFieldAccess('vehicle_type_tonnage') && (
                    <div className="space-y-1">
                      <Label htmlFor="vehicleTonnage">Vehicle Tonnage (TON) <span className="text-red-500">*</span></Label>
                      <Input
                        id="vehicleTonnage"
                        {...register('vehicleTonnage', { 
                          valueAsNumber: true,
                          onChange: (e) => {
                            handlePositiveNumberChange(e, 0);
                          }
                        })}
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Enter tonnage capacity"
                        className={`h-7 text-xs bg-white ${getErrorStyling('vehicleTonnage')}`}
                        onWheel={(e) => e.target.blur()}
                        onKeyDown={(e) => preventNonNumericInput(e, 2)}
                      />
                      {errors.vehicleTonnage && (
                        <p className="text-xs text-destructive">{errors.vehicleTonnage.message}</p>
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

export default VehicleTypeForm
