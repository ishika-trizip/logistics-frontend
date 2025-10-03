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
import { masterVendorColumnConfig } from "./masterVendorColumnConfig"
import { useAuth } from "@/contexts/AuthContext"

// Status badge component
const StatusBadge = ({ status, type = "default" }) => {
  const getVariant = (status, type) => {
    if (type === "master_vendor") {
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
const VendorCodeCell = ({ row }) => {
  const vendorCode = row.getValue("vendorCode")
  const createdOn = row.getValue("createdOn")
  return (
    <div className="font-medium">
      <div>{vendorCode}</div>
      {createdOn && (
        <div className="text-xs text-muted-foreground">
          {createdOn}
        </div>
      )}
    </div>
  )
}

const CompanyNameCell = ({ row }) => {
  const companyName = row.getValue("vendorCompanyName")
  const vendorType = row.getValue("vendorType")
  return (
    <div className="font-medium">
      <div>{companyName}</div>
      {vendorType && (
        <div className="text-xs text-muted-foreground">
          {vendorType}
      </div>
      )}
    </div>
  )
}

const EmailCell = ({ row }) => {
  const email = row.getValue("email")
  const panNo = row.getValue("panNo")
  return (
    <div>
      <div className="text-blue-600">
        {email ? (
          <a href={`mailto:${email}`} className="hover:underline">
            {email}
          </a>
        ) : "-"}
      </div>
      {panNo && (
        <div className="text-xs text-muted-foreground font-mono">
          PAN: {panNo}
        </div>
      )}
    </div>
  )
}

const VehicleTypeCell = ({ row }) => {
  const vehicleType = row.getValue("vehicleType")
  const startDate = row.getValue("startDate")
  const endDate = row.getValue("endDate")
  return (
    <div>
      <div>
        {vehicleType ? (
          <Badge variant="secondary" className="text-xs">
            {vehicleType}
          </Badge>
        ) : (
          <span className="text-muted-foreground">-</span>
        )}
      </div>
      {(startDate || endDate) && (
        <div className="text-xs text-muted-foreground">
          {startDate && endDate ? `${startDate} - ${endDate}` : startDate || endDate}
        </div>
      )}
    </div>
  )
}

const CreatedByCell = ({ row }) => {
  const createdBy = row.getValue("createdBy")
  const modifiedBy = row.getValue("modifiedBy")
  return (
    <div>
      <div>{createdBy || "-"}</div>
      {modifiedBy && (
        <div className="text-xs text-muted-foreground">
          Mod: {modifiedBy}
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
      <div className="text-sm">
        {createdOn ? formatDate(createdOn) : "-"}
      </div>
      {modifiedOn && (
        <div className="text-xs text-muted-foreground">
          Mod: {formatDate(modifiedOn)}
        </div>
      )}
    </div>
  )
}

const ActionsCell = ({ row, onEdit, onDelete, onView }) => {
  const hasFieldAccess = useAuth().hasFieldAccess

  return (
    <div className="flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuSeparator />
          
          {onView && hasFieldAccess('master_vendor_view') && (
            <DropdownMenuItem onClick={() => onView(row.original)}>
              <Eye className="mr-2 h-4 w-4" />
              View Details
            </DropdownMenuItem>
          )}
          
          {onEdit && hasFieldAccess('master_vendor_edit') && (
            <DropdownMenuItem onClick={() => onEdit(row.original)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
          )}
          
          {onDelete && hasFieldAccess('master_vendor_delete') && (
            <DropdownMenuItem 
              onClick={() => onDelete(row.original)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export function useMasterVendorColumns(onEdit = null, onDelete = null, onView = null) {
  const { hasFieldAccess } = useAuth()

  return useMemo(() => {
    // Filter columns based on RBAC - remove restricted columns entirely
    const allowedColumns = masterVendorColumnConfig.filter((col) => hasFieldAccess(col.id))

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
            case "master_vendor_vendor_code":
              baseColumn.cell = VendorCodeCell
              break
            case "master_vendor_vendor_company_name":
              baseColumn.cell = CompanyNameCell
              break
            case "master_vendor_email":
              baseColumn.cell = EmailCell
              break
            case "master_vendor_vehicle_type":
              baseColumn.cell = VehicleTypeCell
              break
            case "master_vendor_created_by":
              baseColumn.cell = CreatedByCell
              break
            case "master_vendor_created_on":
              baseColumn.cell = CreatedOnCell
              break
            case "master_vendor_modified_by":
              baseColumn.cell = ({ row }) => (
                <div>{row.getValue(col.accessorKey) || "-"}</div>
              )
              break
            case "master_vendor_modified_on":
              baseColumn.cell = ({ row }) => (
                <div>{row.getValue(col.accessorKey) || "-"}</div>
              )
              break
            default:
              // Default cell renderer for other columns
              baseColumn.cell = ({ row }) => {
                const value = row.getValue(col.accessorKey)
                if (value === null || value === undefined || value === "") {
                  return <span className="text-muted-foreground">-</span>
                }
                return <div>{value}</div>
              }
          }
        }

        return baseColumn
      }),
    ]

    // Add actions column if any action handlers are provided
    if (onEdit || onDelete || onView) {
      columns.push({
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <ActionsCell 
            row={row} 
            onEdit={onEdit} 
            onDelete={onDelete} 
            onView={onView}
          />
        ),
        enableSorting: false,
        enableHiding: false,
      })
    }

    return columns
  }, [hasFieldAccess, onEdit, onDelete, onView])
}

export function useMasterVendorColumnVisibility() {
  return {
    "master_vendor_vendor_code": true,
    "master_vendor_vendor_company_name": true,
    "master_vendor_vendor_type": true,
    "master_vendor_pan_no": true,
    "master_vendor_email": true,
    "master_vendor_source": false,
    "master_vendor_destination": false,
    "master_vendor_vehicle_type": true,
    "master_vendor_start_date": true,
    "master_vendor_end_date": true,
    "master_vendor_created_by": true,
    "master_vendor_created_on": true,
    "master_vendor_modified_by": false,
    "master_vendor_modified_on": false,
  }
}
