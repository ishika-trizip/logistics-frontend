import * as XLSX from "xlsx"
import { saveAs } from "file-saver"

/**
 * Export table data to CSV
 * @param {Array} data - Table data array
 * @param {Array} columns - Column configuration array
 * @param {string} filename - Export filename (without extension)
 * @param {Object} options - Export options
 */
export const exportToCSV = (data, columns, filename = "table-data", options = {}) => {
  try {
    console.log("Export data:", data)
    console.log("Export columns:", columns)
    
    // Filter visible columns only (include sub-data for export)
    const visibleColumns = columns.filter(col => 
      col.meta?.isVisible !== false
    )
    
    console.log("Visible columns for export:", visibleColumns)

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
    
    console.log("Export data prepared:", exportData)

    // Create worksheet
    const worksheet = XLSX.utils.json_to_sheet(exportData)
    
    // Set column widths
    const columnWidths = visibleColumns.map(col => ({
      wch: Math.max(col.header.length, 15)
    }))
    worksheet['!cols'] = columnWidths

    // Create workbook
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data")

    // Generate CSV
    const csvBuffer = XLSX.write(workbook, {
      bookType: "csv",
      type: "array",
      ...options
    })

    // Create and download file
    const blob = new Blob([csvBuffer], { 
      type: "text/csv;charset=utf-8;" 
    })
    
    const timestamp = new Date().toISOString().split('T')[0]
    saveAs(blob, `${filename}-${timestamp}.csv`)

    return { success: true, message: "Data exported successfully" }
  } catch (error) {
    console.error("Export error:", error)
    return { success: false, message: "Export failed: " + error.message }
  }
}

/**
 * Download CSV template with headers only
 * @param {Array} columns - Column configuration array
 * @param {string} filename - Template filename (without extension)
 */
export const downloadTemplate = (columns, filename = "template") => {
  try {
    // Filter visible columns only (include sub-data for template)
    const visibleColumns = columns.filter(col => 
      col.meta?.isVisible !== false
    )

    // Create template data with empty values
    const templateData = [visibleColumns.reduce((acc, col) => {
      acc[col.header] = "" // Empty values for template
      return acc
    }, {})]

    // Create worksheet
    const worksheet = XLSX.utils.json_to_sheet(templateData, {
      header: visibleColumns.map(col => col.header)
    })

    // Set column widths
    const columnWidths = visibleColumns.map(col => ({
      wch: Math.max(col.header.length, 15)
    }))
    worksheet['!cols'] = columnWidths

    // Create workbook
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, "Template")

    // Generate CSV
    const csvBuffer = XLSX.write(workbook, {
      bookType: "csv",
      type: "array"
    })

    // Create and download file
    const blob = new Blob([csvBuffer], { 
      type: "text/csv;charset=utf-8;" 
    })
    
    saveAs(blob, `${filename}-template.csv`)

    return { success: true, message: "Template downloaded successfully" }
  } catch (error) {
    console.error("Template download error:", error)
    return { success: false, message: "Template download failed: " + error.message }
  }
}

/**
 * Export filtered table data to CSV
 * @param {Object} table - TanStack Table instance
 * @param {string} filename - Export filename (without extension)
 */
export const exportFilteredData = (table, filename = "filtered-data") => {
  try {
    // Get filtered rows data
    const filteredRows = table.getFilteredRowModel().rows
    const data = filteredRows.map(row => row.original)
    
    // Get all columns (including sub-data)
    const allColumns = table.getAllColumns()
    
    // Create column configuration for export
    const exportColumns = allColumns
      .filter(col => col.getCanHide() && col.getIsVisible()) // Only visible columns
      .map(col => ({
        accessorKey: col.id,
        header: typeof col.columnDef.header === 'string' 
          ? col.columnDef.header 
          : col.id,
        meta: col.columnDef.meta || {}
      }))

    // Use the existing exportToCSV function
    return exportToCSV(data, exportColumns, filename)
  } catch (error) {
    console.error("Filtered export error:", error)
    return { success: false, message: "Filtered export failed: " + error.message }
  }
}

/**
 * Export selected rows to CSV
 * @param {Object} table - TanStack Table instance
 * @param {string} filename - Export filename (without extension)
 */
export const exportSelectedData = (table, filename = "selected-data") => {
  try {
    // Get selected rows
    const selectedRows = table.getFilteredSelectedRowModel().rows
    
    if (selectedRows.length === 0) {
      return { success: false, message: "No rows selected for export" }
    }

    // Get selected rows data
    const data = selectedRows.map(row => row.original)
    
    // Get all columns (including sub-data)
    const allColumns = table.getAllColumns()
    
    // Create column configuration for export
    const exportColumns = allColumns
      .filter(col => col.getCanHide() && col.getIsVisible()) // Only visible columns
      .map(col => ({
        accessorKey: col.id,
        header: typeof col.columnDef.header === 'string' 
          ? col.columnDef.header 
          : col.id,
        meta: col.columnDef.meta || {}
      }))

    // Use the existing exportToCSV function
    return exportToCSV(data, exportColumns, filename)
  } catch (error) {
    console.error("Selected export error:", error)
    return { success: false, message: "Selected export failed: " + error.message }
  }
}
