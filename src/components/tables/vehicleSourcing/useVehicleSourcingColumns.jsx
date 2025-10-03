import { useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { ArrowUpDown, MoreHorizontal, Eye, Edit, Trash2, DollarSign } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatCurrency, formatDate } from "@/utils/helpers"
import { vehicleSourcingColumnConfig } from "./vehicleSourcingColumnConfig"
import { useAuth } from "@/contexts/AuthContext"

// Status badge component
const StatusBadge = ({ status, type = "default" }) => {
  const getVariant = (status, type) => {
    if (type === "vehicle_sourcing") {
      switch (status) {
        case "Vehicle Sourcing & Rate": return "secondary"
        case "Rate Confirmation": return "default"
        case "Vehicle Assigned + Vendor & Vehicle KYC": return "outline"
        default: return "outline"
      }
    }
    return "outline"
  }

  return (
    <Badge variant={getVariant(status, type)}>
      {status?.charAt(0).toUpperCase() + status?.slice(1) || "Unknown"}
    </Badge>
  )
}

// Custom cell renderers for combined fields
const EnquiryDetailsCell = ({ row }) => {
  const enquiryNo = row.getValue("enquiryNo")
  const createdOn = row.getValue("createdOn")
  return (
    <div className="font-medium">
      <div>{enquiryNo}</div>
      {createdOn && (
        <div className="text-xs text-muted-foreground">
          {createdOn}
        </div>
      )}
    </div>
  )
}

const EnquiryTypeCell = ({ row }) => {
  const enquiryType = row.getValue("enquiryType")
  return (
    <div>
      <Badge variant="outline">{enquiryType}</Badge>
    </div>
  )
}

const LocationsCell = ({ row }) => {
  const fromLocation = row.getValue("fromLocation")
  const toLocation = row.getValue("toLocation")
  return (
    <div>
      <div className="text-sm">{fromLocation}</div>
      {toLocation && (
        <div className="text-xs text-muted-foreground">→ {toLocation}</div>
      )}
    </div>
  )
}

const VehicleTypeCell = ({ row }) => {
  const vehicleType = row.getValue("vehicleType")
  const weightCapacity = row.getValue("vehicleWeightCapacity")
  return (
    <div>
      <div className="text-sm">{vehicleType || "-"}</div>
      {weightCapacity && (
        <div className="text-xs text-muted-foreground">{weightCapacity}</div>
      )}
    </div>
  )
}

const MaterialWeightCell = ({ row }) => {
  const materialWeight = row.getValue("materialWeight")
  const weightUnit = row.getValue("weightUnit")
  return (
    <div>
      <div className="text-sm">{materialWeight}</div>
      {weightUnit && (
        <div className="text-xs text-muted-foreground">{weightUnit}</div>
      )}
    </div>
  )
}

const MaterialDimensionsCell = ({ row }) => {
  const materialDimensions = row.getValue("materialDimensions")
  const dimensionsUnit = row.getValue("materialDimensionsUnit")
  return (
    <div>
      <div className="text-sm">{materialDimensions}</div>
      {dimensionsUnit && (
        <div className="text-xs text-muted-foreground">{dimensionsUnit}</div>
      )}
    </div>
  )
}

const OrderDetailsCell = ({ row }) => {
  const orderNumber = row.getValue("orderNumber")
  const orderDate = row.getValue("orderDate")
  return (
    <div>
      <div className="text-sm font-medium">{orderNumber}</div>
      {orderDate && (
        <div className="text-xs text-muted-foreground">
          {orderDate}
        </div>
      )}
    </div>
  )
}

const TargetRateCell = ({ row }) => {
  const targetRate = row.getValue("targetRate")
  return targetRate ? (
    <div className="text-right font-medium">
      {formatCurrency(targetRate)}
    </div>
  ) : (
    <div className="text-right text-muted-foreground">-</div>
  )
}

const L1RateVendorCell = ({ row }) => {
  const l1Rate = row.getValue("l1Rate")
  const l1VendorName = row.getValue("l1VendorName")
  return (
    <div>
      <div className="text-sm font-medium">
        {l1Rate ? formatCurrency(l1Rate) : "-"}
      </div>
      {l1VendorName && (
        <div className="text-xs text-muted-foreground">{l1VendorName}</div>
      )}
    </div>
  )
}

const L2RateVendorCell = ({ row }) => {
  const l2Rate = row.getValue("l2Rate")
  const l2VendorName = row.getValue("l2VendorName")
  return (
    <div>
      <div className="text-sm font-medium">
        {l2Rate ? formatCurrency(l2Rate) : "-"}
      </div>
      {l2VendorName && (
        <div className="text-xs text-muted-foreground">{l2VendorName}</div>
      )}
    </div>
  )
}

