import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@/contexts/AuthContext"
import { ToastProvider } from "@/contexts/ToastContext"
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { LoginRoute } from "@/components/auth/PublicRoute"
import { PageRoute, DashboardRoute } from "@/components/auth/PageRoute"
import Layout from "@/layout"
import LoginPage from "@/pages/LoginPage"
import { Dashboard } from "@/pages/Dashboard"
import { Analytics } from "@/pages/Analytics"
import { SalesDashboard } from "@/pages/SalesDashboard"
import { TrafficDashboard } from "@/pages/TrafficDashboard"
import { FinanceDashboard } from "@/pages/FinanceDashboard"
import { OperationsDashboard } from "@/pages/OperationsDashboard"
import { MastersDashboard } from "@/pages/MastersDashboard"
import VehicleTypePage from "@/pages/VehicleTypePage"
import MasterVendorPage from "@/pages/MasterVendorPage"
import { Settings } from "@/pages/Settings"
import { PhotoWithoutLibrary } from "@/pages/PhotoWithoutLibrary"
import { PhotoWithLibrary } from "@/pages/PhotoWithLibrary"

// ==================== UNAUTHORIZED PAGE ====================
const UnauthorizedPage = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="text-center space-y-4 p-8">
      <div className="text-6xl">🚫</div>
      <h1 className="text-2xl font-bold text-foreground">Unauthorized Access</h1>
      <p className="text-muted-foreground">
        You don't have permission to access this page.
      </p>
      <button 
        onClick={() => window.history.back()}
        className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
      >
        Go Back
      </button>
    </div>
  </div>
);

// ==================== NOT FOUND PAGE ====================
const NotFoundPage = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="text-center space-y-4 p-8">
      <div className="text-6xl">🔍</div>
      <h1 className="text-2xl font-bold text-foreground">Page Not Found</h1>
      <p className="text-muted-foreground">
        The page you're looking for doesn't exist.
      </p>
      <button 
        onClick={() => window.location.href = '/dashboard'}
        className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
      >
        Go to Dashboard
      </button>
    </div>
  </div>
);

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
      <AuthProvider>
        <ToastProvider>
          <Router
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true,
          }}
        >
          <Routes>
            {/* Public Routes */}
            <Route 
              path="/login" 
              element={
                <LoginRoute>
                  <LoginPage />
                </LoginRoute>
              } 
            />

            {/* Protected Routes */}
            <Route 
              path="/" 
              element={
                <ProtectedRoute>
                  <Navigate to="/dashboard" replace />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/analytics" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <Analytics />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/salesDashboard" 
              element={
                <ProtectedRoute>
                  <DashboardRoute categoryId="sales_dashboard">
                    <Layout>
                      <SalesDashboard />
                    </Layout>
                  </DashboardRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/trafficDashboard" 
              element={
                <ProtectedRoute>
                  <DashboardRoute categoryId="traffic_dashboard">
                    <Layout>
                      <TrafficDashboard />
                    </Layout>
                  </DashboardRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/financeDashboard" 
              element={
                <ProtectedRoute>
                  <DashboardRoute categoryId="finance_dashboard">
                    <Layout>
                      <FinanceDashboard />
                    </Layout>
                  </DashboardRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/operationsDashboard" 
              element={
                <ProtectedRoute>
                  <DashboardRoute categoryId="operations_dashboard">
                    <Layout>
                      <OperationsDashboard />
                    </Layout>
                  </DashboardRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/mastersDashboard" 
              element={
                <ProtectedRoute>
                  <DashboardRoute categoryId="masters_dashboard">
                    <Layout>
                      <MastersDashboard />
                    </Layout>
                  </DashboardRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/settings" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <Settings />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            
            {/* <Route 
              path="/all-masters" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <AllMasters />
                  </Layout>
                </ProtectedRoute>
              } 
            /> */}
            
            <Route 
              path="/list-enquiry" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <PhotoWithoutLibrary />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/traffic-source" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <PhotoWithLibrary />
                  </Layout>
                </ProtectedRoute>
              } 
            />

            {/* Individual Card Routes */}
            <Route 
              path="/listEnquiry" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="list_enquiry">
                    <Layout>
                      <SalesDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/rateConfirmation" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="rate_confirmation">
                    <Layout>
                      <SalesDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/orderConfirmation" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="order_confirmation">
                    <Layout>
                      <SalesDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/vehicleSourcing" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="vehicle_sourcing">
                    <Layout>
                      <TrafficDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/vehicleAssignment" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="vehicle_assignment">
                    <Layout>
                      <TrafficDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/loadingMemo" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="loading_memo">
                    <Layout>
                      <TrafficDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            {/* Finance Dashboard Card Routes */}
            <Route 
              path="/customerBilling" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="customer_billing">
                    <Layout>
                      <FinanceDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/customerLedger" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="customer_ledger">
                    <Layout>
                      <FinanceDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/vendorLedger" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="vendor_ledger">
                    <Layout>
                      <FinanceDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/vendorBalance" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="vendor_balance">
                    <Layout>
                      <FinanceDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/vendorAdvance" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="vendor_advance">
                    <Layout>
                      <FinanceDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            {/* Operations Dashboard Card Routes */}
            <Route 
              path="/generateLR" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="generate_lr">
                    <Layout>
                      <OperationsDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/deliveryEPOD" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="delivery_epod">
                    <Layout>
                      <OperationsDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/originalPOD" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="original_pod">
                    <Layout>
                      <OperationsDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            {/* Masters Dashboard Card Routes */}
            <Route 
              path="/vendorGroup" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="vendor_group">
                    <Layout>
                      <MastersDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/product" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="product">
                    <Layout>
                      <MastersDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/productCategory" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="product_category">
                    <Layout>
                      <MastersDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/branch" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="branch">
                    <Layout>
                      <MastersDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/route" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="route">
                    <Layout>
                      <MastersDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/city" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="city">
                    <Layout>
                      <MastersDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/user" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="user">
                    <Layout>
                      <MastersDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/userRole" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="user_role">
                    <Layout>
                      <MastersDashboard />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/vehicleType" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="vehicle_type">
                    <Layout>
                      <VehicleTypePage />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/masterVendor" 
              element={
                <ProtectedRoute>
                  <PageRoute pageId="master_vendor">
                    <Layout>
                      <MasterVendorPage />
                    </Layout>
                  </PageRoute>
                </ProtectedRoute>
              } 
            />

            {/* Error Routes */}
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Router>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
