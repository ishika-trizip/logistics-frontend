# 📊 DataTable Export Features

This document explains the comprehensive CSV export functionality implemented in the DataTable component.

## 🚀 Features Overview

The DataTable component now supports **multiple export options**:

1. **📥 Export Data** - Export current filtered table data to CSV
2. **📋 Download Template** - Download CSV template with headers only
3. **🎯 Export Selected** - Export only selected rows (if row selection enabled)
4. **🔍 Export Filtered** - Export only filtered/visible data

## 📋 Installation

The required libraries are already installed:

```bash
npm install xlsx file-saver
```

## 🔧 Configuration

### DataTable Props

```jsx
<DataTable
  // ... other props
  
  // Export Configuration
  enableExport={true}                    // Enable/disable export functionality
  exportFilename="table-data"            // Base filename for exports (without extension)
/>
```

### Export Behavior

- **Export Data**: Exports all visible, filtered data
- **Download Template**: Downloads CSV with headers only (empty data rows)
- **Filename**: Automatically adds timestamp (e.g., `enquiry-data-2024-01-15.csv`)
- **Columns**: Only exports visible columns (excludes sub-data columns)

## 🎨 UI Layout

### Export Buttons Layout

```
┌─────────────────────────────────────────────────────────────┐
│ [🔍 Global Search Input] [Export Data] [Download Template] [Toggle Columns] │
└─────────────────────────────────────────────────────────────┘
```

### Export Buttons

- **Export Data**: Downloads current filtered data as CSV
- **Download Template**: Downloads empty template with headers
- **Icons**: Download and FileText icons for visual clarity
- **Styling**: Consistent with existing button styles

## 🔧 Implementation Details

### Export Utilities (`src/utils/exportUtils.js`)

#### 1. `exportToCSV(data, columns, filename, options)`
- **Purpose**: Export raw data array to CSV
- **Parameters**:
  - `data`: Array of data objects
  - `columns`: Column configuration array
  - `filename`: Base filename (without extension)
  - `options`: Additional export options

#### 2. `downloadTemplate(columns, filename)`
- **Purpose**: Download CSV template with headers only
- **Parameters**:
  - `columns`: Column configuration array
  - `filename`: Base filename (without extension)

#### 3. `exportFilteredData(table, filename)`
- **Purpose**: Export filtered table data using TanStack Table instance
- **Parameters**:
  - `table`: TanStack Table instance
  - `filename`: Base filename (without extension)

#### 4. `exportSelectedData(table, filename)`
- **Purpose**: Export only selected rows
- **Parameters**:
  - `table`: TanStack Table instance
  - `filename`: Base filename (without extension)

### DataTable Integration

#### Export Handlers
```javascript
const handleExportData = () => {
  const result = exportFilteredData(table, exportFilename)
  if (result.success) {
    console.log(result.message)
  } else {
    console.error(result.message)
  }
}

const handleDownloadTemplate = () => {
  const result = downloadTemplate(columns, exportFilename)
  if (result.success) {
    console.log(result.message)
  } else {
    console.error(result.message)
  }
}
```

#### UI Integration
```jsx
{enableExport && (
  <>
    <Button variant="outline" size="sm" onClick={handleExportData}>
      <Download className="mr-2 h-4 w-4" />
      Export Data
    </Button>
    <Button variant="outline" size="sm" onClick={handleDownloadTemplate}>
      <FileText className="mr-2 h-4 w-4" />
      Download Template
    </Button>
  </>
)}
```

## 📝 Usage Examples

### Basic Export

```jsx
<DataTable
  columns={columns}
  data={data}
  enableExport={true}
  exportFilename="my-data"
/>
```

### Disable Export

```jsx
<DataTable
  columns={columns}
  data={data}
  enableExport={false}
/>
```

### Custom Filename

```jsx
<DataTable
  columns={columns}
  data={data}
  enableExport={true}
  exportFilename="enquiry-data"
/>
// Downloads: enquiry-data-2024-01-15.csv
```

## 🎯 Export Logic

### Column Filtering

```javascript
// Only export visible columns (excludes sub-data columns)
const visibleColumns = columns.filter(col => 
  !col.meta?.isSubData && col.meta?.isVisible !== false
)
```