const L3RateVendorCell = ({ row }) => {
  const l3Rate = row.getValue("l3Rate")
  const l3VendorName = row.getValue("l3VendorName")
  return (
    <div>
      <div className="text-sm font-medium">
        {l3Rate ? formatCurrency(l3Rate) : "-"}
      </div>
      {l3VendorName && (
        <div className="text-xs text-muted-foreground">{l3VendorName}</div>
      )}
    </div>
  )
}

export function useVehicleSourcingColumns(onEdit = null, onDelete = null, onView = null) {
  const { hasFieldAccess } = useAuth()

  return useMemo(() => {
    // Filter columns based on RBAC - remove restricted columns entirely
    const allowedColumns = vehicleSourcingColumnConfig.filter((col) => hasFieldAccess(col.id))

    // Convert to TanStack Table column format
    const columns = [
      // Select column (always included)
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
      // Dynamic columns based on RBAC
      ...allowedColumns.map((col) => {
        const baseColumn = {
          accessorKey: col.accessorKey,
          enableSorting: col.sortable,
          enableHiding: !col.isSubData, // Disable hiding for sub-data columns
          enableColumnFilter: true, // Enable column filtering
          meta: { 
            isVisible: col.visible,
            isSubData: col.isSubData || false,
            parentColumn: col.parentColumn || null,
          },
        }

        // For sub-data columns, hide them from table display but keep them searchable
        if (col.isSubData) {
          baseColumn.header = () => null // No header for sub-data columns
          baseColumn.cell = () => null // No cell display for sub-data columns
          baseColumn.size = 0 // No width
          baseColumn.minSize = 0
          baseColumn.maxSize = 0
        } else {
          // Custom header with sorting support for main columns
          if (col.sortable) {
            baseColumn.header = ({ column }) => (
              <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              >
                {col.header}
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            )
          } else {
            baseColumn.header = col.header
          }
        }

        // Custom cell renderers for specific columns (only for main columns)
        if (!col.isSubData) {
          switch (col.id) {
            case "vehicle_sourcing_enquiry_no":
              baseColumn.cell = EnquiryDetailsCell
              break
            case "vehicle_sourcing_enquiry_type":
              baseColumn.cell = EnquiryTypeCell
              break
            case "vehicle_sourcing_locations":
              baseColumn.cell = LocationsCell
              break
            case "vehicle_sourcing_vehicle_type":
              baseColumn.cell = VehicleTypeCell
              break
            case "vehicle_sourcing_material_weight":
              baseColumn.cell = MaterialWeightCell
              break
            case "vehicle_sourcing_material_dimensions":
              baseColumn.cell = MaterialDimensionsCell
              break
            case "vehicle_sourcing_order_list":
              baseColumn.cell = OrderDetailsCell
              break
            case "vehicle_sourcing_target_rate":
              baseColumn.cell = TargetRateCell
              break
            case "vehicle_sourcing_l1_rate_vendor":
              baseColumn.cell = L1RateVendorCell
              break
            case "vehicle_sourcing_l2_rate_vendor":
              baseColumn.cell = L2RateVendorCell
              break
            case "vehicle_sourcing_l3_rate_vendor":
              baseColumn.cell = L3RateVendorCell
              break
            case "vehicle_sourcing_status":
              baseColumn.cell = ({ row }) => (
                <StatusBadge status={row.getValue("status")} type="vehicle_sourcing" />
              )
              break
            default:
              baseColumn.cell = ({ row }) => (
                <div>{row.getValue(col.accessorKey) || "-"}</div>
              )
          }
        }

        return baseColumn
      }),
      // Actions column (always included)
      {
        id: "actions",
        enableHiding: false,
        cell: ({ row }) => {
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
                  onClick={() => navigator.clipboard.writeText(enquiry.enquiryNo)}
                >
                  Copy enquiry ID
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onView && onView(enquiry)}>
                  <Eye className="mr-2 h-4 w-4" />
                  View details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit && onEdit(enquiry)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit rate sourcing
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => onDelete && onDelete(enquiry)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete rate sourcing
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        },
      },
    ]

    return columns
  }, [hasFieldAccess, onEdit, onDelete, onView])
}

// Hook to get initial column visibility based on visible property
export function useVehicleSourcingColumnVisibility() {
  return useMemo(() => {
    const visibility = {}
    
    vehicleSourcingColumnConfig.forEach((col) => {
      // Only set visibility for columns that are allowed (not restricted by RBAC)
      // and are not sub-data columns (sub-data columns are always hidden from UI)
      if (!col.isSubData) {
        visibility[col.accessorKey] = col.visible
      } else {
        // Sub-data columns are always hidden from UI but searchable
        visibility[col.accessorKey] = false
      }
    })

    return visibility
  }, [])
}
