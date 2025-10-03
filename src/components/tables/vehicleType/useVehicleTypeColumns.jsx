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
import { formatDate } from "@/utils/helpers"
import { vehicleTypeColumnConfig } from "./vehicleTypeColumnConfig"
import { useAuth } from "@/contexts/AuthContext"

// Status badge component
const StatusBadge = ({ status, type = "default" }) => {
  const getVariant = (status, type) => {
    if (type === "vehicle_type") {
      switch (status) {
        case "active": return "default"
        case "inactive": return "secondary"
        case "pending": return "outline"
        case "disabled": return "destructive"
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

// Custom cell renderers for combined fields
const VehicleTypeCodeCell = ({ row }) => {
  const vehicleTypeCode = row.getValue("vehicleTypeCode")
  const createdOn = row.getValue("createdOn")
  return (
    <div className="font-medium">
      <div>{vehicleTypeCode}</div>
      {createdOn && (
        <div className="text-xs text-muted-foreground">
          {createdOn}
        </div>
      )}
    </div>
  )
}

const VehicleTypeNameCell = ({ row }) => {
  const vehicleTypeName = row.getValue("vehicleTypeName")
  return (
    <div>
      <Badge variant="outline">{vehicleTypeName}</Badge>
    </div>
  )
}

const VehicleTonnageCell = ({ row }) => {
  const vehicleTonnage = row.getValue("vehicleTonnage")
  return (
    <div className="text-right font-medium">
      {vehicleTonnage ? `${vehicleTonnage} TON` : "-"}
    </div>
  )
}

const CreatedByCell = ({ row }) => {
  const createdBy = row.getValue("createdBy")
  const modifiedBy = row.getValue("modifiedBy")
  return (
    <div>
      <div className="text-sm">{createdBy || "-"}</div>
      {modifiedBy && (
        <div className="text-xs text-muted-foreground">
          Modified by: {modifiedBy}
        </div>
      )}
    </div>
  )
}

const CreatedOnCell = ({ row }) => {
  const createdOn = row.getValue("createdOn")
  const modifiedOn = row.getValue("modifiedOn")
  return (
    <div>
      <div className="text-sm">{createdOn || "-"}</div>
      {modifiedOn && (
        <div className="text-xs text-muted-foreground">
          Modified: {modifiedOn}
        </div>
      )}
    </div>
  )
}

export function useVehicleTypeColumns(onEdit = null, onDelete = null, onView = null) {
  const { hasFieldAccess } = useAuth()

  return useMemo(() => {
    // Filter columns based on RBAC - remove restricted columns entirely
    const allowedColumns = vehicleTypeColumnConfig.filter((col) => hasFieldAccess(col.id))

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
            case "vehicle_type_vehicle_type_code":
              baseColumn.cell = VehicleTypeCodeCell
              break
            case "vehicle_type_vehicle_type_name":
              baseColumn.cell = VehicleTypeNameCell
              break
            case "vehicle_type_vehicle_tonnage":
              baseColumn.cell = VehicleTonnageCell
              break
            case "vehicle_type_created_by":
              baseColumn.cell = CreatedByCell
              break
            case "vehicle_type_created_on":
              baseColumn.cell = CreatedOnCell
              break
            case "vehicle_type_modified_by":
              baseColumn.cell = ({ row }) => (
                <div>{row.getValue(col.accessorKey) || "-"}</div>
              )
              break
            case "vehicle_type_modified_on":
              baseColumn.cell = ({ row }) => (
                <div>{row.getValue(col.accessorKey) || "-"}</div>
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
          const vehicleType = row.original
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
                  onClick={() => navigator.clipboard.writeText(vehicleType.vehicleTypeCode)}
                >
                  Copy vehicle type code
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onView && onView(vehicleType)}>
                  <Eye className="mr-2 h-4 w-4" />
                  View details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit && onEdit(vehicleType)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit vehicle type
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => onDelete && onDelete(vehicleType)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete vehicle type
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
export function useVehicleTypeColumnVisibility() {
  return useMemo(() => {
    const visibility = {}
    
    vehicleTypeColumnConfig.forEach((col) => {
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
