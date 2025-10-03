import { useState, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CreditCard, Users, FileText, DollarSign, TrendingUp, Receipt } from "lucide-react"

// Card configuration mapping
const cardConfig = {
  customer_billing: {
    title: "Customer Billing",
    description: "Manage customer invoices and billing",
    icon: CreditCard,
    color: "bg-blue-500",
    route: "/customerBilling"
  },
  customer_ledger: {
    title: "Customer Ledger", 
    description: "Track customer account balances",
    icon: Users,
    color: "bg-green-500",
    route: "/customerLedger"
  },
  vendor_ledger: {
    title: "Vendor Ledger",
    description: "Manage vendor account statements",
    icon: FileText,
    color: "bg-purple-500",
    route: "/vendorLedger"
  },
  vendor_balance: {
    title: "Vendor Balance",
    description: "View vendor balance summaries",
    icon: DollarSign,
    color: "bg-orange-500",
    route: "/vendorBalance"
  },
  vendor_advance: {
    title: "Vendor Advance",
    description: "Process vendor advance payments",
    icon: TrendingUp,
    color: "bg-red-500",
    route: "/vendorAdvance"
  }
}

// Sample table data for each card
const tableData = {
  customer_billing: {
    headers: ["Bill ID", "Customer", "Amount", "Due Date", "Status", "Invoice No"],
    rows: [
      ["BILL001", "ABC Corp", "₹75,000", "2024-02-15", "Pending", "INV-001"],
      ["BILL002", "XYZ Ltd", "₹45,000", "2024-02-20", "Paid", "INV-002"],
      ["BILL003", "DEF Inc", "₹30,000", "2024-02-25", "Overdue", "INV-003"]
    ]
  },
  customer_ledger: {
    headers: ["Customer", "Opening Balance", "Debit", "Credit", "Closing Balance", "Last Transaction"],
    rows: [
      ["ABC Corp", "₹50,000", "₹25,000", "₹75,000", "₹1,00,000", "2024-01-15"],
      ["XYZ Ltd", "₹30,000", "₹15,000", "₹45,000", "₹60,000", "2024-01-16"],
      ["DEF Inc", "₹20,000", "₹10,000", "₹30,000", "₹40,000", "2024-01-17"]
    ]
  },
  vendor_ledger: {
    headers: ["Vendor", "Opening Balance", "Debit", "Credit", "Closing Balance", "Last Payment"],
    rows: [
      ["Vendor A", "₹25,000", "₹15,000", "₹40,000", "₹50,000", "2024-01-15"],
      ["Vendor B", "₹18,000", "₹12,000", "₹30,000", "₹36,000", "2024-01-16"],
      ["Vendor C", "₹22,000", "₹8,000", "₹30,000", "₹44,000", "2024-01-17"]
    ]
  },
  vendor_balance: {
    headers: ["Vendor", "Current Balance", "Credit Limit", "Outstanding", "Last Payment", "Status"],
    rows: [
      ["Vendor A", "₹50,000", "₹1,00,000", "₹25,000", "2024-01-15", "Good"],
      ["Vendor B", "₹36,000", "₹75,000", "₹18,000", "2024-01-16", "Good"],
      ["Vendor C", "₹44,000", "₹50,000", "₹22,000", "2024-01-17", "Warning"]
    ]
  },
  vendor_advance: {
    headers: ["Advance ID", "Vendor", "Amount", "Purpose", "Date", "Status"],
    rows: [
      ["ADV001", "Vendor A", "₹25,000", "Fuel Advance", "2024-01-15", "Approved"],
      ["ADV002", "Vendor B", "₹15,000", "Maintenance", "2024-01-16", "Pending"],
      ["ADV003", "Vendor C", "₹20,000", "Equipment", "2024-01-17", "Rejected"]
    ]
  }
}

export function FinanceDashboard() {
  const navigate = useNavigate()
  const location = useLocation()
  const { getPagesForCategory, hasPageAccess } = useAuth()
  
  // Get available pages for finance dashboard
  const availablePages = getPagesForCategory('finance_dashboard')
  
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

  // If user doesn't have access to any finance dashboard pages, show unauthorized
  if (availablePages.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4 p-8">
          <div className="text-6xl">🚫</div>
          <h1 className="text-2xl font-bold text-foreground">Unauthorized Access</h1>
          <p className="text-muted-foreground">
            You don't have permission to access the Finance Dashboard.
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
          <h1 className="text-3xl font-bold text-foreground mb-2">Finance Dashboard</h1>
          <p className="text-muted-foreground">Manage financial operations and accounting</p>
        </div>

         {/* Cards Grid */}
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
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
