import { useState, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Truck, FileText, Package, MapPin, Clock, CheckCircle } from "lucide-react"

// Card configuration mapping
const cardConfig = {
  generate_lr: {
    title: "Generate LR",
    description: "Create and manage lorry receipts",
    icon: FileText,
    color: "bg-blue-500",
    route: "/generateLR"
  },
  delivery_epod: {
    title: "Delivery EPOD", 
    description: "Electronic proof of delivery management",
    icon: Package,
    color: "bg-green-500",
    route: "/deliveryEPOD"
  },
  original_pod: {
    title: "Original POD",
    description: "Manage original proof of delivery documents",
    icon: CheckCircle,
    color: "bg-purple-500",
    route: "/originalPOD"
  }
}

// Sample table data for each card
const tableData = {
  generate_lr: {
    headers: ["LR No", "From", "To", "Vehicle", "Driver", "Date", "Status"],
    rows: [
      ["LR001", "Mumbai", "Delhi", "MH-01-AB-1234", "John Doe", "2024-01-15", "Generated"],
      ["LR002", "Bangalore", "Chennai", "KA-02-CD-5678", "Jane Smith", "2024-01-16", "In Transit"],
      ["LR003", "Pune", "Hyderabad", "MH-03-EF-9012", "Mike Johnson", "2024-01-17", "Delivered"]
    ]
  },
  delivery_epod: {
    headers: ["EPOD ID", "LR No", "Customer", "Delivery Time", "Status", "Signature"],
    rows: [
      ["EPOD001", "LR001", "ABC Corp", "2024-01-15 14:30", "Delivered", "✓"],
      ["EPOD002", "LR002", "XYZ Ltd", "2024-01-16 16:45", "In Transit", "Pending"],
      ["EPOD003", "LR003", "DEF Inc", "2024-01-17 11:20", "Delivered", "✓"]
    ]
  },
  original_pod: {
    headers: ["POD ID", "LR No", "Customer", "Delivery Date", "Received Date", "Status"],
    rows: [
      ["POD001", "LR001", "ABC Corp", "2024-01-15", "2024-01-16", "Received"],
      ["POD002", "LR002", "XYZ Ltd", "2024-01-16", "Pending", "In Transit"],
      ["POD003", "LR003", "DEF Inc", "2024-01-17", "2024-01-18", "Received"]
    ]
  }
}

export function OperationsDashboard() {
  const navigate = useNavigate()
  const location = useLocation()
  const { getPagesForCategory, hasPageAccess } = useAuth()
  
  // Get available pages for operations dashboard
  const availablePages = getPagesForCategory('operations_dashboard')
  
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

  // Update active card when URL changes
  useEffect(() => {
    setActiveCard(getActiveCardFromUrl())
  }, [location.pathname])

  // Handle card click
  const handleCardClick = (pageId) => {
    if (hasPageAccess(pageId)) {
      const config = cardConfig[pageId]
      setActiveCard(pageId)
      navigate(config.route)
    }
  }

  // If user doesn't have access to any operations dashboard pages, show unauthorized
  if (availablePages.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4 p-8">
          <div className="text-6xl">🚫</div>
          <h1 className="text-2xl font-bold text-foreground">Unauthorized Access</h1>
          <p className="text-muted-foreground">
            You don't have permission to access the Operations Dashboard.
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
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Operations Dashboard</h1>
          <p className="text-muted-foreground">Manage operational processes and documentation</p>
        </div>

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
                {cardConfig[activeCard]?.title} Details
              </h2>
              <Badge variant="outline" className="text-sm">
                {tableData[activeCard]?.rows.length || 0} records
              </Badge>
            </div>
            
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b bg-muted/50">
                      <tr>
                        {tableData[activeCard]?.headers.map((header, index) => (
                          <th key={index} className="px-6 py-3 text-left text-sm font-medium text-muted-foreground">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {tableData[activeCard]?.rows.map((row, rowIndex) => (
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
        )}
      </div>
    </div>
  )
}
