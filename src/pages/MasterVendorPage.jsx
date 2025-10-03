import React, { useState, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DataTable } from "@/components/ui/data-table"
import { Loader2, AlertCircle, Plus, ArrowLeft, RefreshCw } from "lucide-react"
import { useMasterVendorColumns, useMasterVendorColumnVisibility, useMasterVendorData } from "@/components/tables/masterVendor"
import MasterVendorForm from "@/components/forms/MasterVendorForm"
import DeleteConfirmationDialog from "@/components/ui/DeleteConfirmationDialog"
import { use_toast } from "@/hooks/useToast"
import { authAPI } from "@/api/auth"

const MasterVendorPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  
  // Toast hook
  const { show_success, show_error } = use_toast()
  
  // Form state management
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [drawerMode, setDrawerMode] = useState("new") // "new" or "edit"
  const [selectedMasterVendor, setSelectedMasterVendor] = useState(null)
  
  // Delete state management
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [masterVendorToDelete, setMasterVendorToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Form handlers
  const handleNewMasterVendor = () => {
    setDrawerMode("new")
    setSelectedMasterVendor(null)
    setIsDrawerOpen(true)
  }

  const handleEditMasterVendor = (masterVendor) => {
    setDrawerMode("edit")
    setSelectedMasterVendor(masterVendor)
    setIsDrawerOpen(true)
  }

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false)
    setSelectedMasterVendor(null)
  }

  const handleFormSuccess = (response) => {
    console.log('Form success - refreshing data');
    // Refresh the master vendor data
    if (refetchMasterVendorData) {
      refetchMasterVendorData()
    }
    handleCloseDrawer()
  }

  // Delete handlers
  const handleDeleteMasterVendor = (masterVendor) => {
    setMasterVendorToDelete(masterVendor)
    setIsDeleteDialogOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!masterVendorToDelete) return

    setIsDeleting(true)
    try {
      const response = await authAPI.deleteMasterVendor(masterVendorToDelete.id)
      console.log('Delete response:', response)
      
      // Show success message
      if (response.message) {
        show_success('Master vendor deleted successfully!')
      } else {
        show_success('Master vendor deleted successfully!')
      }
      
      // Refresh the data
      console.log('Delete success - refreshing data');
      if (refetchMasterVendorData) {
        refetchMasterVendorData()
      }
      
      // Close dialog
      setIsDeleteDialogOpen(false)
      setMasterVendorToDelete(null)
    } catch (error) {
      console.error('Error deleting master vendor:', error)
      
      // Show error message
      const errorMessage = error.response?.data?.error || error.message || 'Failed to delete master vendor'
      show_error(errorMessage)
    } finally {
      setIsDeleting(false)
    }
  }

  const handleCancelDelete = () => {
    setIsDeleteDialogOpen(false)
    setMasterVendorToDelete(null)
  }

  // Master vendor data hooks
  const masterVendorColumns = useMasterVendorColumns(handleEditMasterVendor, handleDeleteMasterVendor)
  const masterVendorColumnVisibility = useMasterVendorColumnVisibility()
  
  // Load master vendor data
  const { 
    masterVendorData, 
    loading: masterVendorLoading, 
    error: masterVendorError, 
    refetch: refetchMasterVendorData 
  } = useMasterVendorData(true)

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
              <h1 className="text-3xl font-bold text-foreground mb-2">Master Vendor Management</h1>
              <p className="text-muted-foreground">Manage master vendors and their information</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Master Vendor Details</h2>
            <div className="flex items-center space-x-2">
              <Button
                onClick={handleNewMasterVendor}
                size="sm"
                className="bg-primary hover:bg-primary/90"
              >
                <Plus className="h-4 w-4 mr-2" />
                New
              </Button>
              <Button
                onClick={() => {
                  console.log('Refresh button clicked');
                  refetchMasterVendorData();
                }}
                variant="outline"
                size="sm"
                disabled={masterVendorLoading}
              >
                {masterVendorLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <RefreshCw className="h-4 w-4 mr-2" />
                )}
                Refresh
              </Button>
              <Badge variant="outline" className="text-sm">
                {masterVendorLoading 
                  ? "Loading..." 
                  : masterVendorData?.length || 0
                } records
              </Badge>
            </div>
          </div>
          
          <Card>
            <CardContent className="p-6">
              {masterVendorLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-6 w-6 animate-spin" />
                    <span>Loading master vendor data...</span>
                  </div>
                </div>
              ) : masterVendorError ? (
                <div className="flex flex-col items-center justify-center py-8 space-y-4">
                  <div className="flex items-center space-x-2 text-destructive">
                    <AlertCircle className="h-6 w-6" />
                    <span>Error loading master vendor data</span>
                  </div>
                  <p className="text-sm text-muted-foreground text-center">
                    {masterVendorError}
                  </p>
                  <Button onClick={refetchMasterVendorData} variant="outline" size="sm">
                    Try Again
                  </Button>
                </div>
              ) : (
                <DataTable
                  columns={masterVendorColumns}
                  data={masterVendorData || []}
                  enableGlobalSearch={true}
                  enableColumnSearch={true}
                  globalSearchPlaceholder="Search all master vendor data..."
                  showColumnToggle={true}
                  showPagination={true}
                  showRowSelection={true}
                  initialColumnVisibility={masterVendorColumnVisibility}
                  enableExport={true}
                  exportFilename="master-vendor-data"
                  maxHeight="600px"
                  rowsPerPageOptions={[10, 20, 50, 100]}
                  defaultPageSize={20}
                />
              )}
            </CardContent>
          </Card>
        </div>

        {/* Master Vendor Form Drawer */}
        <MasterVendorForm
          isOpen={isDrawerOpen}
          onClose={handleCloseDrawer}
          mode={drawerMode}
          masterVendorData={selectedMasterVendor}
          onSuccess={handleFormSuccess}
        />

        {/* Delete Confirmation Dialog */}
        <DeleteConfirmationDialog
          isOpen={isDeleteDialogOpen}
          onClose={handleCancelDelete}
          onConfirm={handleConfirmDelete}
          title="Delete Master Vendor"
          description="Are you sure you want to delete this master vendor? This action cannot be undone."
          itemName={masterVendorToDelete?.vendorCompanyName}
          isLoading={isDeleting}
          confirmText="Delete Master Vendor"
          cancelText="Cancel"
        />
      </div>
    </div>
  )
}

export default MasterVendorPage
