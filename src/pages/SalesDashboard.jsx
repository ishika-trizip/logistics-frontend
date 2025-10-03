import { useState, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DataTable } from "@/components/ui/data-table"
import { List, FileText, CheckCircle, Users, TrendingUp, Package, Truck, Loader2, AlertCircle, Plus } from "lucide-react"
import ListEnquiryForm from "@/components/forms/ListEnquiryForm"
import ViewEnquiryDrawer from "@/components/forms/ViewEnquiryDrawer"
import DeleteEnquiryDialog from "@/components/ui/DeleteEnquiryDialog"
import { authAPI } from "@/api/auth"
import { use_toast } from "@/hooks/useToast"
import {
  rateConfirmationColumns,
  orderConfirmationColumns,
  rateConfirmationData,
  orderConfirmationData
} from "@/components/tables/sales-tables"
import { useEnquiryColumns, useEnquiryColumnVisibility, useEnquiryData } from "@/components/tables/listEnquiry"

// Card configuration mapping
const cardConfig = {
  list_enquiry: {
    title: "List Enquiry",
    description: "View and manage customer enquiries",
    icon: List,
    color: "bg-blue-500",
    route: "/listEnquiry"
  },
  rate_confirmation: {
    title: "Rate Confirmation", 
    description: "Confirm rates for shipments",
    icon: FileText,
    color: "bg-green-500",
    route: "/rateConfirmation"
  },
  order_confirmation: {
    title: "Order Confirmation",
    description: "Process and confirm orders",
    icon: CheckCircle,
    color: "bg-purple-500",
    route: "/orderConfirmation"
  }
}

// Table configuration for each card
const tableConfig = {
  rate_confirmation: {
    columns: rateConfirmationColumns,
    data: rateConfirmationData,
    searchKey: "route",
    searchPlaceholder: "Search routes...",
    title: "Rate Confirmation Details"
  },
  order_confirmation: {
    columns: orderConfirmationColumns,
    data: orderConfirmationData,
    searchKey: "customerName",
    searchPlaceholder: "Search customers...",
    title: "Order Confirmation Details"
  }
}

