import { Navigate, useLocation } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"

// Route protection for specific pages
export const PageRoute = ({ children, pageId, fallbackPath = "/unauthorized" }) => {
  const { hasPageAccess, getAvailableDashboardCategories } = useAuth()
  const location = useLocation()

  // Check if user has access to the specific page
  if (!hasPageAccess(pageId)) {
    // If user doesn't have access to this page, redirect to unauthorized or first available page
    const availableCategories = getAvailableDashboardCategories()
    if (availableCategories.length > 0) {
      // Redirect to first available dashboard
      return <Navigate to="/dashboard" replace />
    }
    return <Navigate to={fallbackPath} replace />
  }

  return children
}

// Route protection for dashboard categories
export const DashboardRoute = ({ children, categoryId, fallbackPath = "/unauthorized" }) => {
  const { getAvailableDashboardCategories } = useAuth()
  const location = useLocation()

  // Check if user has access to the dashboard category
  const availableCategories = getAvailableDashboardCategories()
  if (!availableCategories.includes(categoryId)) {
    // If user doesn't have access to this dashboard, redirect to first available dashboard
    if (availableCategories.length > 0) {
      return <Navigate to="/dashboard" replace />
    }
    return <Navigate to={fallbackPath} replace />
  }

  return children
}
