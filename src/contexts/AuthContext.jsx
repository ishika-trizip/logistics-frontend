import React, { createContext, useContext, useState, useEffect } from "react";
import { isExpired, decodeToken } from "react-jwt";
import { toast } from "react-hot-toast";

// 1️⃣ Create AuthContext
const AuthContext = createContext(null);

// Transform pages from flat array to categorized object
const transformPages = (pagesArray) => {
  if (!pagesArray || !Array.isArray(pagesArray)) {
    return {};
  }

  const pageCategories = {
    "dashboard": ["dashboard"],
    "analytics": ["analytics"],
    "sales_dashboard": [
      "list_enquiry",
      "rate_confirmation",
      "order_confirmation"
    ],
    "traffic_dashboard": [
      "vehicle_sourcing",
      "vehicle_assignment",
      "loading_memo"
    ],
    "operations_dashboard": [
      "generate_lr",
      "delivery_epod",
      "original_pod"
    ],
    "finance_dashboard": [
      "customer_billing",
      "customer_ledger",
      "vendor_ledger",
      "vendor_balance",
      "vendor_advance"
    ],
    "masters_dashboard": [
      "vendor_group",
      "product",
      "product_category",
      "branch",
      "route",
      "city",
      "user",
      "user_role",
      "zone",
      "vehicle_type",
      "master_vendor",
      "driver",
      "consignee",
      "consignor",
      "vendor_share",
      "billing_party",
      "rate_master",
      "bank"
    ]
  };

  const transformedPages = {};
  
  // Check which categories the user has access to
  Object.keys(pageCategories).forEach(category => {
    const categoryPages = pageCategories[category];
    const userHasAccess = categoryPages.some(page => pagesArray.includes(page));
    
    if (userHasAccess) {
      // Filter only the pages the user has access to within this category
      transformedPages[category] = categoryPages.filter(page => pagesArray.includes(page));
    }
  });

  return transformedPages;
};

// Test function to demonstrate the transformation (can be called from browser console)
window.testPageTransformation = () => {
  const samplePages = [
    "customer_billing",
    "list_enquiry",
    "vendor_ledger",
    "vendor_share",
    "vendor_group",
    "vendor_advance",
    "product",
    "rate_confirmation",
    "delivery_epod",
    "vehicle_sourcing",
    "consignee",
    "vehicle_assignment",
    "customer_ledger",
    "generate_lr",
    "product_category",
    "billing_party",
    "rate_master",
    "branch",
    "route",
    "city",
    "user",
    "bank",
    "new_enquiry",
    "original_pod",
    "zone",
    "user_role",
    "analytics",
    "vehicle_type",
    "dashboard",
    "order_confirmation",
    "vendor_balance",
    "master_vendor",
    "driver",
    "loading_memo",
    "consignor",
    "vehicle_status"
  ];
  
  console.log("Sample input pages:", samplePages);
  const transformed = transformPages(samplePages);
  console.log("Transformed pages:", transformed);
  return transformed;
};

