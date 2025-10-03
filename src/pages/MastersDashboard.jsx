import { useState, useEffect } from "react"
import { useNavigate, useLocation, useSearchParams } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DataTable } from "@/components/ui/data-table"
import { Loader2, AlertCircle, Plus } from "lucide-react"
import { Users, Building, MapPin, Package, UserCheck, Settings, Route, Truck, User, Car, UserPlus, Share2 } from "lucide-react"

// Card configuration mapping
const cardConfig = {
  master_vendor: {
    title: "Master Vendor",
    description: "Manage vendor master data",
    icon: Users,
    color: "bg-blue-500",
    route: "/masterVendor"
  },
  vendor_group: {
    title: "Vendor Group", 
    description: "Organize vendors into groups",
    icon: Building,
    color: "bg-green-500",
    route: "/vendorGroup"
  },
  product: {
    title: "Product",
    description: "Manage product catalog",
    icon: Package,
    color: "bg-purple-500",
    route: "/product"
  },
  product_category: {
    title: "Product Category",
    description: "Organize products by category",
    icon: Package,
    color: "bg-orange-500",
    route: "/productCategory"
  },
  branch: {
    title: "Branch",
    description: "Manage branch locations",
    icon: MapPin,
    color: "bg-red-500",
    route: "/branch"
  },
  route: {
    title: "Route",
    description: "Define transportation routes",
    icon: Route,
    color: "bg-indigo-500",
    route: "/route"
  },
  city: {
    title: "City",
    description: "Manage city master data",
    icon: MapPin,
    color: "bg-pink-500",
    route: "/city"
  },
  user: {
    title: "User",
    description: "Manage system users",
    icon: User,
    color: "bg-teal-500",
    route: "/user"
  },
  user_role: {
    title: "User Role",
    description: "Define user roles and permissions",
    icon: UserCheck,
    color: "bg-cyan-500",
    route: "/userRole"
  },
  zone: {
    title: "Zone",
    description: "Manage geographical zones",
    icon: MapPin,
    color: "bg-yellow-500",
    route: "/zone"
  },
  vehicle_type: {
    title: "Vehicle Type",
    description: "Define vehicle categories",
    icon: Truck,
    color: "bg-gray-500",
    route: "/vehicleType"
  },
  billing_party: {
    title: "Billing Party",
    description: "Manage billing party information",
    icon: Package,
    color: "bg-emerald-500",
    route: "/billingParty"
  },
  rate_master: {
    title: "Rate Master",
    description: "Define pricing rates",
    icon: Settings,
    color: "bg-violet-500",
    route: "/rateMaster"
  },
  bank: {
    title: "Bank",
    description: "Manage bank information",
    icon: Package,
    color: "bg-rose-500",
    route: "/bank"
  },
  driver: {
    title: "Driver",
    description: "Manage driver information",
    icon: Car,
    color: "bg-slate-500",
    route: "/driver"
  },
  consignee: {
    title: "Consignee",
    description: "Manage consignee details",
    icon: UserPlus,
    color: "bg-amber-500",
    route: "/consignee"
  },
  consignor: {
    title: "Consignor",
    description: "Manage consignor details",
    icon: UserPlus,
    color: "bg-orange-500",
    route: "/consignor"
  },
  vendor_share: {
    title: "Vendor Share",
    description: "Manage vendor share distribution",
    icon: Share2,
    color: "bg-indigo-500",
    route: "/vendorShare"
  }
}

