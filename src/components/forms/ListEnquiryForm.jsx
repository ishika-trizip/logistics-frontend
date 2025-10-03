import React, { useEffect, useState } from "react"
import { useForm, useFieldArray, Controller } from "react-hook-form"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group"
import { Clock, FileText, Truck, CheckCircle, Plus, X, Search } from "lucide-react"
import { DateTimePicker24h } from "@/components/ui/date-time-picker"
import LocationAutocomplete from "@/components/ui/LocationAutocomplete"
import RouteSummary from "@/components/ui/RouteSummary"
import { useAuth } from "@/contexts/AuthContext"
import { authAPI } from "@/api/auth"
import { use_toast } from "@/hooks/useToast"
import { useVehicleTypeOptions } from "@/components/tables/vehicleType"
import {
  enquiryValidationSchema,
  getDefaultFormValues,
  getDefaultVehicleValues,
  fieldOptions
} from "@/validations/enquiryValidation"
import { capitalizeAllLetters, handlePositiveNumberChange, preventNonNumericInput, formatDateForAPI } from "@/utils/helpers"
import { buildGoogleMapsUrl } from "@/api/googleMapsApi"

const ListEnquiryForm = ({
  isOpen,
  onClose,
  mode = "new",
  enquiryData = null,
  onSuccess = null // Callback for successful form submission
}) => {
  const { hasFieldAccess } = useAuth()
  const { show_success, show_error, show_loading } = use_toast()
  const [currentTime, setCurrentTime] = useState(new Date())

  // Vehicle type options hook
  const { vehicleTypeOptions, loading: vehicleTypeLoading } = useVehicleTypeOptions(true)

  // Location and route state
  const [fromLocationData, setFromLocationData] = useState(null)
  const [toLocationData, setToLocationData] = useState(null)
  const [routeData, setRouteData] = useState(null)
  const [isCalculatingRoute, setIsCalculatingRoute] = useState(false)

  console.log("enquiryData", enquiryData)

  // Helper function to get error styling for inputs
  const getErrorStyling = (fieldName) => {
    const hasError = errors[fieldName] || (fieldName.startsWith('vehicles.') && errors.vehicles?.[fieldName.split('.')[1]]?.[fieldName.split('.')[2]])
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
    resolver: yupResolver(enquiryValidationSchema),
    defaultValues: getDefaultFormValues(enquiryData),
  })

  // Dynamic vehicle array
  const { fields: vehicleFields, append: appendVehicle, remove: removeVehicle } = useFieldArray({
    control,
    name: "vehicles",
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
      reset(getDefaultFormValues(enquiryData))

      // Reset location state for new enquiries
      if (!enquiryData) {
        setFromLocationData(null)
        setToLocationData(null)
        setRouteData(null)
      }

      // Update time every second
      const timeInterval = setInterval(() => {
        setCurrentTime(new Date())
      }, 1000)

      return () => {
        document.removeEventListener("keydown", handleEscKey)
        document.body.style.overflow = "unset"
        clearInterval(timeInterval)
      }
    }

    return () => {
      document.removeEventListener("keydown", handleEscKey)
      document.body.style.overflow = "unset"
    }
  }, [isOpen, onClose, enquiryData, reset])

  const isEditMode = mode === "edit"
  const title = isEditMode ? "Edit Enquiry" : "Create New Enquiry"
  const description = isEditMode
    ? "Update the enquiry details below"
    : "Fill in the details to create a new enquiry"

  // Get enquiry info for edit mode header
  const enquiryInfo = isEditMode && enquiryData ? {
    enquiryNo: enquiryData.enquiryNo,
    createdBy: enquiryData.createdBy,
    createdOn: enquiryData.createdOn,
    status: enquiryData.status
  } : null

  // Transform form data to API format
  const transformFormDataToAPI = (formData) => {
    // Calculate total vehicle count
    const totalVehicleCount = formData.vehicles.reduce((total, vehicle) => total + (vehicle.vehicleQuantity || 0), 0)

    // Handle industry type - append custom value if "OTHER"
    let industryType = formData.industryType
    if (formData.industryType === 'OTHER' && formData.industryTypeOther) {
      industryType = `OTHER-${formData.industryTypeOther}`
    }

    // Transform vehicle data
    const vehicleDetails = formData.vehicles.map(vehicle => {
      // Check if all dimensions are null/empty
      const hasDimensions = vehicle.length || vehicle.width || vehicle.height

      // Parse vehicle type value (format: "VEHICLE_NAME|TONNAGE")
      const vehicleTypeValue = vehicle.vehicleType || ""
      const [vehicleTypeName, vehicleTonnage] = vehicleTypeValue.split("|")

      return {
        vehicle_type: vehicleTypeName,
        vehicle_tonnage: vehicleTonnage ? parseFloat(vehicleTonnage) : null,
        quantity: vehicle.vehicleQuantity,
        target_rate: vehicle.clientExpectedRate,
        material_dimensions_unit: hasDimensions ? vehicle.materialDimensionUnit : null,
        material_dimensions: {
          length: vehicle.length,
          width: vehicle.width,
          height: vehicle.height
        },
        material_weight: vehicle.materialWeight,
        weight_unit: vehicle.weightUnit,
        vehicle_weight_capacity: vehicle.vehicleCapacity,
        min_weight_guarantee: vehicle.minWeightGuarantee,
        required_on_date: formatDateForAPI(vehicle.requiredOn)
      }
    })

    return {
      customer_name: formData.customerName,
      industry_type: industryType,
      from_location: formData.fromLocation,
      to_location: formData.toLocation,
      order_number: formData.orderNo,
      order_date: formatDateForAPI(formData.orderDate),
      no_of_vehicles: totalVehicleCount,
      enquiry_type: formData.enquiryType,
      rate_uom_type: formData.rateUomType,
      key_account_manager: formData.keyAccountManager,
      remarks: formData.remarks,
      vehicle_details: vehicleDetails,
      distance_km: routeData || null // Send the full route data object
    }
  }

  // Form submission
  const onSubmit = async (data) => {
    try {
      console.log("Form data:", data)

      // Transform data to API format
      const apiData = transformFormDataToAPI(data)
      console.log("API data:", apiData)

      // Call the create indent API
      const response = await authAPI.createIndent(apiData)
      console.log("API response:", response)

      // Show success message
      if (response.message) {
        show_success("Enquiry created successfully!");

        // Call success callback to refresh table
        if (onSuccess) {
          onSuccess(response)
        }
      } else {
        show_success("Enquiry created successfully!");

        // Call success callback to refresh table
        if (onSuccess) {
          onSuccess(response)
        }
      }

      onClose()
    } catch (error) {
      console.error("Error submitting form:", error)

      // Show error message
      const errorMessage = error.response?.data?.error || error.message || "Failed to create enquiry"
      show_error(errorMessage)

      throw error // Re-throw to trigger form error handling
    }
  }

  // Handle form submission with error handling
  const handleFormSubmit = async (data) => {
    try {
      await onSubmit(data)
    } catch (error) {
      // If there are validation errors, scroll to first error
      if (Object.keys(errors).length > 0) {
        setTimeout(() => {
          scrollToFirstError()
        }, 100)
      }
    }
  }

  // Handle form submission errors (when validation fails)
  const onError = (errors) => {
    console.log("Form validation errors:", errors)
    // Scroll to first error field
    setTimeout(() => {
      scrollToFirstError()
    }, 100)
  }

  // Add new vehicle
  const addVehicle = () => {
    appendVehicle(getDefaultVehicleValues())
  }

  // Remove vehicle
  const removeVehicleAtIndex = (index) => {
    if (vehicleFields.length > 1) {
      removeVehicle(index)
    }
  }

  // Calculate route distance and time
  const calculateRoute = async (fromCoords, toCoords) => {
    if (!fromCoords || !toCoords) return

    setIsCalculatingRoute(true)
    try {
      const response = await fetch(
        buildGoogleMapsUrl('DISTANCE') +
        `?from_lat=${fromCoords.lat}&from_lng=${fromCoords.lng}&to_lat=${toCoords.lat}&to_lng=${toCoords.lng}`
      )

      if (response.ok) {
        const data = await response.json()
        setRouteData(data)
      } else {
        console.error('Failed to calculate route')
        setRouteData(null)
      }
    } catch (error) {
      console.error('Error calculating route:', error)
      setRouteData(null)
    } finally {
      setIsCalculatingRoute(false)
    }
  }

  // Handle location selection
  const handleFromLocationSelect = (locationData) => {
    setFromLocationData(locationData)
    if (locationData?.coordinates && toLocationData?.coordinates) {
      calculateRoute(locationData.coordinates, toLocationData.coordinates)
    }
  }

  const handleToLocationSelect = (locationData) => {
    setToLocationData(locationData)
    if (locationData?.coordinates && fromLocationData?.coordinates) {
      calculateRoute(fromLocationData.coordinates, locationData.coordinates)
    }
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
            {enquiryInfo && (
              <div className="flex items-center gap-4 text-right">
                {hasFieldAccess('list_enquiry_enquiry_no') && (
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-gray-600">Enquiry No</div>
                    <div className="text-xs font-semibold text-blue-600">{enquiryInfo.enquiryNo}</div>
                  </div>
                )}
                {hasFieldAccess('list_enquiry_status') && (
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-gray-600">Status</div>
                    <div className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full font-medium">
                      {enquiryInfo.status}
                    </div>
                  </div>
                )}
                {hasFieldAccess('list_enquiry_created_by') && (
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-gray-600">Created By</div>
                    <div className="text-xs text-gray-800">{enquiryInfo.createdBy}</div>
                  </div>
                )}
                {hasFieldAccess('list_enquiry_created_on') && (
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-gray-600">Created On</div>
                    <div className="text-xs text-gray-800">{enquiryInfo.createdOn}</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </DrawerHeader>

        <form onSubmit={handleSubmit(handleFormSubmit, onError)} className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Basic Details */}
            <Card className="border-0 shadow-sm bg-gray-50/50">
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-medium flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Basic Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Row 1: Created On, Enquiry Type, Customer Name, Industry Type */}
                <div className="grid grid-cols-1 lg:grid-cols-4 md:grid-cols-2 gap-3">
                  {/* Created On - Only show in new mode */}
                  {!isEditMode && hasFieldAccess('list_enquiry_created_on') && (
                    <div className="space-y-1">
                      <Label>Created On</Label>
                      <div className="flex items-center gap-1 px-2.5 py-1.5 bg-white rounded border">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs">
                          {currentTime.toLocaleDateString('en-GB')} | {currentTime.toLocaleTimeString('en-GB', { hour12: false })}
                        </span>
                      </div>
                    </div>
                  )}
                  {/* Enquiry Type */}
                  {hasFieldAccess('list_enquiry_enquiry_type') && (
                    <div className="space-y-1">
                      <Label >Enquiry Type <span className="text-red-500">*</span></Label>
                      <Controller
                        name="enquiryType"
                        control={control}
                        render={({ field }) => (
                          <RadioGroup
                            value={field.value}
                            onValueChange={(value) => {
                              field.onChange(value);
                              // Trigger validation for clientExpectedRate fields when enquiryType changes
                              setTimeout(() => {
                                vehicleFields.forEach((_, index) => {
                                  trigger(`vehicles.${index}.clientExpectedRate`);
                                });
                              }, 0);
                            }}
                            className="flex gap-4"
                          >
                            {fieldOptions.enquiryType.map((option) => (
                              <div key={option.value} className="flex items-center space-x-1">
                                <RadioGroupItem value={option.value} id={option.value} className="h-3 w-3" />
                                <Label htmlFor={option.value} className="text-xs">{option.label}</Label>
                              </div>
                            ))}
                          </RadioGroup>
                        )}
                      />
                      {errors.enquiryType && (
                        <p className="text-xs text-destructive">{errors.enquiryType.message}</p>
                      )}
                    </div>
                  )}

                  {/* Customer Name */}
                  {hasFieldAccess('list_enquiry_customer_name') && (
                    <div className="space-y-1">
                      <Label htmlFor="customerName" >Customer Name <span className="text-red-500">*</span></Label>
                      <Input
                        id="customerName"
                        {...register('customerName', {
                          onChange: (e) => {
                            e.target.value = capitalizeAllLetters(e.target.value);
                          }
                        })}
                        placeholder="Enter customer name"
                        className={`h-7 text-xs bg-white ${getErrorStyling('customerName')}`}
                      />
                      {errors.customerName && (
                        <p className="text-xs text-destructive">{errors.customerName.message}</p>
                      )}
                    </div>
                  )}

                  {/* Industry Type */}
                  {hasFieldAccess('list_enquiry_industry_type') && (
                    <div className="space-y-1">
                      <Label htmlFor="industryType" >Industry Type <span className="text-red-500">*</span></Label>
                      <Controller
                        name="industryType"
                        control={control}
                        render={({ field }) => (
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger className={`h-7 text-xs bg-white ${getErrorStyling('industryType')}`}>
                              <SelectValue placeholder="Select Industry Type" />
                            </SelectTrigger>
                            <SelectContent>
                              {fieldOptions.industryType.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                      {errors.industryType && (
                        <p className="text-xs text-destructive">{errors.industryType.message}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Industry Type Other Field */}
                {watch('industryType') === 'OTHER' && (
                  <div className="space-y-1">
                    <Label htmlFor="industryTypeOther" >Specify Industry Type <span className="text-red-500">*</span></Label>
                    <Input
                      id="industryTypeOther"
                      {...register('industryTypeOther', {
                        onChange: (e) => {
                          e.target.value = capitalizeAllLetters(e.target.value);
                        }
                      })}
                      placeholder="Enter industry type"
                      className="h-7 text-xs bg-white"
                    />
                    {errors.industryTypeOther && (
                      <p className="text-xs text-destructive">{errors.industryTypeOther.message}</p>
                    )}
                  </div>
                )}

                {/* Row 2: From Location, To Location */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* From Location */}
                  {hasFieldAccess('list_enquiry_locations') && (
                    <LocationAutocomplete
                      label="From Location"
                      value={watch('fromLocation')}
                      onChange={(value) => setValue('fromLocation', value)}
                      onLocationSelect={handleFromLocationSelect}
                      placeholder="Search for pickup location"
                      required={true}
                      error={errors.fromLocation?.message}
                      className=""
                    />
                  )}

                  {/* To Location */}
                  {hasFieldAccess('list_enquiry_locations') && (
                    <LocationAutocomplete
                      label="To Location"
                      value={watch('toLocation')}
                      onChange={(value) => setValue('toLocation', value)}
                      onLocationSelect={handleToLocationSelect}
                      placeholder="Search for delivery location"
                      required={true}
                      error={errors.toLocation?.message}
                      className=""
                    />
                  )}
                </div>

                {/* Route Summary */}
                {(routeData && fromLocationData && toLocationData) || (isEditMode && enquiryData?.distanceInfo) ? (
                  <RouteSummary
                    fromLocation={fromLocationData?.formatted_address || enquiryData?.fromLocation}
                    toLocation={toLocationData?.formatted_address || enquiryData?.toLocation}
                    routeData={routeData || enquiryData?.distanceInfo}
                    className="mt-4"
                  />
                ) : null}

                {/* Row 3: Rate UOM Type */}
                <div className="grid grid-cols-1 lg:grid-cols-4 md:grid-cols-2 gap-3">
                  {/* Rate UOM Type */}
                  {hasFieldAccess('list_enquiry_rate_uom_type') && (
                    <div className="space-y-1">
                      <Label >Rate UOM Type <span className="text-red-500">*</span></Label>
                      <Controller
                        name="rateUomType"
                        control={control}
                        render={({ field }) => (
                          <RadioGroup
                            value={field.value}
                            onValueChange={(value) => {
                              field.onChange(value);
                              // Trigger validation for minWeightGuarantee fields when rateUomType changes
                              setTimeout(() => {
                                vehicleFields.forEach((_, index) => {
                                  trigger(`vehicles.${index}.minWeightGuarantee`);
                                });
                                // Also trigger form-level validation
                                trigger();
                              }, 0);
                            }}
                            className="flex gap-4"
                          >
                            {fieldOptions.rateUomType.map((option) => (
                              <div key={option.value} className="flex items-center space-x-1">
                                <RadioGroupItem value={option.value} id={option.value} className="h-3 w-3" />
                                <Label htmlFor={option.value} className="text-xs">{option.label}</Label>
                              </div>
                            ))}
                          </RadioGroup>
                        )}
                      />
                      {errors.rateUomType && (
                        <p className="text-xs text-destructive">{errors.rateUomType.message}</p>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Vehicle & Material Details */}
            <Card className="border-0 shadow-sm bg-gray-50/50">
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-medium flex items-center gap-2">
                  <Truck className="h-4 w-4" />
                  Vehicle and Material Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {vehicleFields.map((vehicle, vehicleIndex) => (
                  <div key={vehicle.id} className="space-y-3 p-3 border rounded-lg bg-white">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-medium">Vehicle {vehicleIndex + 1}</h4>
                      {vehicleFields.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeVehicleAtIndex(vehicleIndex)}
                          className="h-6 px-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          Remove
                        </Button>
                      )}
                    </div>

                    {/* Vehicle Specifications */}
                    <div className="space-y-2">
                      <h5 className="text-xs font-semibold text-gray-600 uppercase tracking-wide">VEHICLE SPECIFICATIONS</h5>
                      <div className="grid grid-cols-1 lg:grid-cols-4 md:grid-cols-2 gap-3">
                        {/* Vehicle Type */}
                        {hasFieldAccess('list_enquiry_vehicle_type') && (
                          <div className="space-y-1">
                            <Label>Vehicle Type <span className="text-red-500">*</span></Label>
                            <Controller
                              name={`vehicles.${vehicleIndex}.vehicleType`}
                              control={control}
                              render={({ field }) => (
                                <Select value={field.value} onValueChange={field.onChange}>
                                  <SelectTrigger className={`h-7 text-xs bg-white ${getErrorStyling(`vehicles.${vehicleIndex}.vehicleType`)}`}>
                                    <SelectValue placeholder="Select Vehicle Type" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {vehicleTypeLoading ? (
                                      <SelectItem value="" disabled>
                                        Loading vehicle types...
                                      </SelectItem>
                                    ) : vehicleTypeOptions.length > 0 ? (
                                      vehicleTypeOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                          {option.displayText}
                                        </SelectItem>
                                      ))
                                    ) : (
                                      <SelectItem value="" disabled>
                                        No vehicle types available
                                      </SelectItem>
                                    )}
                                  </SelectContent>
                                </Select>
                              )}
                            />
                            {errors.vehicles?.[vehicleIndex]?.vehicleType && (
                              <p className="text-xs text-destructive">{errors.vehicles[vehicleIndex].vehicleType.message}</p>
                            )}
                          </div>
                        )}

                        {/* Vehicle Capacity */}
                        {hasFieldAccess('list_enquiry_vehicle_weight_capacity') && (
                          <div className="space-y-1">
                            <Label>Vehicle Capacity (TON) <span className="text-red-500">*</span></Label>
                            <Input
                              {...register(`vehicles.${vehicleIndex}.vehicleCapacity`, { valueAsNumber: true })}
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder="Enter capacity in ton"
                              className={`h-7 text-xs bg-white ${getErrorStyling(`vehicles.${vehicleIndex}.vehicleCapacity`)}`}
                              onWheel={(e) => e.target.blur()}
                              onKeyDown={(e) => preventNonNumericInput(e, 2)}
                              onChange={(e) => handlePositiveNumberChange(e, 0)}
                            />
                            {errors.vehicles?.[vehicleIndex]?.vehicleCapacity && (
                              <p className="text-xs text-destructive">{errors.vehicles[vehicleIndex].vehicleCapacity.message}</p>
                            )}
                          </div>
                        )}

                        {/* Min Weight Guarantee */}
                        <div className="space-y-1">
                          <Label>
                            Min Weight Guarantee (TON)
                            {watch('rateUomType') === 'PMT' && <span className="text-red-500"> *</span>}
                          </Label>
                          <Input
                            {...register(`vehicles.${vehicleIndex}.minWeightGuarantee`, {
                              valueAsNumber: true,
                              validate: (value) => {
                                const rateUomType = watch('rateUomType');
                                if (rateUomType === 'PMT') {
                                  if (value === null || value === undefined || value === '') {
                                    return 'Min weight guarantee is required for PMT';
                                  }
                                }
                                return true;
                              },
                              onChange: (e) => {
                                handlePositiveNumberChange(e, 0);
                                // Trigger validation for this field
                                setTimeout(() => {
                                  trigger(`vehicles.${vehicleIndex}.minWeightGuarantee`);
                                }, 0);
                              }
                            })}
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="Enter min weight guarantee"
                            className="h-7 text-xs bg-white"
                            onWheel={(e) => e.target.blur()}
                            onKeyDown={(e) => preventNonNumericInput(e, 2)}
                          />
                        </div>

                        {/* Vehicle Quantity */}
                        <div className="space-y-1">
                          <Label>Vehicle Quantity <span className="text-red-500">*</span></Label>
                          <Input
                            {...register(`vehicles.${vehicleIndex}.vehicleQuantity`, { valueAsNumber: true })}
                            type="number"
                            min="1"
                            step="1"
                            placeholder="Enter quantity"
                            className={`h-7 text-xs ${isEditMode ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                            disabled={isEditMode}
                            onWheel={(e) => e.target.blur()}
                            onKeyDown={(e) => preventNonNumericInput(e, 0)}
                            onChange={(e) => handlePositiveNumberChange(e, 1)}
                          />
                          {errors.vehicles?.[vehicleIndex]?.vehicleQuantity && (
                            <p className="text-xs text-destructive">{errors.vehicles[vehicleIndex].vehicleQuantity.message}</p>
                          )}
                        </div>
                      </div>

                      {/* Required On and Client Expected Rate - Side by Side */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {/* Required On */}
                        <div className="space-y-1">
                          <Label>Required On <span className="text-red-500">*</span></Label>
                          <Controller
                            name={`vehicles.${vehicleIndex}.requiredOn`}
                            control={control}
                            render={({ field }) => (
                              <DateTimePicker24h
                                value={field.value}
                                onChange={field.onChange}
                                placeholder="dd/mm/yy hh:mm"
                                className={getErrorStyling(`vehicles.${vehicleIndex}.requiredOn`)}
                              />
                            )}
                          />
                          {errors.vehicles?.[vehicleIndex]?.requiredOn && (
                            <p className="text-xs text-destructive">{errors.vehicles[vehicleIndex].requiredOn.message}</p>
                          )}
                        </div>

                        {/* Client Expected Rate - Only for AD-HOC */}
                        {watch('enquiryType') === 'AD-HOC' && (
                          <div className="space-y-1">
                            <Label>Client Expected Rate (Rs)</Label>
                            <Input
                              {...register(`vehicles.${vehicleIndex}.clientExpectedRate`, { valueAsNumber: true })}
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder="Enter target rate"
                              className="h-7 text-xs bg-white"
                              onWheel={(e) => e.target.blur()}
                              onKeyDown={(e) => preventNonNumericInput(e, 2)}
                              onChange={(e) => handlePositiveNumberChange(e, 0)}
                            />
                            {errors.vehicles?.[vehicleIndex]?.clientExpectedRate && (
                              <p className="text-xs text-destructive">{errors.vehicles[vehicleIndex].clientExpectedRate.message}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Material Specifications */}
                    <div className="space-y-2">
                      <h5 className="text-xs font-semibold text-gray-600 uppercase tracking-wide">MATERIAL SPECIFICATIONS</h5>
                      <div className="grid grid-cols-1 lg:grid-cols-4 md:grid-cols-2 gap-3">
                        {/* Material Weight */}
                        {hasFieldAccess('list_enquiry_material_weight') && (
                          <div className="space-y-1">
                            <Label>Material Weight <span className="text-red-500">*</span></Label>
                            <div className="flex gap-2">
                              <Input
                                {...register(`vehicles.${vehicleIndex}.materialWeight`, { valueAsNumber: true })}
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="Enter weight"
                                className="h-7 text-xs flex-1 bg-white"
                                onWheel={(e) => e.target.blur()}
                                onKeyDown={(e) => preventNonNumericInput(e, 2)}
                                onChange={(e) => handlePositiveNumberChange(e, 0)}
                              />
                              <Controller
                                name={`vehicles.${vehicleIndex}.weightUnit`}
                                control={control}
                                defaultValue="KG"
                                render={({ field }) => (
                                  <Select value={field.value} onValueChange={field.onChange}>
                                    <SelectTrigger className="h-7 w-16 text-xs bg-white">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="KG">KG</SelectItem>
                                      <SelectItem value="TON">TON</SelectItem>
                                    </SelectContent>
                                  </Select>
                                )}
                              />
                            </div>
                            {errors.vehicles?.[vehicleIndex]?.materialWeight && (
                              <p className="text-xs text-destructive">{errors.vehicles[vehicleIndex].materialWeight.message}</p>
                            )}
                          </div>
                        )}

                        {/* Material Dimension Unit */}
                        {hasFieldAccess('list_enquiry_material_dimensions') && (
                          <div className="space-y-1">
                            <Label>Material Dimension Unit</Label>
                            <Controller
                              name={`vehicles.${vehicleIndex}.materialDimensionUnit`}
                              control={control}
                              render={({ field }) => (
                                <RadioGroup
                                  value={field.value}
                                  onValueChange={field.onChange}
                                  className="flex gap-4"
                                >
                                  {fieldOptions.materialDimensionUnit.map((option) => (
                                    <div key={option.value} className="flex items-center space-x-1">
                                      <RadioGroupItem value={option.value} id={`${vehicleIndex}-${option.value}`} className="h-3 w-3" />
                                      <Label htmlFor={`${vehicleIndex}-${option.value}`} className="text-xs">{option.label}</Label>
                                    </div>
                                  ))}
                                </RadioGroup>
                              )}
                            />
                            {errors.vehicles?.[vehicleIndex]?.materialDimensionUnit && (
                              <p className="text-xs text-destructive">{errors.vehicles[vehicleIndex].materialDimensionUnit.message}</p>
                            )}
                          </div>
                        )}

                        {/* Length */}
                        <div className="space-y-1">
                          <Label>Length ({watch(`vehicles.${vehicleIndex}.materialDimensionUnit`) || 'MM'})</Label>
                          <Input
                            {...register(`vehicles.${vehicleIndex}.length`, { valueAsNumber: true })}
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="Enter length"
                            className="h-7 text-xs bg-white"
                            onWheel={(e) => e.target.blur()}
                            onKeyDown={(e) => preventNonNumericInput(e, 2)}
                            onChange={(e) => handlePositiveNumberChange(e, 0)}
                          />
                          {errors.vehicles?.[vehicleIndex]?.length && (
                            <p className="text-xs text-destructive">{errors.vehicles[vehicleIndex].length.message}</p>
                          )}
                        </div>

                        {/* Width */}
                        <div className="space-y-1">
                          <Label>Width ({watch(`vehicles.${vehicleIndex}.materialDimensionUnit`) || 'MM'})</Label>
                          <Input
                            {...register(`vehicles.${vehicleIndex}.width`, { valueAsNumber: true })}
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="Enter width"
                            className="h-7 text-xs bg-white"
                            onWheel={(e) => e.target.blur()}
                            onKeyDown={(e) => preventNonNumericInput(e, 2)}
                            onChange={(e) => handlePositiveNumberChange(e, 0)}
                          />
                          {errors.vehicles?.[vehicleIndex]?.width && (
                            <p className="text-xs text-destructive">{errors.vehicles[vehicleIndex].width.message}</p>
                          )}
                        </div>

                        {/* Height */}
                        <div className="space-y-1">
                          <Label>Height ({watch(`vehicles.${vehicleIndex}.materialDimensionUnit`) || 'MM'})</Label>
                          <Input
                            {...register(`vehicles.${vehicleIndex}.height`, { valueAsNumber: true })}
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="Enter height"
                            className="h-7 text-xs bg-white"
                            onWheel={(e) => e.target.blur()}
                            onKeyDown={(e) => preventNonNumericInput(e, 2)}
                            onChange={(e) => handlePositiveNumberChange(e, 0)}
                          />
                          {errors.vehicles?.[vehicleIndex]?.height && (
                            <p className="text-xs text-destructive">{errors.vehicles[vehicleIndex].height.message}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Add Another Vehicle Button - Only show in new mode */}
                {!isEditMode && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addVehicle}
                    className="w-full sm:w-1/3 sm:w-auto h-8 text-xs px-3"
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Add Another Vehicle
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Order Details */}
            <Card className="border-0 shadow-sm bg-gray-50/50">
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-medium flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  Order Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 lg:grid-cols-4 md:grid-cols-2 gap-3">
                  {/* Order No */}
                  {hasFieldAccess('list_enquiry_order_list') && (
                    <div className="space-y-1">
                      <Label htmlFor="orderNo">Order No</Label>
                      <Input
                        id="orderNo"
                        {...register('orderNo', {
                          onChange: (e) => {
                            e.target.value = capitalizeAllLetters(e.target.value);
                          }
                        })}
                        placeholder="Enter order number"
                        className="h-7 text-xs bg-white"
                      />
                      {errors.orderNo && (
                        <p className="text-xs text-destructive">{errors.orderNo.message}</p>
                      )}
                    </div>
                  )}

                  {/* Order Date */}
                  {hasFieldAccess('list_enquiry_order_list') && (
                    <div className="space-y-1">
                      <Label htmlFor="orderDate">Order Date</Label>
                      <Controller
                        name="orderDate"
                        control={control}
                        render={({ field }) => (
                          <DateTimePicker24h
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="dd/mm/yy hh:mm"
                          />
                        )}
                      />
                      {errors.orderDate && (
                        <p className="text-xs text-destructive">{errors.orderDate.message}</p>
                      )}
                    </div>
                  )}

                  {/* Key Account Manager */}
                  {hasFieldAccess('list_enquiry_key_account_manager') && (
                    <div className="space-y-1">
                      <Label htmlFor="keyAccountManager">Key Account Manager <span className="text-red-500">*</span></Label>
                      <Controller
                        name="keyAccountManager"
                        control={control}
                        render={({ field }) => (
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger className="h-7 text-xs bg-white">
                              <SelectValue placeholder="Select Key Account Manager" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="John Doe">John Doe</SelectItem>
                              <SelectItem value="Jane Smith">Jane Smith</SelectItem>
                              <SelectItem value="Mike Johnson">Mike Johnson</SelectItem>
                              <SelectItem value="Sarah Wilson">Sarah Wilson</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                      {errors.keyAccountManager && (
                        <p className="text-xs text-destructive">{errors.keyAccountManager.message}</p>
                      )}
                    </div>
                  )}

                  {/* Remarks */}
                  {hasFieldAccess('list_enquiry_remarks') && (
                    <div className="space-y-1">
                      <Label htmlFor="remarks">Remarks</Label>
                      <div className="relative">
                        <textarea
                          id="remarks"
                          {...register('remarks', {
                            onChange: (e) => {
                              e.target.value = capitalizeAllLetters(e.target.value);
                            }
                          })}
                          placeholder="Enter remarks"
                          className="w-full h-16 p-2 text-xs bg-white border border-input rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                          maxLength={100}
                        />
                        <div className="absolute bottom-1 right-2 text-xs text-muted-foreground">
                          {watch('remarks')?.length || 0}/100 characters ({100 - (watch('remarks')?.length || 0)} remaining)
                        </div>
                      </div>
                      {errors.remarks && (
                        <p className="text-xs text-destructive">{errors.remarks.message}</p>
                      )}
                    </div>
                  )}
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
                  ? (isEditMode ? "Updating..." : "Saving...")
                  : (isEditMode ? "Update" : "Save")
                }
              </Button>
            </div>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  )
}

export default ListEnquiryForm

