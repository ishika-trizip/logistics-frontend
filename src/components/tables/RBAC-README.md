# Role-Based Access Control (RBAC) for Tables

This document explains the implementation of role-based access control for table columns in the Sales Dashboard.

## Overview

The RBAC system controls which columns users can see in tables based on their role and permissions. It works on two levels:

1. **Field-Level Restrictions**: Columns are completely removed if the user doesn't have access
2. **Visibility Controls**: Columns exist but are hidden by default (user can toggle them)

## Architecture

### 1. Column Configuration (`enquiryColumnConfig.js`)

Each column is defined with:
- `id`: Unique field key used for RBAC checks
- `header`: Display name
- `accessorKey`: Data mapping key
- `visible`: Initial visibility (true/false)
- `sortable`: Whether column supports sorting

```javascript
{
  id: "list_enquiry_customer_name",
  header: "Customer Name",
  accessorKey: "customerName",
  visible: true,
  sortable: true,
}
```

### 2. RBAC Hook (`useEnquiryColumns.js`)

The hook handles:
- **Field Filtering**: Removes columns based on `hasFieldAccess()`
- **Column Generation**: Converts config to TanStack Table format
- **Custom Renderers**: Handles combined fields and special formatting
- **Visibility Management**: Sets initial column visibility

### 3. AuthContext Integration

Uses `hasFieldAccess(fieldId)` from AuthContext to check permissions:
- Returns `true`: Column is included
- Returns `false`: Column is completely removed

## How It Works

### Step 1: Column Configuration
```javascript
// enquiryColumnConfig.js
export const enquiryColumnConfig = [
  {
    id: "list_enquiry_customer_name",  // Used for RBAC check
    header: "Customer Name",
    accessorKey: "customerName",
    visible: true,    // Initial visibility
    sortable: true,   // Sorting support
  },
  // ... more columns
]
```

### Step 2: RBAC Filtering
```javascript
// useEnquiryColumns.js
export function useEnquiryColumns() {
  const { hasFieldAccess } = useAuth()

  return useMemo(() => {
    // Filter out restricted columns
    const allowedColumns = enquiryColumnConfig.filter((col) => 
      hasFieldAccess(col.id)  // RBAC check
    )

    // Convert to TanStack Table format
    return allowedColumns.map((col) => ({
      accessorKey: col.accessorKey,
      header: col.sortable ? SortableHeader : col.header,
      enableSorting: col.sortable,
      meta: { isVisible: col.visible },
      // ... cell renderers
    }))
  }, [hasFieldAccess])
}
```

### Step 3: Table Rendering
```javascript
// SalesDashboard.jsx
const enquiryColumns = useEnquiryColumns()
const enquiryColumnVisibility = useEnquiryColumnVisibility()

<DataTable
  columns={enquiryColumns}
  data={enquiryData}
  initialColumnVisibility={enquiryColumnVisibility}
/>
```

## Column Types

### 1. Simple Columns
Basic data display with optional sorting:
```javascript
{
  id: "list_enquiry_status",
  header: "Status",
  accessorKey: "status",
  visible: true,
  sortable: true,
}
```

### 2. Combined Columns
Multiple data fields combined in one column:
```javascript
{
  id: "list_enquiry_enquiry_no",
  header: "Enquiry Details",
  accessorKey: "enquiryNo",  // Primary field
  visible: true,
  sortable: true,
}
// Custom cell renderer combines enquiryNo + createdOn
```

### 3. Hidden Columns
Present in data but hidden by default:
```javascript
{
  id: "list_enquiry_remarks",
  header: "Remarks",
  accessorKey: "remarks",
  visible: false,  // Hidden by default
  sortable: false,
}
```

## Custom Cell Renderers

### Enquiry Details
Combines enquiry number and creation date:
```javascript
const EnquiryDetailsCell = ({ row }) => {
  const enquiryNo = row.getValue("enquiryNo")
  const createdOn = row.original.createdOn
  return (
    <div className="font-medium">
      <div>{enquiryNo}</div>
      <div className="text-xs text-muted-foreground">
        {formatDate(createdOn)}
      </div>
    </div>
  )
}
```

