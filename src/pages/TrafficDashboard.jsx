import { useState, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DataTable } from "@/components/ui/data-table"
import { Search, Truck, FileText, Package, MapPin, Clock, Loader2, AlertCircle, Plus } from "lucide-react"
import ViewEnquiryDrawer from "@/components/forms/ViewEnquiryDrawer"
import VehicleSourcingForm from "@/components/forms/VehicleSourcingForm"
import { useVehicleSourcingColumns, useVehicleSourcingColumnVisibility, useVehicleSourcingData } from "@/components/tables/vehicleSourcing"

// Card configuration mapping
const cardConfig = {
  vehicle_sourcing: {
    title: "Vehicle Sourcing",
    description: "Find and assign vehicles for shipments",
    icon: Search,
    color: "bg-blue-500",
    route: "/vehicleSourcing"
  },
  vehicle_assignment: {
    title: "Vehicle Assignment", 
    description: "Assign vehicles to specific routes",
    icon: Truck,
    color: "bg-green-500",
    route: "/vehicleAssignment"
  },
  loading_memo: {
    title: "Loading Memo",
    description: "Generate and manage loading memos",
    icon: FileText,
    color: "bg-purple-500",
    route: "/loadingMemo"
  }
}

// Table configuration for each card
const tableConfig = {
  vehicle_assignment: {
    headers: ["Assignment ID", "Vehicle", "Route", "Driver", "Start Date", "Status"],
    rows: [
      ["ASG001", "VH001", "Mumbai-Delhi", "John Doe", "2024-01-15", "Active"],
      ["ASG002", "VH002", "Delhi-Bangalore", "Jane Smith", "2024-01-16", "Completed"],
      ["ASG003", "VH003", "Bangalore-Chennai", "Mike Johnson", "2024-01-17", "Pending"]
    ]
  },
  loading_memo: {
    headers: ["Memo ID", "Vehicle", "Items", "Weight", "Date", "Status"],
    rows: [
      ["LM001", "VH001", "Electronics", "8.5 Tons", "2024-01-15", "Loaded"],
      ["LM002", "VH002", "Textiles", "1.8 Tons", "2024-01-16", "In Transit"],
      ["LM003", "VH003", "Machinery", "12 Tons", "2024-01-17", "Ready"]
    ]
  }
}