export function SalesDashboard() {
  const navigate = useNavigate()
  const location = useLocation()
  const { getPagesForCategory, hasPageAccess } = useAuth()
  
  // Get available pages for sales dashboard
  const availablePages = getPagesForCategory('sales_dashboard')
  
  // Get current active card from URL
  const getActiveCardFromUrl = () => {
    const path = location.pathname
    for (const [pageId, config] of Object.entries(cardConfig)) {
      if (path === config.route) {
        return pageId
      }
    }
    return availablePages[0] // Default to first available page
  }
  
  const [activeCard, setActiveCard] = useState(getActiveCardFromUrl())
  
  // Drawer state management
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [isViewDrawerOpen, setIsViewDrawerOpen] = useState(false)
  const [drawerMode, setDrawerMode] = useState("new") // "new" or "edit"
  const [selectedEnquiry, setSelectedEnquiry] = useState(null)
  
  // Delete dialog state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [enquiryToDelete, setEnquiryToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  
  // Toast hook
  const { show_success, show_error } = use_toast()

  // Update active card when URL changes
  useEffect(() => {
    setActiveCard(getActiveCardFromUrl())
  }, [location.pathname])

  // Handle drawer actions
  const handleNewEnquiry = () => {
    setDrawerMode("new")
    setSelectedEnquiry(null)
    setIsDrawerOpen(true)
  }

  const handleEditEnquiry = (enquiry) => {
    setDrawerMode("edit")
    setSelectedEnquiry(enquiry)
    setIsDrawerOpen(true)
  }

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false)
    setSelectedEnquiry(null)
  }

  const handleViewEnquiry = (enquiry) => {
    setSelectedEnquiry(enquiry)
    setIsViewDrawerOpen(true)
  }

  const handleCloseViewDrawer = () => {
    setIsViewDrawerOpen(false)
    setSelectedEnquiry(null)
  }

  // Delete functions
  const handleDeleteEnquiry = (enquiry) => {
    setEnquiryToDelete(enquiry)
    setIsDeleteDialogOpen(true)
  }

  const confirmDelete = async (deletionType) => {
    if (!enquiryToDelete) return

    setIsDeleting(true)
    try {
      const enquiryNo = enquiryToDelete.enquiryNo || enquiryToDelete.enquiryId
      const response = await authAPI.deleteIndent(enquiryNo, deletionType)
      
      show_success(response.message || 'Enquiry deleted successfully!')
      refetchEnquiryData() // Refresh the data
      setIsDeleteDialogOpen(false)
      setEnquiryToDelete(null)
    } catch (error) {
      console.error('Error deleting enquiry:', error)
      const errorMessage = error.response?.data?.error || error.message || 'Failed to delete enquiry'
      show_error(errorMessage)
    } finally {
      setIsDeleting(false)
    }
  }

  const cancelDelete = () => {
    setIsDeleteDialogOpen(false)
    setEnquiryToDelete(null)
  }

  // Get enquiry columns with RBAC filtering
  const enquiryColumns = useEnquiryColumns(handleEditEnquiry, handleDeleteEnquiry, handleViewEnquiry)
  const enquiryColumnVisibility = useEnquiryColumnVisibility()
  
  // Get enquiry data from API
  const { enquiryData, loading: enquiryLoading, error: enquiryError, refetch: refetchEnquiryData } = useEnquiryData()

  // Handle card click
  const handleCardClick = (pageId) => {
    if (hasPageAccess(pageId)) {
      const config = cardConfig[pageId]
      setActiveCard(pageId)
      navigate(config.route)
    }
  }

  // If user doesn't have access to any sales dashboard pages, show unauthorized
  if (availablePages.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4 p-8">
          <div className="text-6xl">🚫</div>
          <h1 className="text-2xl font-bold text-foreground">Unauthorized Access</h1>
          <p className="text-muted-foreground">
            You don't have permission to access the Sales Dashboard.
          </p>
          <Button onClick={() => navigate('/dashboard')}>
            Go to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        {/* <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Sales Dashboard</h1>
          <p className="text-muted-foreground">Manage sales operations and enquiries</p>
        </div> */}

         {/* Cards Grid */}
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {availablePages.map((pageId) => {
             const config = cardConfig[pageId]
             
             // Skip if config doesn't exist for this pageId
             if (!config) {
               console.warn(`No card configuration found for pageId: ${pageId}`)
               return null
             }
             
             const isActive = activeCard === pageId
            
            return (
              <Card 
                key={pageId}
                className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                  isActive 
                    ? 'ring-2 ring-primary shadow-lg' 
                    : 'hover:shadow-md'
                }`}
                onClick={() => handleCardClick(pageId)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className={`p-3 rounded-lg ${config.color} text-white`}>
                      <config.icon className="h-6 w-6" />
                    </div>
                    {isActive && (
                      <Badge variant="default" className="bg-primary">
                        Active
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-lg">{config.title}</CardTitle>
                  <CardDescription>{config.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Click to view details</span>
                    <Button variant="ghost" size="sm">
                      View →
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Active Card Table */}
        {activeCard && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">
                {activeCard === 'list_enquiry' 
                  ? "List Enquiry Details" 
                  : tableConfig[activeCard]?.title
                }
              </h2>
              <div className="flex items-center space-x-2">
                {activeCard === 'list_enquiry' && (
                  <>
                    <Button
                      onClick={handleNewEnquiry}
                      size="sm"
                      className="bg-primary hover:bg-primary/90"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      New
                    </Button>
                    <Button
                      onClick={refetchEnquiryData}
                      variant="outline"
                      size="sm"
                      disabled={enquiryLoading}
                    >
                      {enquiryLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : null}
                      Refresh
                    </Button>
                  </>
                )}
                <Badge variant="outline" className="text-sm">
                  {activeCard === 'list_enquiry' 
                    ? enquiryLoading 
                      ? "Loading..." 
                      : enquiryData.length
                    : tableConfig[activeCard]?.data.length || 0
                  } records
                </Badge>
              </div>
            </div>
            
            <Card>
              <CardContent className="p-6">
                {activeCard === 'list_enquiry' ? (
                  enquiryLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="flex items-center space-x-2">
                        <Loader2 className="h-6 w-6 animate-spin" />
                        <span>Loading enquiry data...</span>
                      </div>
                    </div>
                  ) : enquiryError ? (
                    <div className="flex flex-col items-center justify-center py-8 space-y-4">
                      <div className="flex items-center space-x-2 text-destructive">
                        <AlertCircle className="h-6 w-6" />
                        <span>Error loading enquiry data</span>
                      </div>
                      <p className="text-sm text-muted-foreground text-center">
                        {enquiryError}
                      </p>
                      <Button onClick={refetchEnquiryData} variant="outline" size="sm">
                        Try Again
                      </Button>
                    </div>
                  ) : (
                    <DataTable
                      columns={enquiryColumns}
                      data={enquiryData}
                      enableGlobalSearch={true}
                      enableColumnSearch={true}
                      globalSearchPlaceholder="Search all enquiry data..."
                      showColumnToggle={true}
                      showPagination={true}
                      showRowSelection={true}
                      initialColumnVisibility={enquiryColumnVisibility}
                      enableExport={true}
                      exportFilename="enquiry-data"
                      maxHeight="600px"
                      rowsPerPageOptions={[10, 20, 50, 100]}
                      defaultPageSize={20}
                    />
                  )
                ) : tableConfig[activeCard] ? (
                  <DataTable
                    columns={tableConfig[activeCard].columns}
                    data={tableConfig[activeCard].data}
                    enableGlobalSearch={true}
                    enableColumnSearch={true}
                    globalSearchPlaceholder={`Search all ${tableConfig[activeCard].title.toLowerCase()}...`}
                    showColumnToggle={true}
                    showPagination={true}
                    showRowSelection={true}
                    enableExport={true}
                    exportFilename={tableConfig[activeCard].title.toLowerCase().replace(/\s+/g, '-')}
                    maxHeight="600px"
                    rowsPerPageOptions={[10, 20, 50, 100]}
                    defaultPageSize={20}
                  />
                ) : null}
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Enquiry Form Drawer */}
      <ListEnquiryForm
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        mode={drawerMode}
        enquiryData={selectedEnquiry}
        onSuccess={refetchEnquiryData}
      />

      {/* View Enquiry Drawer */}
      <ViewEnquiryDrawer
        isOpen={isViewDrawerOpen}
        onClose={handleCloseViewDrawer}
        enquiryData={selectedEnquiry}
      />

      {/* Delete Enquiry Dialog */}
      <DeleteEnquiryDialog
        isOpen={isDeleteDialogOpen}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        enquiryNo={enquiryToDelete?.enquiryNo || enquiryToDelete?.enquiryId}
        relatedCount={3} // You can calculate this from your data
        isLoading={isDeleting}
      />
    </div>
  )
}