import React from "react"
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  FileText, 
  User, 
  Grid, 
  Calendar, 
  CheckCircle, 
  MapPin, 
  Route, 
  Clock, 
  Truck, 
  Weight, 
  Ruler, 
  Phone, 
  DollarSign, 
  File, 
  User2
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { buildGoogleMapsUrl } from "@/api/googleMapsApi"

const ViewEnquiryDrawer = ({
  isOpen,
  onClose,
  enquiryData = null
}) => {
  const { hasFieldAccess } = useAuth()

  if (!enquiryData) {
    return null
  }

  // Helper function to format coordinates
  const formatCoordinates = (coords) => {
    if (!coords) return "-"
    if (typeof coords === 'string') return coords
    if (coords.lat && coords.lng) return `${coords.lat}, ${coords.lng}`
    return "-"
  }

  // Helper function to get status badge variant
  const getStatusVariant = (status) => {
    switch (status?.toLowerCase()) {
      case "approved": return "default"
      case "pending": return "secondary"
      case "processing": return "outline"
      case "rejected": return "destructive"
      default: return "outline"
    }
  }

  // Helper function to open Google Maps
  const openGoogleMaps = () => {
    if (enquiryData.fromLocation && enquiryData.toLocation) {
      const mapsUrl = buildGoogleMapsUrl('DIRECTIONS', {
        from: enquiryData.fromLocation,
        to: enquiryData.toLocation
      })
      window.open(mapsUrl, '_blank')
    }
  }

  return (
    <Drawer open={isOpen} onOpenChange={onClose}>
      <DrawerContent className="h-screen">
        <DrawerHeader>
          <div className="flex items-center justify-between">
            <div>
              <DrawerTitle className="text-lg font-semibold">View Enquiry Details</DrawerTitle>
              <DrawerDescription className="text-sm text-muted-foreground">
                Complete enquiry information and details
              </DrawerDescription>
            </div>
            {hasFieldAccess('list_enquiry_enquiry_no') && (
              <div className="text-right">
                <div className="text-xs font-medium text-gray-600">Enquiry No</div>
                <div className="text-sm font-semibold text-blue-600">{enquiryData.enquiryNo}</div>
              </div>
            )}
          </div>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Basic Details */}
          <Card className="border-0 shadow-sm bg-gray-50/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Basic Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {hasFieldAccess('list_enquiry_enquiry_no') && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                      <FileText className="h-3 w-3" />
                      Enquiry No
                    </div>
                    <div className="text-sm font-semibold text-blue-600">{enquiryData.enquiryNo || "-"}</div>
                  </div>
                )}

                {hasFieldAccess('list_enquiry_enquiry_type') && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                      <FileText className="h-3 w-3" />
                      Enquiry Type
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {enquiryData.enquiryType || "-"}
                    </Badge>
                  </div>
                )}

                {hasFieldAccess('list_enquiry_customer_name') && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                      <User className="h-3 w-3" />
                      Customer Name
                    </div>
                    <div className="text-sm">{enquiryData.customerName || "-"}</div>
                  </div>
                )}

                {hasFieldAccess('list_enquiry_industry_type') && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                      <Grid className="h-3 w-3" />
                      Industry Type
                    </div>
                    <div className="text-sm">{enquiryData.industryType || "-"}</div>
                  </div>
                )}

                {hasFieldAccess('list_enquiry_created_by') && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                      <User className="h-3 w-3" />
                      Created By
                    </div>
                    <div className="text-sm">{enquiryData.createdBy || "-"}</div>
                  </div>
                )}

                {hasFieldAccess('list_enquiry_created_on') && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                      <Calendar className="h-3 w-3" />
                      Created On
                    </div>
                    <div className="text-sm">{enquiryData.createdOn || "-"}</div>
                  </div>
                )}

                {hasFieldAccess('list_enquiry_status') && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                      <CheckCircle className="h-3 w-3" />
                      Status
                    </div>
                    <Badge variant={getStatusVariant(enquiryData.status)} className="text-xs">
                      {enquiryData.status || "-"}
                    </Badge>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Location Details */}
          <Card className="border-0 shadow-sm bg-gray-50/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Location Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {hasFieldAccess('list_enquiry_locations') && (
                  <>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                        <MapPin className="h-3 w-3 text-red-500" />
                        From Location
                      </div>
                      <div className="text-sm">{enquiryData.fromLocation || "-"}</div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                        <MapPin className="h-3 w-3 text-red-500" />
                        To Location
                      </div>
                      <div className="text-sm">{enquiryData.toLocation || "-"}</div>
                    </div>
                  </>
                )}

                {enquiryData.distanceInfo && (
                  <>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                        <Route className="h-3 w-3 text-blue-500" />
                        Distance
                      </div>
                      <div className="text-sm">
                        {enquiryData.distanceInfo.distance ? 
                          `${enquiryData.distanceInfo.distance} KM` : "-"
                        }
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                        <Clock className="h-3 w-3 text-green-500" />
                        Duration
                      </div>
                      <div className="text-sm">
                        {enquiryData.distanceInfo.duration || "-"}
                      </div>
                    </div>
                  </>
                )}

                {/* Coordinates */}
                <div className="space-y-1">
                  <div className="text-xs font-medium text-gray-600">Coordinates</div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <div className="text-gray-500">From:</div>
                      <div>{formatCoordinates(enquiryData.distanceInfo?.from_coordinates)}</div>
                    </div>
                    <div>
                      <div className="text-gray-500">To:</div>
                      <div>{formatCoordinates(enquiryData.distanceInfo?.to_coordinates)}</div>
                    </div>
                  </div>
                </div>

                {/* Google Maps Button */}
                {enquiryData.fromLocation && enquiryData.toLocation && (
                  <div className="col-span-full flex justify-center mt-4">
                    <Button
                      onClick={openGoogleMaps}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      View Route on Google Maps
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Vehicle & Material Details */}
          <Card className="border-0 shadow-sm bg-gray-50/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Truck className="h-4 w-4" />
                Vehicle & Material Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {hasFieldAccess('list_enquiry_vehicle_type') && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                      <Truck className="h-3 w-3 text-blue-500" />
                      Requested Vehicle Type
                    </div>
                    <div className="text-sm">
                      {enquiryData.vehicleType ? 
                        `${enquiryData.vehicleType} (${enquiryData.vehicleWeightCapacity})` : "-"
                      }
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                    <Truck className="h-3 w-3 text-blue-500" />
                    Assigned Vehicle Type
                  </div>
                  <div className="text-sm">-</div>
                </div>

                {hasFieldAccess('list_enquiry_min_weight_guarantee') && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                      <Weight className="h-3 w-3 text-orange-500" />
                      Min Weight Guarantee
                    </div>
                    <div className="text-sm">{enquiryData.minWeightGuarantee || "-"}</div>
                  </div>
                )}

                {hasFieldAccess('list_enquiry_material_weight') && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                      <Weight className="h-3 w-3 text-green-500" />
                      Material Weight
                    </div>
                    <div className="text-sm">
                      {enquiryData.materialWeight ? 
                        `${enquiryData.materialWeight} ${enquiryData.weightUnit || 'KG'}` : "-"
                      }
                    </div>
                  </div>
                )}

                {hasFieldAccess('list_enquiry_material_dimensions') && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                      <Ruler className="h-3 w-3 text-blue-500" />
                      Material Dimensions (L x W x H)
                    </div>
                    <div className="text-sm">
                      {enquiryData.materialDimensions ? 
                        `${enquiryData.materialDimensions} ${enquiryData.materialDimensionsUnit || 'MM'}` : "-"
                      }
                    </div>
                  </div>
                )}

                {hasFieldAccess('list_enquiry_required_on_date') && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                      <Clock className="h-3 w-3 text-purple-500" />
                      Required On Date
                    </div>
                    <div className="text-sm">{enquiryData.requiredOnDate || "-"}</div>
                  </div>
                )}

                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                    <Truck className="h-3 w-3 text-green-500" />
                    Vehicle Number
                  </div>
                  <div className="text-sm">-</div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                    <Phone className="h-3 w-3 text-purple-500" />
                    Driver Mobile
                  </div>
                  <div className="text-sm">-</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Rate Details */}
          <Card className="border-0 shadow-sm bg-gray-50/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Rate Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {hasFieldAccess('list_enquiry_target_rate') && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                      <DollarSign className="h-3 w-3 text-green-500" />
                      Client Expected Rate
                    </div>
                    <div className="text-sm">
                      {enquiryData.targetRate ? 
                        `₹${enquiryData.targetRate.toLocaleString()}` : "-"
                      }
                    </div>
                  </div>
                )}

                {hasFieldAccess('list_enquiry_rate_uom_type') && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                      <DollarSign className="h-3 w-3 text-green-500" />
                      Rate UOM Type
                    </div>
                    <div className="text-sm">{enquiryData.rateUomType || "-"}</div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Order Details */}
          <Card className="border-0 shadow-sm bg-gray-50/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <File className="h-4 w-4" />
                Order Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {hasFieldAccess('list_enquiry_order_list') && (
                  <>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                        <File className="h-3 w-3 text-blue-500" />
                        Order Number
                      </div>
                      <div className="text-sm">{enquiryData.orderNumber || "-"}</div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                        <Calendar className="h-3 w-3" />
                        Order Date
                      </div>
                      <div className="text-sm">{enquiryData.orderDate || "-"}</div>
                    </div>
                  </>
                )}

                {hasFieldAccess('list_enquiry_key_account_manager') && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                      <User2 className="h-3 w-3 text-blue-500" />
                      Key Account Manager
                    </div>
                    <div className="text-sm">{enquiryData.keyAccountManager || "-"}</div>
                  </div>
                )}

                {hasFieldAccess('list_enquiry_remarks') && (
                  <div className="space-y-1 col-span-full">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                      <File className="h-3 w-3" />
                      Remarks
                    </div>
                    <div className="text-sm bg-white p-2 rounded border min-h-[60px]">
                      {enquiryData.remarks || "-"}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <DrawerFooter className="border-t bg-background">
          <div className="flex justify-end">
            <DrawerClose asChild>
              <Button
                className="h-9 px-4 text-sm"
              >
                Close
              </Button>
            </DrawerClose>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

export default ViewEnquiryDrawer