// Sample table data for each card
const tableData = {
  master_vendor: {
    headers: ["Vendor ID", "Name", "Contact", "Email", "Status", "Created Date"],
    rows: [
      ["V001", "ABC Transport", "John Doe", "john@abc.com", "Active", "2024-01-01"],
      ["V002", "XYZ Logistics", "Jane Smith", "jane@xyz.com", "Active", "2024-01-02"],
      ["V003", "DEF Carriers", "Mike Johnson", "mike@def.com", "Inactive", "2024-01-03"]
    ]
  },
  vendor_group: {
    headers: ["Group ID", "Group Name", "Description", "Vendor Count", "Status", "Created Date"],
    rows: [
      ["VG001", "Transport Partners", "Main transport vendors", "15", "Active", "2024-01-01"],
      ["VG002", "Local Carriers", "Local delivery partners", "8", "Active", "2024-01-02"],
      ["VG003", "Express Services", "Express delivery vendors", "5", "Active", "2024-01-03"]
    ]
  },
  product: {
    headers: ["Product ID", "Name", "Category", "Weight", "Price", "Status"],
    rows: [
      ["P001", "Electronics", "Electronics", "2.5 kg", "₹15,000", "Active"],
      ["P002", "Textiles", "Clothing", "1.0 kg", "₹5,000", "Active"],
      ["P003", "Machinery", "Industrial", "50.0 kg", "₹1,00,000", "Active"]
    ]
  },
  product_category: {
    headers: ["Category ID", "Name", "Description", "Product Count", "Status", "Created Date"],
    rows: [
      ["PC001", "Electronics", "Electronic items", "25", "Active", "2024-01-01"],
      ["PC002", "Textiles", "Clothing and fabrics", "40", "Active", "2024-01-02"],
      ["PC003", "Machinery", "Industrial machinery", "15", "Active", "2024-01-03"]
    ]
  },
  branch: {
    headers: ["Branch ID", "Name", "City", "Address", "Manager", "Status"],
    rows: [
      ["B001", "Mumbai Branch", "Mumbai", "Andheri East", "Rajesh Kumar", "Active"],
      ["B002", "Delhi Branch", "Delhi", "Connaught Place", "Priya Sharma", "Active"],
      ["B003", "Bangalore Branch", "Bangalore", "Koramangala", "Amit Patel", "Active"]
    ]
  },
  route: {
    headers: ["Route ID", "From", "To", "Distance", "Duration", "Status"],
    rows: [
      ["R001", "Mumbai", "Delhi", "1,400 km", "24 hours", "Active"],
      ["R002", "Bangalore", "Chennai", "350 km", "6 hours", "Active"],
      ["R003", "Pune", "Hyderabad", "560 km", "10 hours", "Active"]
    ]
  },
  city: {
    headers: ["City ID", "Name", "State", "Pincode", "Zone", "Status"],
    rows: [
      ["C001", "Mumbai", "Maharashtra", "400001", "West", "Active"],
      ["C002", "Delhi", "Delhi", "110001", "North", "Active"],
      ["C003", "Bangalore", "Karnataka", "560001", "South", "Active"]
    ]
  },
  user: {
    headers: ["User ID", "Name", "Email", "Role", "Department", "Status"],
    rows: [
      ["U001", "Admin User", "admin@company.com", "Admin", "IT", "Active"],
      ["U002", "Manager User", "manager@company.com", "Manager", "Operations", "Active"],
      ["U003", "Staff User", "staff@company.com", "Staff", "Sales", "Active"]
    ]
  },
  user_role: {
    headers: ["Role ID", "Role Name", "Description", "Permissions", "User Count", "Status"],
    rows: [
      ["UR001", "Admin", "Full system access", "All", "5", "Active"],
      ["UR002", "Manager", "Department management", "Limited", "15", "Active"],
      ["UR003", "Staff", "Basic operations", "Basic", "50", "Active"]
    ]
  },
  zone: {
    headers: ["Zone ID", "Name", "Description", "Cities", "Status", "Created Date"],
    rows: [
      ["Z001", "North Zone", "Northern region", "15", "Active", "2024-01-01"],
      ["Z002", "South Zone", "Southern region", "12", "Active", "2024-01-02"],
      ["Z003", "East Zone", "Eastern region", "8", "Active", "2024-01-03"]
    ]
  },
  vehicle_type: {
    headers: ["Type ID", "Name", "Capacity", "Description", "Count", "Status"],
    rows: [
      ["VT001", "Truck", "10 Tons", "Heavy goods transport", "25", "Active"],
      ["VT002", "Van", "2 Tons", "Light goods transport", "15", "Active"],
      ["VT003", "Trailer", "20 Tons", "Bulk goods transport", "8", "Active"]
    ]
  },
  billing_party: {
    headers: ["Party ID", "Name", "Contact", "GST No", "Address", "Status"],
    rows: [
      ["BP001", "ABC Corp", "John Doe", "27ABCDE1234F1Z5", "Mumbai", "Active"],
      ["BP002", "XYZ Ltd", "Jane Smith", "29FGHIJ5678K9L2", "Delhi", "Active"],
      ["BP003", "DEF Inc", "Mike Johnson", "33MNOPQ9012R3S4", "Bangalore", "Active"]
    ]
  },
  rate_master: {
    headers: ["Rate ID", "Route", "Vehicle Type", "Rate", "Valid From", "Status"],
    rows: [
      ["RM001", "Mumbai-Delhi", "Truck", "₹15,000", "2024-01-01", "Active"],
      ["RM002", "Bangalore-Chennai", "Van", "₹8,000", "2024-01-01", "Active"],
      ["RM003", "Pune-Hyderabad", "Truck", "₹12,000", "2024-01-01", "Active"]
    ]
  },
  bank: {
    headers: ["Bank ID", "Name", "Branch", "Account No", "IFSC", "Status"],
    rows: [
      ["BNK001", "SBI", "Andheri", "1234567890", "SBIN0001234", "Active"],
      ["BNK002", "HDFC", "Connaught Place", "0987654321", "HDFC0001234", "Active"],
      ["BNK003", "ICICI", "Koramangala", "1122334455", "ICIC0001234", "Active"]
    ]
  },
  driver: {
    headers: ["Driver ID", "Name", "License No", "Phone", "Vehicle Type", "Status"],
    rows: [
      ["D001", "Rajesh Kumar", "DL123456789", "9876543210", "Truck", "Active"],
      ["D002", "Amit Singh", "DL987654321", "8765432109", "Van", "Active"],
      ["D003", "Vikram Patel", "DL456789123", "7654321098", "Trailer", "Active"]
    ]
  },
  consignee: {
    headers: ["Consignee ID", "Name", "Address", "City", "Contact", "Status"],
    rows: [
      ["C001", "ABC Corp", "123 Business Park", "Mumbai", "John Doe", "Active"],
      ["C002", "XYZ Ltd", "456 Industrial Area", "Delhi", "Jane Smith", "Active"],
      ["C003", "DEF Inc", "789 Tech Hub", "Bangalore", "Mike Johnson", "Active"]
    ]
  },
  consignor: {
    headers: ["Consignor ID", "Name", "Address", "City", "Contact", "Status"],
    rows: [
      ["CO001", "Global Logistics", "321 Trade Center", "Mumbai", "Sarah Wilson", "Active"],
      ["CO002", "Express Cargo", "654 Commerce Park", "Delhi", "David Brown", "Active"],
      ["CO003", "Fast Track", "987 Business District", "Bangalore", "Lisa Davis", "Active"]
    ]
  },
  vendor_share: {
    headers: ["Share ID", "Vendor", "Route", "Share %", "Valid From", "Status"],
    rows: [
      ["VS001", "ABC Transport", "Mumbai-Delhi", "40%", "2024-01-01", "Active"],
      ["VS002", "XYZ Logistics", "Bangalore-Chennai", "35%", "2024-01-01", "Active"],
      ["VS003", "DEF Carriers", "Pune-Hyderabad", "25%", "2024-01-01", "Active"]
    ]
  }
}

