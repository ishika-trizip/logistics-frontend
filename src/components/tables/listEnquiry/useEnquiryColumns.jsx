import { useMemo } from "react"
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
import { enquiryColumnConfig } from "./enquiryColumnConfig"
import { useAuth } from "@/contexts/AuthContext"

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

export function useEnquiryColumns(onEdit = null, onDelete = null, onView = null) {
  const { hasFieldAccess } = useAuth()

  return useMemo(() => {
    // Filter columns based on RBAC - remove restricted columns entirely
    const allowedColumns = enquiryColumnConfig.filter((col) => hasFieldAccess(col.id))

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
            case "list_enquiry_enquiry_no":
              baseColumn.cell = EnquiryDetailsCell
              break
            case "list_enquiry_enquiry_type":
              baseColumn.cell = EnquiryTypeCell
              break
            case "list_enquiry_locations":
              baseColumn.cell = LocationsCell
              break
            case "list_enquiry_vehicle_type":
              baseColumn.cell = VehicleTypeCell
              break
            case "list_enquiry_material_weight":
              baseColumn.cell = MaterialWeightCell
              break
            case "list_enquiry_material_dimensions":
              baseColumn.cell = MaterialDimensionsCell
              break
            case "list_enquiry_order_list":
              baseColumn.cell = OrderDetailsCell
              break
            case "list_enquiry_target_rate":
              baseColumn.cell = TargetRateCell
              break
            case "list_enquiry_status":
              baseColumn.cell = ({ row }) => (
                <StatusBadge status={row.getValue("status")} type="enquiry" />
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
                  Edit enquiry
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => onDelete && onDelete(enquiry)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete enquiry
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
export function useEnquiryColumnVisibility() {
  return useMemo(() => {
    const visibility = {}
    
    enquiryColumnConfig.forEach((col) => {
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
