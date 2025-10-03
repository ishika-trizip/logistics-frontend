import * as React from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { ArrowUpDown, MoreHorizontal, Eye, Edit, Trash2 } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatCurrency, formatDate } from "@/utils/helpers"

// Sample data structures for each table

// Updated enquiry data to match new column structure
export const enquiryData = [
  {
    id: "1",
    enquiryNo: "ENQ001",
    enquiryType: "AD-HOC",
    createdOn: "2024-01-15",
    customerName: "ABC Corporation",
    industryType: "Manufacturing",
    fromLocation: "Mumbai, Maharashtra",
    toLocation: "Delhi, NCR",
    vehicleType: "Truck",
    vehicleWeightCapacity: "10 Tons",
    requiredOnDate: "2024-01-20",
    minWeightGuarantee: "8 Tons",
    materialWeight: "5000",
    weightUnit: "KG",
    materialDimensions: "10x8x6",
    materialDimensionsUnit: "Feet",
    orderNumber: "ORD001",
    orderDate: "2024-01-15",
    targetRate: 15000,
    rateUomType: "Per Ton",
    keyAccountManager: "John Doe",
    remarks: "Urgent delivery required",
    createdBy: "Admin",
    status: "pending"
  },
  {
    id: "2",
    enquiryNo: "ENQ002",
    enquiryType: "REGULAR",
    createdOn: "2024-01-16",
    customerName: "XYZ Limited",
    industryType: "Logistics",
    fromLocation: "Bangalore, Karnataka",
    toLocation: "Chennai, Tamil Nadu",
    vehicleType: "Van",
    vehicleWeightCapacity: "5 Tons",
    requiredOnDate: "2024-01-22",
    minWeightGuarantee: "4 Tons",
    materialWeight: "3000",
    weightUnit: "KG",
    materialDimensions: "8x6x4",
    materialDimensionsUnit: "Feet",
    orderNumber: "ORD002",
    orderDate: "2024-01-16",
    targetRate: 8500,
    rateUomType: "Per Ton",
    keyAccountManager: "Jane Smith",
    remarks: "Standard delivery",
    createdBy: "Manager",
    status: "approved"
  },
  {
    id: "3",
    enquiryNo: "ENQ003",
    enquiryType: "AD-HOC",
    createdOn: "2024-01-17",
    customerName: "DEF Industries",
    industryType: "Automotive",
    fromLocation: "Pune, Maharashtra",
    toLocation: "Hyderabad, Telangana",
    vehicleType: "Container",
    vehicleWeightCapacity: "20 Tons",
    requiredOnDate: "2024-01-25",
    minWeightGuarantee: "15 Tons",
    materialWeight: "12000",
    weightUnit: "KG",
    materialDimensions: "20x8x8",
    materialDimensionsUnit: "Feet",
    orderNumber: "ORD003",
    orderDate: "2024-01-17",
    targetRate: 12000,
    rateUomType: "Per Ton",
    keyAccountManager: "Mike Johnson",
    remarks: "Fragile goods",
    createdBy: "Admin",
    status: "rejected"
  },
  {
    id: "4",
    enquiryNo: "ENQ004",
    enquiryType: "REGULAR",
    createdOn: "2024-01-18",
    customerName: "GHI Logistics",
    industryType: "E-commerce",
    fromLocation: "Kolkata, West Bengal",
    toLocation: "Mumbai, Maharashtra",
    vehicleType: "Truck",
    vehicleWeightCapacity: "15 Tons",
    requiredOnDate: "2024-01-28",
    minWeightGuarantee: "12 Tons",
    materialWeight: "8000",
    weightUnit: "KG",
    materialDimensions: "15x10x6",
    materialDimensionsUnit: "Feet",
    orderNumber: "ORD004",
    orderDate: "2024-01-18",
    targetRate: 22000,
    rateUomType: "Per Ton",
    keyAccountManager: "Sarah Wilson",
    remarks: "Express delivery",
    createdBy: "Manager",
    status: "processing"
  }
]