export function MastersDashboard() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const { getPagesForCategory, hasPageAccess } = useAuth()
  
  // Get available pages for masters dashboard
  const availablePages = getPagesForCategory('masters_dashboard')
  
  // State for showing table view - initialize from URL params
  const [showTableView, setShowTableView] = useState(false)
  const [selectedCard, setSelectedCard] = useState(null)
  


  // Handle URL parameters and state persistence
  useEffect(() => {
    const cardParam = searchParams.get('card')
    if (cardParam && hasPageAccess(cardParam)) {
      setSelectedCard(cardParam)
      setShowTableView(true)
    }
  }, [searchParams, hasPageAccess])

  // Handle card click - navigate to specific pages or show table
  const handleCardClick = (pageId) => {
    if (hasPageAccess(pageId)) {
      // Navigate to dedicated pages for specific cards
      if (pageId === 'vehicle_type') {
        navigate('/vehicleType')
        return
      }
      
      if (pageId === 'master_vendor') {
        navigate('/masterVendor')
        return
      }
      
      // For other cards, show table view
      setSelectedCard(pageId)
      setShowTableView(true)
      // Update URL to maintain state on refresh
      setSearchParams({ card: pageId })
    }
  }

  // Handle back to cards view
  const handleBackToCards = () => {
    setShowTableView(false)
    setSelectedCard(null)
    // Clear URL parameters
    setSearchParams({})
  }

  // If user doesn't have access to any masters dashboard pages, show unauthorized
  if (availablePages.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4 p-8">
          <div className="text-6xl">🚫</div>
          <h1 className="text-2xl font-bold text-foreground">Unauthorized Access</h1>
          <p className="text-muted-foreground">
            You don't have permission to access the Masters Dashboard.
          </p>
          <Button onClick={() => navigate('/dashboard')}>
            Go to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  // Show table view if a card is selected
  if (showTableView && selectedCard) {
    const config = cardConfig[selectedCard]
    const data = tableData[selectedCard]
    
    return (
      <div className="p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header with back button */}
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              onClick={handleBackToCards}
              className="flex items-center gap-2"
            >
              ← Back to Cards
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                {config?.title} Details
              </h1>
              <p className="text-muted-foreground">{config?.description}</p>
            </div>
          </div>

          {/* Table or Form */}
          {data ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="text-sm">
                  {data.rows.length} records
                </Badge>
              </div>
              
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="border-b bg-muted/50">
                        <tr>
                          {data.headers.map((header, index) => (
                            <th key={index} className="px-6 py-3 text-left text-sm font-medium text-muted-foreground">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {data.rows.map((row, rowIndex) => (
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
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-muted-foreground">
                  No data available for this page yet.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    )
  }

  // Show cards view by default
  return (
    <>
      <div className="p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Masters Dashboard</h1>
            <p className="text-muted-foreground">Manage master data and system configuration</p>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {availablePages.map((pageId) => {
              const config = cardConfig[pageId]
              
              // Skip if config doesn't exist for this pageId
              if (!config) {
                console.warn(`No card configuration found for pageId: ${pageId}`)
                return null
              }
              
              return (
                <Card 
                  key={pageId}
                  className="cursor-pointer transition-all duration-200 hover:shadow-lg hover:shadow-md"
                  onClick={() => handleCardClick(pageId)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className={`p-3 rounded-lg ${config.color} text-white`}>
                        <config.icon className="h-6 w-6" />
                      </div>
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
        </div>
      </div>

    </>
  )
}