export function TrafficDashboard() {
  const navigate = useNavigate()
  const location = useLocation()
  const { getPagesForCategory, hasPageAccess } = useAuth()
  
  // Get available pages for traffic dashboard
  const availablePages = getPagesForCategory('traffic_dashboard')
  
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
  const [isViewDrawerOpen, setIsViewDrawerOpen] = useState(false)
  const [selectedEnquiry, setSelectedEnquiry] = useState(null)
  
  // Vehicle sourcing form state management
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formMode, setFormMode] = useState("edit")
  const [selectedVehicleSourcing, setSelectedVehicleSourcing] = useState(null)
  
  // Status filter for vehicle sourcing
  const [statusFilter, setStatusFilter] = useState("all") // "all", "pending", "completed"

  // Update active card when URL changes
  useEffect(() => {
    setActiveCard(getActiveCardFromUrl())
  }, [location.pathname])

  // Handle drawer actions
  const handleViewEnquiry = (enquiry) => {
    setSelectedEnquiry(enquiry)
    setIsViewDrawerOpen(true)
  }

  const handleCloseViewDrawer = () => {
    setIsViewDrawerOpen(false)
    setSelectedEnquiry(null)
  }

  // Vehicle sourcing form handlers
  const handleEditVehicleSourcing = (vehicleSourcingData) => {
    setFormMode("edit")
    setSelectedVehicleSourcing(vehicleSourcingData)
    setIsFormOpen(true)
  }

  const handleCloseForm = () => {
    setIsFormOpen(false)
    setSelectedVehicleSourcing(null)
  }

  const handleFormSuccess = () => {
    // Refresh the vehicle sourcing data
    refetchVehicleSourcingData()
  }

  // Handle card click
  const handleCardClick = (pageId) => {
    if (hasPageAccess(pageId)) {
      const config = cardConfig[pageId]
      setActiveCard(pageId)
      navigate(config.route)
    }
  }

  // Get vehicle sourcing columns with RBAC filtering
  const vehicleSourcingColumns = useVehicleSourcingColumns(handleEditVehicleSourcing, null, handleViewEnquiry)
  const vehicleSourcingColumnVisibility = useVehicleSourcingColumnVisibility()
  
  // Get vehicle sourcing data from API
  const { vehicleSourcingData, loading: vehicleSourcingLoading, error: vehicleSourcingError, refetch: refetchVehicleSourcingData } = useVehicleSourcingData(statusFilter)

  // If user doesn't have access to any traffic dashboard pages, show unauthorized
  if (availablePages.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4 p-8">
          <div className="text-6xl">🚫</div>
          <h1 className="text-2xl font-bold text-foreground">Unauthorized Access</h1>
          <p className="text-muted-foreground">
            You don't have permission to access the Traffic Dashboard.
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
          <h1 className="text-3xl font-bold text-foreground mb-2">Traffic Dashboard</h1>
          <p className="text-muted-foreground">Manage vehicle operations and logistics</p>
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
                {activeCard === 'vehicle_sourcing' 
                  ? "Vehicle Sourcing Details" 
                  : `${cardConfig[activeCard]?.title} Details`
                }
              </h2>
              <div className="flex items-center space-x-2">
                {activeCard === 'vehicle_sourcing' && (
                  <>
                    <div className="flex items-center space-x-2">
                      <label className="text-sm font-medium">Filter:</label>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-3 py-1 border rounded-md text-sm"
                      >
                        <option value="all">All</option>
                        <option value="pending">Pending</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>
                    <Button
                      onClick={refetchVehicleSourcingData}
                      variant="outline"
                      size="sm"
                      disabled={vehicleSourcingLoading}
                    >
                      {vehicleSourcingLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : null}
                      Refresh
                    </Button>
                  </>
                )}
                <Badge variant="outline" className="text-sm">
                  {activeCard === 'vehicle_sourcing' 
                    ? vehicleSourcingLoading 
                      ? "Loading..." 
                      : vehicleSourcingData.length
                    : tableConfig[activeCard]?.rows.length || 0
                  } records
                </Badge>
              </div>
            </div>
            
            <Card>
              <CardContent className="p-6">
                {activeCard === 'vehicle_sourcing' ? (
                  vehicleSourcingLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="flex items-center space-x-2">
                        <Loader2 className="h-6 w-6 animate-spin" />
                        <span>Loading vehicle sourcing data...</span>
                      </div>
                    </div>
                  ) : vehicleSourcingError ? (
                    <div className="flex flex-col items-center justify-center py-8 space-y-4">
                      <div className="flex items-center space-x-2 text-destructive">
                        <AlertCircle className="h-6 w-6" />
                        <span>Error loading vehicle sourcing data</span>
                      </div>
                      <p className="text-sm text-muted-foreground text-center">
                        {vehicleSourcingError}
                      </p>
                      <Button onClick={refetchVehicleSourcingData} variant="outline" size="sm">
                        Try Again
                      </Button>
                    </div>
                  ) : (
                    <DataTable
                      columns={vehicleSourcingColumns}
                      data={vehicleSourcingData}
                      enableGlobalSearch={true}
                      enableColumnSearch={true}
                      globalSearchPlaceholder="Search all vehicle sourcing data..."
                      showColumnToggle={true}
                      showPagination={true}
                      showRowSelection={true}
                      initialColumnVisibility={vehicleSourcingColumnVisibility}
                      enableExport={true}
                      exportFilename="vehicle-sourcing-data"
                      maxHeight="600px"
                      rowsPerPageOptions={[10, 20, 50, 100]}
                      defaultPageSize={20}
                    />
                  )
                ) : tableConfig[activeCard] ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="border-b bg-muted/50">
                        <tr>
                          {tableConfig[activeCard]?.headers.map((header, index) => (
                            <th key={index} className="px-6 py-3 text-left text-sm font-medium text-muted-foreground">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {tableConfig[activeCard]?.rows.map((row, rowIndex) => (
                          <tr key={rowIndex} className="hover:bg-muted/50">
                            {row.map((cell, cellIndex) => (
                              <td key={cellIndex} className="px-6 py-4 text-sm">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* View Enquiry Drawer */}
      <ViewEnquiryDrawer
        isOpen={isViewDrawerOpen}
        onClose={handleCloseViewDrawer}
        enquiryData={selectedEnquiry}
      />

      {/* Vehicle Sourcing Form */}
      <VehicleSourcingForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        mode={formMode}
        vehicleSourcingData={selectedVehicleSourcing}
        onSuccess={handleFormSuccess}
      />
    </div>
  )
}