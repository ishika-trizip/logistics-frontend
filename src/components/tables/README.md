# Sales Dashboard Tables

This directory contains the table configurations and data for the Sales Dashboard using TanStack Table.

## Structure

```
src/components/tables/
├── sales-tables.jsx    # Table configurations and sample data
└── README.md          # This documentation
```

## Features

### DataTable Component (`src/components/ui/data-table.jsx`)

A reusable table component with the following features:

- **Sorting**: Click column headers to sort data
- **Filtering**: Search functionality with customizable search keys
- **Column Visibility**: Toggle columns on/off
- **Row Selection**: Select individual rows or all rows
- **Pagination**: Navigate through large datasets
- **Actions Menu**: Dropdown menu for row actions
- **Responsive Design**: Works on all screen sizes

### Table Configurations

#### 1. List Enquiry Table
- **Data**: Customer enquiries with status tracking
- **Search**: By customer name
- **Columns**: Enquiry ID, Customer, From/To Locations, Type, Priority, Amount, Date, Status
- **Actions**: View, Edit, Delete, Copy ID

#### 2. Rate Confirmation Table
- **Data**: Rate cards for different routes and vehicle types
- **Search**: By route
- **Columns**: Rate ID, Route, Vehicle Type, Rate, Valid From/To, Status, Created By
- **Actions**: View, Edit, Delete, Copy ID

#### 3. Order Confirmation Table
- **Data**: Customer orders with payment tracking
- **Search**: By customer name
- **Columns**: Order ID, Customer, Items, Total Amount, Payment Status, Date, Status
- **Actions**: View, Edit, Delete, Copy ID

## Usage

### Basic Usage

```jsx
import { DataTable } from "@/components/ui/data-table"
import { enquiryColumns, enquiryData } from "@/components/tables/sales-tables"

function MyComponent() {
  return (
    <DataTable
      columns={enquiryColumns}
      data={enquiryData}
      searchKey="customerName"
      searchPlaceholder="Search customers..."
    />
  )
}
```

### Advanced Usage

```jsx
<DataTable
  columns={enquiryColumns}
  data={enquiryData}
  searchKey="customerName"
  searchPlaceholder="Search customers..."
  showColumnToggle={true}
  showPagination={true}
  showRowSelection={true}
  className="my-custom-class"
/>
```

## Data Structure

### Enquiry Data
```javascript
{
  id: "1",
  enquiryId: "ENQ001",
  customerName: "ABC Corporation",
  fromLocation: "Mumbai, Maharashtra",
  toLocation: "Delhi, NCR",
  enquiryType: "AD-HOC",
  date: "2024-01-15",
  status: "pending", // pending, approved, rejected, processing
  priority: "high", // low, medium, high
  amount: 15000
}
```

### Rate Confirmation Data
```javascript
{
  id: "1",
  rateId: "RATE001",
  route: "Mumbai-Delhi",
  vehicleType: "Truck",
  rate: 15000,
  validFrom: "2024-01-01",
  validTo: "2024-12-31",
  status: "active", // active, inactive, expired
  createdBy: "Admin"
}
```

### Order Confirmation Data
```javascript
{
  id: "1",
  orderId: "ORD001",
  customerName: "ABC Corporation",
  items: 5,
  totalAmount: 75000,
  date: "2024-01-15",
  status: "confirmed", // confirmed, processing, shipped, delivered, cancelled
  paymentStatus: "paid" // pending, paid, failed
}
```

## Customization

### Adding New Columns

1. Add the column definition to the appropriate columns array
2. Update the data structure if needed
3. Add any custom cell renderers or formatters

```javascript
{
  accessorKey: "newField",
  header: "New Field",
  cell: ({ row }) => <div>{row.getValue("newField")}</div>,
}
```

### Custom Cell Renderers

```javascript
{
  accessorKey: "status",
  header: "Status",
  cell: ({ row }) => (
    <StatusBadge status={row.getValue("status")} type="enquiry" />
  ),
}
```

### Custom Actions

```javascript
{
  id: "actions",
  enableHiding: false,
  cell: ({ row }) => {
    const data = row.original
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => handleAction(data)}>
            Custom Action
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  },
}
```

## Integration with API

The table structure is designed to work with the API layer:

1. **Data Fetching**: Use `useAPI` hook to fetch data
2. **Loading States**: Handle loading and error states
3. **Real-time Updates**: Refresh data when needed
4. **Pagination**: Implement server-side pagination for large datasets

```javascript
import { useAPI } from "@/hooks"

function EnquiryTable() {
  const { get, loading, error, data } = useAPI()
  
  useEffect(() => {
    get('/api/enquiries')
  }, [])
  
  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>
  
  return (
    <DataTable
      columns={enquiryColumns}
      data={data || []}
      searchKey="customerName"
    />
  )
}
```

## Styling

The tables use Tailwind CSS classes and can be customized:

- **Table Container**: `rounded-md border`
- **Header**: `bg-muted/50`
- **Rows**: `hover:bg-muted/50`
- **Selected Rows**: `data-state="selected"`

## Performance

- **Virtual Scrolling**: For large datasets (future enhancement)
- **Memoization**: Columns and data are memoized
- **Lazy Loading**: Load data as needed
- **Debounced Search**: Prevents excessive API calls

## Accessibility

- **Keyboard Navigation**: Full keyboard support
- **Screen Readers**: Proper ARIA labels
- **Focus Management**: Clear focus indicators
- **Color Contrast**: Meets WCAG guidelines

## Future Enhancements

- [ ] Server-side sorting and filtering
- [ ] Virtual scrolling for large datasets
- [ ] Export functionality (CSV, PDF)
- [ ] Advanced filtering options
- [ ] Column resizing
- [ ] Row grouping
- [ ] Inline editing
- [ ] Bulk operations
