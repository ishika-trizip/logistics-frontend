import React, { useState, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DataTable } from "@/components/ui/data-table"
import { Loader2, AlertCircle, Plus, ArrowLeft, RefreshCw } from "lucide-react"
import { useVehicleTypeColumns, useVehicleTypeColumnVisibility, useVehicleTypeData } from "@/components/tables/vehicleType"
import VehicleTypeForm from "@/components/forms/VehicleTypeForm"
import DeleteConfirmationDialog from "@/components/ui/DeleteConfirmationDialog"
import { use_toast } from "@/hooks/useToast"
import { authAPI } from "@/api/auth"

const VehicleTypePage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  
  // Toast hook
  const { show_success, show_error } = use_toast()
  
  // Form state management
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [drawerMode, setDrawerMode] = useState("new") // "new" or "edit"
  const [selectedVehicleType, setSelectedVehicleType] = useState(null)
  
  // Delete state management
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [vehicleTypeToDelete, setVehicleTypeToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Form handlers
  const handleNewVehicleType = () => {
    setDrawerMode("new")
    setSelectedVehicleType(null)
    setIsDrawerOpen(true)
  }

  const handleEditVehicleType = (vehicleType) => {
    setDrawerMode("edit")
    setSelectedVehicleType(vehicleType)
    setIsDrawerOpen(true)
  }

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false)
    setSelectedVehicleType(null)
  }

  const handleFormSuccess = (response) => {
    console.log('Form success - refreshing data');
    // Refresh the vehicle type data
    if (refetchVehicleTypeData) {
      refetchVehicleTypeData()
    }
    handleCloseDrawer()
  }

  // Delete handlers
  const handleDeleteVehicleType = (vehicleType) => {
    setVehicleTypeToDelete(vehicleType)
    setIsDeleteDialogOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!vehicleTypeToDelete) return

    setIsDeleting(true)
    try {
      const response = await authAPI.deleteVehicleType(vehicleTypeToDelete.id)
      console.log('Delete response:', response)
      
      // Show success message
      if (response.message) {
        show_success('Vehicle type deleted successfully!')
      } else {
        show_success('Vehicle type deleted successfully!')
      }
      
      // Refresh the data
      console.log('Delete success - refreshing data');
      if (refetchVehicleTypeData) {
        refetchVehicleTypeData()
      }
      
      // Close dialog
      setIsDeleteDialogOpen(false)
      setVehicleTypeToDelete(null)
    } catch (error) {
      console.error('Error deleting vehicle type:', error)
      
      // Show error message
      const errorMessage = error.response?.data?.error || error.message || 'Failed to delete vehicle type'
      show_error(errorMessage)
    } finally {
      setIsDeleting(false)
    }
  }

  const handleCancelDelete = () => {
    setIsDeleteDialogOpen(false)
    setVehicleTypeToDelete(null)
  }

  // Vehicle type data hooks
  const vehicleTypeColumns = useVehicleTypeColumns(handleEditVehicleType, handleDeleteVehicleType)
  const vehicleTypeColumnVisibility = useVehicleTypeColumnVisibility()
  
  // Load vehicle type data
  const { 
    vehicleTypeData, 
    loading: vehicleTypeLoading, 
    error: vehicleTypeError, 
    refetch: refetchVehicleTypeData 
  } = useVehicleTypeData(true)

  // Handle back navigation
  const handleBackToDashboard = () => {
    navigate('/mastersDashboard')
  }

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleBackToDashboard}
              className="h-8"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Masters
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Vehicle Type Management</h1>
              <p className="text-muted-foreground">Manage vehicle types and their specifications</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Vehicle Type Details</h2>
            <div className="flex items-center space-x-2">
              <Button
                onClick={handleNewVehicleType}
                size="sm"
                className="bg-primary hover:bg-primary/90"
              >
                <Plus className="h-4 w-4 mr-2" />
                New
              </Button>
              <Button
                onClick={() => {
                  console.log('Refresh button clicked');
                  refetchVehicleTypeData();
                }}
                variant="outline"
                size="sm"
                disabled={vehicleTypeLoading}
              >
                {vehicleTypeLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <RefreshCw className="h-4 w-4 mr-2" />
                )}
                Refresh
              </Button>
              <Badge variant="outline" className="text-sm">
                {vehicleTypeLoading 
                  ? "Loading..." 
                  : vehicleTypeData?.length || 0
                } records
              </Badge>
            </div>
          </div>
          
          <Card>
            <CardContent className="p-6">
              {vehicleTypeLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-6 w-6 animate-spin" />
                    <span>Loading vehicle type data...</span>
                  </div>
                </div>
              ) : vehicleTypeError ? (
                <div className="flex flex-col items-center justify-center py-8 space-y-4">
                  <div className="flex items-center space-x-2 text-destructive">
                    <AlertCircle className="h-6 w-6" />
                    <span>Error loading vehicle type data</span>
                  </div>
                  <p className="text-sm text-muted-foreground text-center">
                    {vehicleTypeError}
                  </p>
                  <Button onClick={refetchVehicleTypeData} variant="outline" size="sm">
                    Try Again
                  </Button>
                </div>
              ) : (
                <DataTable
                  columns={vehicleTypeColumns}
                  data={vehicleTypeData || []}
                  enableGlobalSearch={true}
                  enableColumnSearch={true}
                  globalSearchPlaceholder="Search all vehicle type data..."
                  showColumnToggle={true}
                  showPagination={true}
                  showRowSelection={true}
                  initialColumnVisibility={vehicleTypeColumnVisibility}
                  enableExport={true}
                  exportFilename="vehicle-type-data"
                  maxHeight="600px"
                  rowsPerPageOptions={[10, 20, 50, 100]}
                  defaultPageSize={20}
                />
              )}
            </CardContent>
          </Card>
        </div>

        {/* Vehicle Type Form Drawer */}
        <VehicleTypeForm
          isOpen={isDrawerOpen}
          onClose={handleCloseDrawer}
          mode={drawerMode}
          vehicleTypeData={selectedVehicleType}
          onSuccess={handleFormSuccess}
        />

        {/* Delete Confirmation Dialog */}
        <DeleteConfirmationDialog
          isOpen={isDeleteDialogOpen}
          onClose={handleCancelDelete}
          onConfirm={handleConfirmDelete}
          title="Delete Vehicle Type"
          description="Are you sure you want to delete this vehicle type? This action cannot be undone."
          itemName={vehicleTypeToDelete?.vehicleTypeName}
          isLoading={isDeleting}
          confirmText="Delete Vehicle Type"
          cancelText="Cancel"
        />
      </div>
    </div>
  )
}

export default VehicleTypePage
