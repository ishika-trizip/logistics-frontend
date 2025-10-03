import { createSortableHeader, createActionsColumn, createSelectionColumn } from "@/components/ui/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, Edit, Trash2, Download, Copy, MoreHorizontal } from "lucide-react"
import { formatDate, formatCurrency, formatNumber, capitalizeWords } from "./helpers"

// Common column types and utilities
export const columnTypes = {
  // Text columns
  text: (accessorKey, header, options = {}) => ({
    accessorKey,
    header: ({ column }) => createSortableHeader(header, column),
    cell: ({ row }) => {
      const value = row.getValue(accessorKey);
      return { 
        type: 'div', 
        props: { 
          className: options.className || "",
          children: value 
        } 
      };
    },
    ...options,
  }),

  // Email columns
  email: (accessorKey, header, options = {}) => ({
    accessorKey,
    header: ({ column }) => createSortableHeader(header, column),
    cell: ({ row }) => (
      <div className="lowercase">
        {row.getValue(accessorKey)}
      </div>
    ),
    ...options,
  }),

  // Date columns
  date: (accessorKey, header, options = {}) => ({
    accessorKey,
    header: ({ column }) => createSortableHeader(header, column),
    cell: ({ row }) => {
      const date = row.getValue(accessorKey)
      return (
        <div className={options.className || ""}>
          {formatDate(date, options.format)}
        </div>
      )
    },
    ...options,
  }),

  // Currency columns
  currency: (accessorKey, header, options = {}) => ({
    accessorKey,
    header: ({ column }) => (
      <div className="text-right">
        {createSortableHeader(header, column)}
      </div>
    ),
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue(accessorKey))
      const formatted = formatCurrency(amount, options.currency)
      return (
        <div className="text-right font-medium">
          {formatted}
        </div>
      )
    },
    ...options,
  }),

  // Number columns
  number: (accessorKey, header, options = {}) => ({
    accessorKey,
    header: ({ column }) => (
      <div className="text-right">
        {createSortableHeader(header, column)}
      </div>
    ),
    cell: ({ row }) => {
      const value = row.getValue(accessorKey)
      const formatted = formatNumber(value)
      return (
        <div className="text-right font-medium">
          {formatted}
        </div>
      )
    },
    ...options,
  }),

  // Status columns with badges
  status: (accessorKey, header, statusConfig = {}, options = {}) => ({
    accessorKey,
    header: ({ column }) => createSortableHeader(header, column),
    cell: ({ row }) => {
      const status = row.getValue(accessorKey)
      const config = statusConfig[status] || { variant: "default", label: status }
      
      return (
        <Badge variant={config.variant} className={config.className}>
          {config.label || status}
        </Badge>
      )
    },
    ...options,
  }),

  // Badge columns
  badge: (accessorKey, header, badgeConfig = {}, options = {}) => ({
    accessorKey,
    header: ({ column }) => createSortableHeader(header, column),
    cell: ({ row }) => {
      const value = row.getValue(accessorKey)
      const config = badgeConfig[value] || { variant: "default", label: value }
      
      return (
        <Badge variant={config.variant} className={config.className}>
          {config.label || value}
        </Badge>
      )
    },
    ...options,
  }),

  // Custom cell renderer
  custom: (accessorKey, header, renderCell, options = {}) => ({
    accessorKey,
    header: ({ column }) => createSortableHeader(header, column),
    cell: ({ row }) => renderCell(row.getValue(accessorKey), row.original),
    ...options,
  }),
}

// Common status configurations
export const statusConfigs = {
  enquiry: {
    pending: { variant: "outline", label: "Pending" },
    confirmed: { variant: "default", label: "Confirmed" },
    cancelled: { variant: "destructive", label: "Cancelled" },
    completed: { variant: "secondary", label: "Completed" },
  },
  
  payment: {
    pending: { variant: "outline", label: "Pending" },
    processing: { variant: "secondary", label: "Processing" },
    success: { variant: "default", label: "Success" },
    failed: { variant: "destructive", label: "Failed" },
  },
  
  vehicle: {
    available: { variant: "default", label: "Available" },
    assigned: { variant: "secondary", label: "Assigned" },
    in_transit: { variant: "outline", label: "In Transit" },
    delivered: { variant: "secondary", label: "Delivered" },
  },
  
  kyc: {
    pending: { variant: "outline", label: "Pending" },
    approved: { variant: "default", label: "Approved" },
    rejected: { variant: "destructive", label: "Rejected" },
    under_review: { variant: "secondary", label: "Under Review" },
  },
}

// Common action configurations
export const actionConfigs = {
  view: {
    label: "View Details",
    icon: Eye,
    onClick: (row) => console.log("View", row),
  },
  
  edit: {
    label: "Edit",
    icon: Edit,
    onClick: (row) => console.log("Edit", row),
  },
  
  delete: {
    label: "Delete",
    icon: Trash2,
    onClick: (row) => console.log("Delete", row),
    className: "text-red-600 focus:text-red-600",
  },
  
  download: {
    label: "Download",
    icon: Download,
    onClick: (row) => console.log("Download", row),
  },
  
  copy: {
    label: "Copy ID",
    icon: Copy,
    onClick: (row) => navigator.clipboard.writeText(row.id),
  },
}

// Helper function to create table configuration
export const createTableConfig = (config) => {
  const {
    columns = [],
    searchKey = "",
    searchPlaceholder = "Search...",
    showColumnToggle = true,
    showPagination = true,
    showRowSelection = true,
    actions = [],
    ...otherProps
  } = config

  // Add selection column if enabled
  const finalColumns = showRowSelection 
    ? [createSelectionColumn(), ...columns]
    : columns

  // Add actions column if actions are provided
  if (actions.length > 0) {
    finalColumns.push(createActionsColumn(actions))
  }

  return {
    columns: finalColumns,
    searchKey,
    searchPlaceholder,
    showColumnToggle,
    showPagination,
    showRowSelection,
    ...otherProps,
  }
}

// Helper function to create common table props
export const createTableProps = (data, config) => {
  return {
    data: data || [],
    loading: !data,
    ...createTableConfig(config),
  }
}
