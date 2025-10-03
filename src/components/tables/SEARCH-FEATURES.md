# 🔍 DataTable Search Features

This document explains the comprehensive search functionality implemented in the DataTable component.

## 🚀 Features Overview

The DataTable component now supports **three types of search**:

1. **🌐 Global Search** - Search across all columns simultaneously
2. **📊 Column Search** - Individual search filters for each column
3. **🎯 Legacy Single Column Search** - Backward compatibility for specific column search

## 📋 Configuration Options

### DataTable Props

```jsx
<DataTable
  // ... other props
  
  // Global Search Configuration
  enableGlobalSearch={true}                    // Enable/disable global search
  globalSearchPlaceholder="Search all data..." // Placeholder text for global search
  
  // Column Search Configuration  
  enableColumnSearch={true}                    // Enable/disable column filters
  
  // Legacy Single Column Search (for backward compatibility)
  searchKey="customerName"                     // Specific column to search
  searchPlaceholder="Search customers..."      // Placeholder for single column search
/>
```

### Search Behavior

- **Global Search**: Searches across ALL visible columns
- **Column Search**: Each column has its own filter input
- **Legacy Search**: Only searches the specified `searchKey` column
- **Combined**: Global and column searches work together (AND logic)

## 🎨 UI Layout

### Search Bar Layout

```
┌─────────────────────────────────────────────────────────────┐
│ [🔍 Global Search Input] [Toggle Columns] [Export] [Refresh] │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│ [Column Headers with Sort Buttons]                          │
├─────────────────────────────────────────────────────────────┤
│ [🔍 Filter Col1] [🔍 Filter Col2] [🔍 Filter Col3] ...     │
└─────────────────────────────────────────────────────────────┘
│ [Table Data Rows]                                           │
└─────────────────────────────────────────────────────────────┘
```

## 🔧 Implementation Details

### Global Search

- **State**: `globalFilter` state managed by TanStack Table
- **Scope**: Searches all visible columns simultaneously
- **Performance**: Uses TanStack Table's built-in global filtering
- **UI**: Single search input with magnifying glass icon

### Column Search

- **State**: Individual `columnFilters` for each column
- **Scope**: Each column has its own filter input
- **Performance**: Column-specific filtering for better performance
- **UI**: Filter inputs appear in a second header row

### Column Configuration

To enable column filtering, columns must have:

```jsx
{
  accessorKey: "fieldName",
  enableColumnFilter: true,  // Required for column filtering
  enableSorting: true,       // Optional: enables sorting
  enableHiding: true,        // Optional: enables column visibility toggle
}
```

## 📝 Usage Examples

### Basic Global Search

```jsx
<DataTable
  columns={columns}
  data={data}
  enableGlobalSearch={true}
  globalSearchPlaceholder="Search all records..."
/>
```

### Global + Column Search

```jsx
<DataTable
  columns={columns}
  data={data}
  enableGlobalSearch={true}
  enableColumnSearch={true}
  globalSearchPlaceholder="Search all data..."
/>
```

### Legacy Single Column Search

```jsx
<DataTable
  columns={columns}
  data={data}
  searchKey="customerName"
  searchPlaceholder="Search customers..."
/>
```

### Disable All Search

```jsx
<DataTable
  columns={columns}
  data={data}
  enableGlobalSearch={false}
  enableColumnSearch={false}
  // No searchKey provided
/>
```

## 🎯 Search Logic

### Filter Combination

When both global and column searches are active:

1. **Global Search**: Filters rows that contain the search term in ANY column
2. **Column Search**: Further filters rows based on individual column criteria
3. **Final Result**: Rows that match BOTH global AND column filters

### Search Performance

- **Global Search**: Searches all visible columns (may be slower with large datasets)
- **Column Search**: Searches only specific columns (faster, more targeted)
- **Combined**: Most flexible but may impact performance with very large datasets

## 🔄 State Management

### TanStack Table Integration

```jsx
const table = useReactTable({
  data,
  columns,
  onGlobalFilterChange: setGlobalFilter,    // Global search state
  onColumnFiltersChange: setColumnFilters,  // Column search state
  getFilteredRowModel: getFilteredRowModel(), // Filtering logic
  state: {
    globalFilter,      // Global search value
    columnFilters,     // Column filter values
    // ... other state
  },
})
```

### State Updates

- **Global Search**: Updates `globalFilter` state
- **Column Search**: Updates `columnFilters` array
- **Real-time**: Both update as user types (no debouncing currently)

## 🎨 Styling

### Search Input Styling

```css
/* Global Search */
.global-search {
  @apply pl-8 max-w-sm;  /* Left padding for icon, max width */
}

/* Column Search */
.column-search {
  @apply h-8 text-xs;    /* Smaller height and text for column filters */
}
```

### Icon Positioning

```css
.search-icon {
  @apply absolute left-2 top-2.5 h-4 w-4 text-muted-foreground;
}
```

## 🚀 Advanced Features

### Custom Search Logic

You can implement custom search logic by:

1. **Custom Filter Functions**: Override TanStack Table's default filtering
2. **Debounced Search**: Add debouncing for better performance
3. **Search Highlighting**: Highlight matching text in results
4. **Search Suggestions**: Add autocomplete for search terms

### Example: Debounced Global Search

```jsx
const [globalFilter, setGlobalFilter] = useState("")
const [debouncedFilter, setDebouncedFilter] = useState("")

useEffect(() => {
  const timer = setTimeout(() => {
    setDebouncedFilter(globalFilter)
  }, 300)
  
  return () => clearTimeout(timer)
}, [globalFilter])

// Use debouncedFilter in table configuration
```

## 🔧 Troubleshooting

### Common Issues

1. **Search Not Working**: Ensure `enableColumnFilter: true` in column config
2. **Performance Issues**: Consider debouncing or limiting global search scope
3. **Styling Issues**: Check CSS classes and icon positioning
4. **State Not Updating**: Verify TanStack Table state management

### Debug Tips

```jsx
// Log current filter states
console.log('Global Filter:', globalFilter)
console.log('Column Filters:', columnFilters)
console.log('Filtered Rows:', table.getFilteredRowModel().rows)
```

## 📚 Related Files

- `src/components/ui/data-table.jsx` - Main DataTable component
- `src/hooks/useEnquiryColumns.jsx` - Column configuration with filtering
- `src/pages/SalesDashboard.jsx` - Example usage
- `src/components/tables/enquiryColumnConfig.js` - Column definitions

## 🎉 Benefits

1. **🔍 Flexible Search**: Multiple search options for different use cases
2. **⚡ Performance**: Optimized filtering with TanStack Table
3. **🎨 User-Friendly**: Intuitive UI with clear visual indicators
4. **🔧 Customizable**: Easy to enable/disable different search types
5. **📱 Responsive**: Works well on different screen sizes
6. **♿ Accessible**: Proper ARIA labels and keyboard navigation

---

**Note**: This search system is designed to work seamlessly with the existing RBAC (Role-Based Access Control) system, ensuring users only see and can search through data they have permission to access.