// 2️⃣ Provide AuthContext to children
export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    // Initialize from localStorage on first load
    const token = localStorage.getItem('token');
    let userInfo = null;
    
    if (token) {
      try {
        // Check if token is expired
        if (isExpired(token)) {
          localStorage.removeItem('token');
          return { token: null, userInfo: null };
        }
        
        // Decode token to get user info
        const decoded = decodeToken(token);
        if (decoded) {
          // Transform pages from flat array to categorized object
          const transformedPages = transformPages(decoded.pages);
          
          userInfo = {
            username: decoded.username,
            role: decoded.role,
            department: decoded.department,
            pages: transformedPages,
            fields: decoded.fields,
            locations: decoded.locations
          };
        }
      } catch (error) {
        console.error("Error decoding token:", error);
        localStorage.removeItem('token');
        return { token: null, userInfo: null };
      }
    }
    
    return {
      token: token || null,
      userInfo: userInfo
    };
  });

  // 🔐 Auto-logout on token expiration
  useEffect(() => {
    if (auth.token) {
      const checkTokenExpiration = () => {
        if (isExpired(auth.token)) {
          toast.error("Session expired. Please login again.");
          logout();
        }
      };

      // Check immediately
      checkTokenExpiration();

      // Check every minute
      const interval = setInterval(checkTokenExpiration, 60000);
      return () => clearInterval(interval);
    }
  }, [auth.token]);

  const login = async (token) => {
    try {
      // Decode token to get user info
      const decoded = decodeToken(token);
      if (decoded) {
        console.log("Before transformation - Raw decoded token:", decoded);
        
        // Transform pages from flat array to categorized object
        const transformedPages = transformPages(decoded.pages);
        
        console.log("After transformation - Categorized pages:", transformedPages);
        
        const userInfo = {
          username: decoded.username,
          role: decoded.role,
          department: decoded.department,
          pages: transformedPages,
          fields: decoded.fields,
          locations: decoded.locations
        };

        // Store in localStorage (persists across refreshes)
        localStorage.setItem('token', token);
        setAuth({ token, userInfo });
        
        console.log("Login successful - Final user info:", userInfo);
        return { success: true, userInfo };
      } else {
        throw new Error("Failed to decode token");
      }
    } catch (error) {
      console.error("Error during login:", error);
      toast.error("Login failed. Please try again.");
      throw error;
    }
  };

  const logout = () => {
    // Clear localStorage
    localStorage.removeItem('token');
    setAuth({ token: null, userInfo: null });
    // toast.success("Logged out successfully");
  };

  // 🔍 Check if user is super admin (bypasses all checks)
  const isSuperAdmin = () => {
    return auth.userInfo?.role === 'admin' && auth.userInfo?.department === 'admin';
  };

  // 🔍 Check if user has access to a specific page
  const hasPageAccess = (pageId) => {
    // Super admin has access to everything
    if (isSuperAdmin()) {
      return true;
    }
    
    if (!auth.userInfo || !auth.userInfo.pages) {
      return false;
    }
    
    // Check if pageId exists in any category
    const pages = auth.userInfo.pages;
    return Object.values(pages).some(categoryPages => 
      Array.isArray(categoryPages) && categoryPages.includes(pageId)
    );
  };

  // 🔍 Check if user has access to a specific field
  const hasFieldAccess = (fieldId) => {
    // Super admin has access to everything
    if (isSuperAdmin()) {
      return true;
    }
    
    if (!auth.userInfo || !auth.userInfo.fields) {
      return true; // No field restrictions
    }
    return !auth.userInfo.fields.includes(fieldId);
  };

  // 🔍 Check if user has access to a specific location
  const hasLocationAccess = (location) => {
    // Super admin has access to everything
    if (isSuperAdmin()) {
      return true;
    }
    
    if (!auth.userInfo || !auth.userInfo.locations) {
      return true; // No location restrictions
    }
    return auth.userInfo.locations.includes(location);
  };

  // 🔍 Get user's allowed locations for API filtering
  const getAllowedLocations = () => {
    // if (isSuperAdmin()) {
    //   return null; // null means all locations
    // }
    return auth.userInfo?.locations || [];
  };
   
  // 🔍 Get user's restricted fields for column filtering
  const getRestrictedFields = () => {
    if (isSuperAdmin()) {
      return []; // Empty array means no restrictions
    }
    return auth.userInfo?.fields || [];
  };

  // 🔍 Get user's available dashboard categories (object keys)
  const getAvailableDashboardCategories = () => {
    if (isSuperAdmin()) {
      // Super admin has access to all categories
      return [
        "dashboard",
        "analytics", 
        "sales_dashboard",
        "traffic_dashboard",
        "operations_dashboard",
        "finance_dashboard",
        "masters_dashboard"
      ];
    }
    
    if (!auth.userInfo || !auth.userInfo.pages) {
      return [];
    }
    
    // Return the keys of the pages object (dashboard categories user has access to)
    return Object.keys(auth.userInfo.pages);
  };

  // 🔍 Get pages for a specific dashboard category
  const getPagesForCategory = (category) => {
    if (isSuperAdmin()) {
      // Return all pages for the category if super admin
      const allCategories = {
        "dashboard": ["dashboard"],
        "analytics": ["analytics"],
        "sales_dashboard": ["list_enquiry", "rate_confirmation", "order_confirmation"],
        "traffic_dashboard": ["vehicle_sourcing", "vehicle_assignment", "loading_memo"],
        "operations_dashboard": ["generate_lr", "delivery_epod", "original_pod"],
        "finance_dashboard": ["customer_billing", "customer_ledger", "vendor_ledger", "vendor_balance", "vendor_advance"],
        "masters_dashboard": ["vendor_group", "product", "product_category", "branch", "route", "city", "user", "user_role", "zone", "vehicle_type", "master_vendor", "driver", "consignee", "consignor", "vendor_share", "billing_party", "rate_master", "bank"]
      };
      return allCategories[category] || [];
    }
    
    if (!auth.userInfo || !auth.userInfo.pages) {
      return [];
    }
    
    return auth.userInfo.pages[category] || [];
  };

  // Check if user is authenticated
  const isAuthenticated = !!auth.token && !!auth.userInfo;

  // Get loading state
  const isLoading = false; // We don't need loading state for this implementation

  return (
    <AuthContext.Provider value={{ 
      auth, 
      login, 
      logout, 
      hasPageAccess, 
      hasFieldAccess, 
      hasLocationAccess,
      isSuperAdmin,
      getAllowedLocations,
      getRestrictedFields,
      getAvailableDashboardCategories,
      getPagesForCategory,
      isAuthenticated,
      isLoading
    }}>
      {children}
    </AuthContext.Provider>
  );
};

// 3️⃣ Hook for easy access
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};