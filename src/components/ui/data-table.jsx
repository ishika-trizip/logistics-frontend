"use client"
import * as React from "react"
import {
//   ColumnDef,
//   ColumnFiltersState,
//   SortingState,
//   VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ArrowUpDown, ChevronDown, ChevronLeft, ChevronRight, MoreHorizontal, Search, Download, FileText, ChevronsLeft, ChevronsRight } from "lucide-react"
import { exportFilteredData, downloadTemplate } from "@/utils/exportUtils"

export function DataTable({
  columns,
  data,
  searchKey,
  searchPlaceholder = "Search...",
  showColumnToggle = true,
  showPagination = true,
  showRowSelection = true,
  className = "",
  initialColumnVisibility = {},
  enableGlobalSearch = true,
  enableColumnSearch = true,
  globalSearchPlaceholder = "Search all columns...",
  enableExport = true,
  exportFilename = "table-data",
  maxHeight = "600px",
  rowsPerPageOptions = [10, 20, 50, 100],
  defaultPageSize = 20,
}) {
  const [sorting, setSorting] = React.useState([])
  const [columnFilters, setColumnFilters] = React.useState([])
  const [columnVisibility, setColumnVisibility] = React.useState(initialColumnVisibility)
  const [rowSelection, setRowSelection] = React.useState({})
  const [globalFilter, setGlobalFilter] = React.useState("")

  // Export handlers
  const handleExportData = () => {
    const result = exportFilteredData(table, exportFilename)
    if (result.success) {
      // You can add a toast notification here
      console.log(result.message)
    } else {
      console.error(result.message)
    }
  }

  const handleDownloadTemplate = () => {
    // Create column configuration for template
    const templateColumns = table.getAllColumns()
      .filter(col => col.getCanHide() && col.getIsVisible())
      .map(col => ({
        accessorKey: col.id,
        header: typeof col.columnDef.header === 'string' 
          ? col.columnDef.header 
          : col.id,
        meta: col.columnDef.meta || {}
      }))
    
    const result = downloadTemplate(templateColumns, exportFilename)
    if (result.success) {
      // You can add a toast notification here
      console.log(result.message)
    } else {
      console.error(result.message)
    }
  }

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    initialState: {
      pagination: {
        pageSize: defaultPageSize,
      },
    },
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      globalFilter,
    },
  })

  return (
    <div className={`w-full space-y-4 ${className}`}>
      {/* Search and Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {/* Global Search */}
          {enableGlobalSearch && (
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={globalSearchPlaceholder}
                value={globalFilter ?? ""}
                onChange={(event) => setGlobalFilter(event.target.value)}
                className="pl-8 max-w-sm"
              />
            </div>
          )}
          
          {/* Column-specific Search */}
          {searchKey && !enableGlobalSearch && (
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={searchPlaceholder}
                value={table.getColumn(searchKey)?.getFilterValue() ?? ""}
                onChange={(event) =>
                  table.getColumn(searchKey)?.setFilterValue(event.target.value)
                }
                className="pl-8 max-w-sm"
              />
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Export Buttons */}
          {enableExport && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportData}
                className="h-8"
              >
                <Download className="mr-2 h-4 w-4" />
                Export Data
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadTemplate}
                className="h-8"
              >
                <FileText className="mr-2 h-4 w-4" />
                Download Template
              </Button>
            </>
          )}
          
          {/* Column Toggle */}
          {showColumnToggle && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="ml-auto">
                  Toggle Columns <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {table
                  .getAllColumns()
                  .filter((column) => column.getCanHide())
                  .map((column) => {
                    return (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        className="capitalize"
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) =>
                          column.toggleVisibility(!!value)
                        }
                      >
                        {column.id}
                      </DropdownMenuCheckboxItem>
                    )
                  })}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Table with max height and scroll */}
      <div className="rounded-md border overflow-hidden">
        <div 
          className="overflow-auto"
          style={{ maxHeight: maxHeight }}
        >
          <Table>
            <TableHeader className="sticky top-0 bg-background z-10">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id} className="bg-background">
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    )
                  })}
                </TableRow>
              ))}
              {/* Column Search Row */}
              {enableColumnSearch && (
                <TableRow className="sticky top-[41px] bg-background z-10">
                  {table.getHeaderGroups()[0]?.headers.map((header) => {
                    const column = header.column
                    const canFilter = column.getCanFilter()
                    
                    // Get a clean header text for placeholder
                    const getHeaderText = (columnDef) => {
                      if (typeof columnDef.header === 'string') {
                        return columnDef.header
                      }
                      // For React components, try to extract text or use column ID
                      if (columnDef.header && typeof columnDef.header === 'function') {
                        return column.id.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
                      }
                      return column.id.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
                    }
                    
                    return (
                      <TableHead key={`filter-${header.id}`} className="py-2 bg-background">
                        {canFilter ? (
                          <div className="relative">
                            <Input
                              placeholder={`Filter ${getHeaderText(header.column.columnDef)}...`}
                              value={(column.getFilterValue() ?? "")}
                              onChange={(event) => column.setFilterValue(event.target.value)}
                              className="h-8 text-xs"
                            />
                          </div>
                        ) : (
                          <div className="h-8" />
                        )}
                      </TableHead>
                    )
                  })}
                </TableRow>
              )}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    No results found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination and Selection Info */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="text-sm text-muted-foreground">
            {showRowSelection && (
              <>
                {table.getFilteredSelectedRowModel().rows.length} of{" "}
                {table.getFilteredRowModel().rows.length} row(s) selected.
              </>
            )}
          </div>
          
          {/* Rows per page selector */}
          {showPagination && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">Rows per page:</span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    {table.getState().pagination.pageSize}
                    <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Rows per page</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {rowsPerPageOptions.map((pageSize) => (
                    <DropdownMenuItem
                      key={pageSize}
                      onClick={() => table.setPageSize(pageSize)}
                    >
                      {pageSize}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>
        
        {showPagination && (
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              <span className="text-sm text-muted-foreground">
                Page {table.getState().pagination.pageIndex + 1} of{" "}
                {table.getPageCount()}
              </span>
            </div>
            
            <div className="flex items-center space-x-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