export const rateConfirmationData = [
  {
    id: "1",
    rateId: "RATE001",
    route: "Mumbai-Delhi",
    vehicleType: "Truck",
    rate: 15000,
    validFrom: "2024-01-01",
    validTo: "2024-12-31",
    status: "active",
    createdBy: "Admin"
  },
  {
    id: "2",
    rateId: "RATE002",
    route: "Bangalore-Chennai",
    vehicleType: "Van",
    rate: 8000,
    validFrom: "2024-01-01",
    validTo: "2024-12-31",
    status: "active",
    createdBy: "Manager"
  },
  {
    id: "3",
    rateId: "RATE003",
    route: "Pune-Hyderabad",
    vehicleType: "Truck",
    rate: 12000,
    validFrom: "2024-01-01",
    validTo: "2024-06-30",
    status: "expired",
    createdBy: "Admin"
  },
  {
    id: "4",
    rateId: "RATE004",
    route: "Kolkata-Mumbai",
    vehicleType: "Container",
    rate: 25000,
    validFrom: "2024-02-01",
    validTo: "2024-12-31",
    status: "inactive",
    createdBy: "Manager"
  }
]

export const orderConfirmationData = [
  {
    id: "1",
    orderId: "ORD001",
    customerName: "ABC Corporation",
    items: 5,
    totalAmount: 75000,
    date: "2024-01-15",
    status: "confirmed",
    paymentStatus: "paid"
  },
  {
    id: "2",
    orderId: "ORD002",
    customerName: "XYZ Limited",
    items: 3,
    totalAmount: 45000,
    date: "2024-01-16",
    status: "processing",
    paymentStatus: "pending"
  },
  {
    id: "3",
    orderId: "ORD003",
    customerName: "DEF Industries",
    items: 2,
    totalAmount: 30000,
    date: "2024-01-17",
    status: "shipped",
    paymentStatus: "paid"
  },
  {
    id: "4",
    orderId: "ORD004",
    customerName: "GHI Logistics",
    items: 8,
    totalAmount: 120000,
    date: "2024-01-18",
    status: "delivered",
    paymentStatus: "paid"
  }
]

// Status badge component
const StatusBadge = ({ status, type = "default" }) => {
  const getVariant = (status, type) => {
    if (type === "enquiry") {
      switch (status) {
        case "approved": return "default"
        case "pending": return "secondary"
        case "processing": return "outline"
        case "rejected": return "destructive"
        default: return "outline"
      }
    } else if (type === "rate") {
      switch (status) {
        case "active": return "default"
        case "inactive": return "secondary"
        case "expired": return "destructive"
        default: return "outline"
      }
    } else if (type === "order") {
      switch (status) {
        case "confirmed": return "default"
        case "processing": return "secondary"
        case "shipped": return "outline"
        case "delivered": return "default"
        case "cancelled": return "destructive"
        default: return "outline"
      }
    }
    return "outline"
  }

  return (
    <Badge variant={getVariant(status, type)}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  )
}

// Priority badge component
const PriorityBadge = ({ priority }) => {
  const getVariant = (priority) => {
    switch (priority) {
      case "high": return "destructive"
      case "medium": return "secondary"
      case "low": return "outline"
      default: return "outline"
    }
  }

  return (
    <Badge variant={getVariant(priority)}>
      {priority.charAt(0).toUpperCase() + priority.slice(1)}
    </Badge>
  )
}

// Enquiry columns
export const enquiryColumns = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "enquiryId",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Enquiry ID
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => (
      <div className="font-medium">{row.getValue("enquiryId")}</div>
    ),
  },
  {
    accessorKey: "customerName",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Customer Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => <div>{row.getValue("customerName")}</div>,
  },
  {
    accessorKey: "fromLocation",
    header: "From Location",
    cell: ({ row }) => <div>{row.getValue("fromLocation")}</div>,
  },
  {
    accessorKey: "toLocation",
    header: "To Location",
    cell: ({ row }) => <div>{row.getValue("toLocation")}</div>,
  },
  {
    accessorKey: "enquiryType",
    header: "Type",
    cell: ({ row }) => (
      <Badge variant="outline">{row.getValue("enquiryType")}</Badge>
    ),
  },
  {
    accessorKey: "priority",
    header: "Priority",
    cell: ({ row }) => (
      <PriorityBadge priority={row.getValue("priority")} />
    ),
  },
  {
    accessorKey: "amount",
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Amount
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )
    },
    cell: ({ row }) => {
      const amount = row.getValue("amount")
      return amount ? (
        <div className="text-right font-medium">
          {formatCurrency(amount)}
        </div>
      ) : (
        <div className="text-right text-muted-foreground">-</div>
      )
    },
  },
  {
    accessorKey: "date",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => (
      <div>{formatDate(row.getValue("date"))}</div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <StatusBadge status={row.getValue("status")} type="enquiry" />
    ),
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row, onEdit, onDelete, onView }) => {
      const enquiry = row.original
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(enquiry.enquiryId)}
            >
              Copy enquiry ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onView?.(enquiry)}>
              <Eye className="mr-2 h-4 w-4" />
              View details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit?.(enquiry)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit enquiry
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={() => onDelete?.(enquiry, 'single')}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete enquiry
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => onDelete?.(enquiry, 'bulk')}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete all related
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]