### Locations
Shows from/to locations with arrow:
```javascript
const LocationsCell = ({ row }) => {
  const fromLocation = row.getValue("fromLocation")
  const toLocation = row.original.toLocation
  return (
    <div>
      <div className="text-sm">{fromLocation}</div>
      <div className="text-xs text-muted-foreground">→ {toLocation}</div>
    </div>
  )
}
```

### Vehicle Type
Combines vehicle type and weight capacity:
```javascript
const VehicleTypeCell = ({ row }) => {
  const vehicleType = row.getValue("vehicleType")
  const weightCapacity = row.original.vehicleWeightCapacity
  return (
    <div>
      <div className="text-sm">{vehicleType}</div>
      <div className="text-xs text-muted-foreground">{weightCapacity}</div>
    </div>
  )
}
```

## Data Structure

The enquiry data includes all fields referenced by columns:

```javascript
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
}
```

## Usage Examples

### Basic Usage
```javascript
import { useEnquiryColumns, useEnquiryColumnVisibility } from "@/components/tables/listEnquiry"

function EnquiryTable() {
  const columns = useEnquiryColumns()
  const columnVisibility = useEnquiryColumnVisibility()
  
  return (
    <DataTable
      columns={columns}
      data={enquiryData}
      initialColumnVisibility={columnVisibility}
    />
  )
}
```

### With Custom Search
```javascript
<DataTable
  columns={enquiryColumns}
  data={enquiryData}
  searchKey="customerName"
  searchPlaceholder="Search customers..."
  initialColumnVisibility={enquiryColumnVisibility}
/>
```

## RBAC Testing

### Test Field Access
```javascript
// In browser console
const { hasFieldAccess } = useAuth()

// Test specific fields
console.log(hasFieldAccess("list_enquiry_customer_name"))  // true/false
console.log(hasFieldAccess("list_enquiry_remarks"))       // true/false
```

### Test Column Filtering
```javascript
// Check which columns are allowed
const enquiryColumns = useEnquiryColumns()
console.log("Allowed columns:", enquiryColumns.map(col => col.accessorKey))
```

## Adding New Columns

### 1. Update Column Config
```javascript
// enquiryColumnConfig.js
{
  id: "list_enquiry_new_field",
  header: "New Field",
  accessorKey: "newField",
  visible: true,
  sortable: false,
}
```

### 2. Add to Data Structure
```javascript
// sales-tables.jsx
{
  // ... existing fields
  newField: "New Value",
}
```

### 3. Add Custom Renderer (if needed)
```javascript
// useEnquiryColumns.js
case "list_enquiry_new_field":
  baseColumn.cell = NewFieldCell
  break
```

## Security Considerations

1. **Server-Side Validation**: Always validate permissions on the server
2. **Data Filtering**: Sensitive data should be filtered at the API level
3. **Audit Logging**: Log access attempts for restricted fields
4. **Token Validation**: Ensure JWT tokens are properly validated

## Performance

- **Memoization**: Columns are memoized to prevent unnecessary re-renders
- **Lazy Loading**: Data is loaded only when needed
- **Efficient Filtering**: RBAC filtering happens once per render cycle

## Troubleshooting

### Column Not Showing
1. Check if field ID is in `auth.userInfo.fields` (restricted)
2. Verify `visible` property in column config
3. Check if column is in `enquiryColumnConfig`

### Data Not Displaying
1. Verify `accessorKey` matches data property
2. Check custom cell renderer implementation
3. Ensure data structure includes required fields

### Sorting Not Working
1. Verify `sortable: true` in column config
2. Check if `enableSorting` is set correctly
3. Ensure data type supports sorting

## Future Enhancements

- [ ] Server-side column configuration
- [ ] Dynamic column ordering
- [ ] Column width persistence
- [ ] Advanced filtering options
- [ ] Export with RBAC filtering