### Data Processing

```javascript
// Prepare data for export
const exportData = data.map(row => {
  const exportRow = {}
  
  visibleColumns.forEach(col => {
    const value = row[col.accessorKey]
    
    // Handle different data types
    if (value === null || value === undefined) {
      exportRow[col.header] = ""
    } else if (typeof value === "object") {
      exportRow[col.header] = JSON.stringify(value)
    } else {
      exportRow[col.header] = String(value)
    }
  })
  
  return exportRow
})
```

### File Generation

```javascript
// Create worksheet with proper column widths
const worksheet = XLSX.utils.json_to_sheet(exportData)
const columnWidths = visibleColumns.map(col => ({
  wch: Math.max(col.header.length, 15)
}))
worksheet['!cols'] = columnWidths

// Generate CSV and download
const csvBuffer = XLSX.write(workbook, {
  bookType: "csv",
  type: "array"
})
const blob = new Blob([csvBuffer], { type: "text/csv;charset=utf-8;" })
saveAs(blob, `${filename}-${timestamp}.csv`)
```

## 🎨 Styling

### Export Button Styling

```css
.export-button {
  @apply h-8 px-3 py-1 text-sm;
}

.export-button .icon {
  @apply mr-2 h-4 w-4;
}
```

### Button Layout

```css
.export-controls {
  @apply flex items-center space-x-2;
}
```

## 🚀 Advanced Features

### Custom Export Options

```javascript
// Custom export with options
const result = exportToCSV(data, columns, "custom-data", {
  bookType: "xlsx",  // Export as Excel instead of CSV
  compression: true  // Enable compression
})
```

### Error Handling

```javascript
const handleExport = () => {
  try {
    const result = exportFilteredData(table, filename)
    if (result.success) {
      // Show success message
      toast.success(result.message)
    } else {
      // Show error message
      toast.error(result.message)
    }
  } catch (error) {
    console.error("Export failed:", error)
    toast.error("Export failed. Please try again.")
  }
}
```

### Progress Indicators

```javascript
const [isExporting, setIsExporting] = useState(false)

const handleExport = async () => {
  setIsExporting(true)
  try {
    const result = await exportFilteredData(table, filename)
    // Handle result
  } finally {
    setIsExporting(false)
  }
}
```

## 🔧 Troubleshooting

### Common Issues

1. **Export Not Working**: Check if `enableExport={true}` is set
2. **Empty Export**: Verify data is properly loaded
3. **Missing Columns**: Check column visibility settings
4. **File Not Downloading**: Ensure browser allows downloads

### Debug Tips

```javascript
// Log export data for debugging
console.log("Export data:", exportData)
console.log("Visible columns:", visibleColumns)
console.log("Table state:", table.getState())
```

## 📚 Related Files

- `src/utils/exportUtils.js` - Export utility functions
- `src/components/ui/data-table.jsx` - DataTable component with export
- `src/pages/SalesDashboard.jsx` - Example usage
- `src/components/tables/enquiryColumnConfig.js` - Column configuration

## 🎉 Benefits

1. **📊 Data Export**: Easy CSV export of table data
2. **📋 Template Download**: Download empty templates for data entry
3. **🔍 Filtered Export**: Export only visible/filtered data
4. **🎯 Selected Export**: Export only selected rows
5. **⚡ Performance**: Efficient data processing and file generation
6. **🎨 User-Friendly**: Intuitive UI with clear button labels
7. **🔧 Customizable**: Configurable filenames and export options
8. **♿ Accessible**: Proper ARIA labels and keyboard navigation

## 📈 Future Enhancements

1. **Excel Export**: Support for .xlsx format
2. **PDF Export**: Export to PDF format
3. **Email Export**: Send exports via email
4. **Scheduled Export**: Automated export scheduling
5. **Custom Formats**: Support for custom export formats
6. **Progress Tracking**: Real-time export progress
7. **Batch Export**: Export multiple tables at once

---

**Note**: The export functionality is designed to work seamlessly with the existing RBAC (Role-Based Access Control) system, ensuring users only export data they have permission to access.