// Rate Confirmation columns
export const rateConfirmationColumns = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "rateId",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Rate ID
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => (
      <div className="font-medium">{row.getValue("rateId")}</div>
    ),
  },
  {
    accessorKey: "route",
    header: "Route",
    cell: ({ row }) => <div>{row.getValue("route")}</div>,
  },
  {
    accessorKey: "vehicleType",
    header: "Vehicle Type",
    cell: ({ row }) => (
      <Badge variant="outline">{row.getValue("vehicleType")}</Badge>
    ),
  },
  {
    accessorKey: "rate",
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Rate
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )
    },
    cell: ({ row }) => {
      const rate = parseFloat(row.getValue("rate"))
      return (
        <div className="text-right font-medium">
          {formatCurrency(rate)}
        </div>
      )
    },
  },
  {
    accessorKey: "validFrom",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Valid From
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => (
      <div>{formatDate(row.getValue("validFrom"))}</div>
    ),
  },
  {
    accessorKey: "validTo",
    header: "Valid To",
    cell: ({ row }) => {
      const validTo = row.getValue("validTo")
      return validTo ? (
        <div>{formatDate(validTo)}</div>
      ) : (
        <div className="text-muted-foreground">-</div>
      )
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <StatusBadge status={row.getValue("status")} type="rate" />
    ),
  },
  {
    accessorKey: "createdBy",
    header: "Created By",
    cell: ({ row }) => <div>{row.getValue("createdBy")}</div>,
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      const rate = row.original
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(rate.rateId)}
            >
              Copy rate ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Eye className="mr-2 h-4 w-4" />
              View details
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Edit className="mr-2 h-4 w-4" />
              Edit rate
            </DropdownMenuItem>
            <DropdownMenuItem className="text-red-600">
              <Trash2 className="mr-2 h-4 w-4" />
              Delete rate
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]

// Order Confirmation columns
export const orderConfirmationColumns = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "orderId",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Order ID
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => (
      <div className="font-medium">{row.getValue("orderId")}</div>
    ),
  },
  {
    accessorKey: "customerName",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Customer Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => <div>{row.getValue("customerName")}</div>,
  },
  {
    accessorKey: "items",
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Items
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )
    },
    cell: ({ row }) => (
      <div className="text-right">{row.getValue("items")}</div>
    ),
  },
  {
    accessorKey: "totalAmount",
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Total Amount
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )
    },
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("totalAmount"))
      return (
        <div className="text-right font-medium">
          {formatCurrency(amount)}
        </div>
      )
    },
  },
  {
    accessorKey: "paymentStatus",
    header: "Payment Status",
    cell: ({ row }) => (
      <StatusBadge 
        status={row.getValue("paymentStatus")} 
        type={row.getValue("paymentStatus") === "paid" ? "order" : "enquiry"} 
      />
    ),
  },
  {
    accessorKey: "date",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => (
      <div>{formatDate(row.getValue("date"))}</div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <StatusBadge status={row.getValue("status")} type="order" />
    ),
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      const order = row.original
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(order.orderId)}
            >
              Copy order ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Eye className="mr-2 h-4 w-4" />
              View details
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Edit className="mr-2 h-4 w-4" />
              Edit order
            </DropdownMenuItem>
            <DropdownMenuItem className="text-red-600">
              <Trash2 className="mr-2 h-4 w-4" />
              Delete order
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]
