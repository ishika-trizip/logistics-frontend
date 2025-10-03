// API Endpoints
export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    LOGIN: '/login',
    REFRESH_TOKEN: '/refresh-token',
    PROFILE: '/profile',
    CHANGE_PASSWORD: '/change-password',
    VERIFY_TOKEN: '/verify-token',
  },
  
  // Dashboard endpoints
  DASHBOARD: {
    SALES: '/dashboard/sales',
    TRAFFIC: '/dashboard/traffic',
    FINANCE: '/dashboard/finance',
    OPERATIONS: '/dashboard/operations',
    MASTERS: '/dashboard/masters',
  },
  
  // Master data endpoints
  MASTERS: {
    VENDORS: '/masters/vendors',
    PRODUCTS: '/masters/products',
    BRANCHES: '/masters/branches',
    ROUTES: '/masters/routes',
    CITIES: '/masters/cities',
    USERS: '/masters/users',
    VEHICLES: '/masters/vehicles',
    BANKS: '/masters/banks',
  },
  
  // Business logic endpoints
  BUSINESS: {
    ENQUIRIES: '/enquiries',
    CREATE_INDENT: '/create_indent',
    DELETE_INDENT: '/delete_indent',
    RATES: '/rates',
    ORDERS: '/orders',
    VEHICLES: '/vehicles',
    BILLING: '/billing',
    LEDGERS: '/ledgers',
  },
};

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
};

// User Roles
export const USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  MANAGER: 'manager',
  USER: 'user',
  ZONAL_HEAD: 'zonal head',
  REGIONAL_HEAD: 'regional head',
};

// Departments
export const DEPARTMENTS = {
  ADMIN: 'admin',
  SALES: 'sales',
  TRAFFIC: 'traffic',
  FINANCE: 'finance',
  OPERATIONS: 'operations',
  HR: 'hr',
  IT: 'it',
};

// Page Categories
export const PAGE_CATEGORIES = {
  DASHBOARD: 'dashboard',
  ANALYTICS: 'analytics',
  SALES_DASHBOARD: 'sales_dashboard',
  TRAFFIC_DASHBOARD: 'traffic_dashboard',
  FINANCE_DASHBOARD: 'finance_dashboard',
  OPERATIONS_DASHBOARD: 'operations_dashboard',
  MASTERS_DASHBOARD: 'masters_dashboard',
};

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  THEME: 'theme',
  SIDEBAR_STATE: 'sidebar_state',
  FILTERS: 'filters',
  PREFERENCES: 'preferences',
};

// API Configuration
export const API_CONFIG = {
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_FILE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
  MAX_VISIBLE_PAGES: 5,
};

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM DD, YYYY',
  DISPLAY_WITH_TIME: 'MMM DD, YYYY hh:mm A',
  API: 'YYYY-MM-DD',
  API_WITH_TIME: 'YYYY-MM-DD HH:mm:ss',
  TIME_ONLY: 'hh:mm A',
  DATE_ONLY: 'MMM DD',
};

// Validation Rules
export const VALIDATION_RULES = {
  EMAIL: {
    MAX_LENGTH: 100,
    PATTERN: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  },
  USERNAME: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 50,
    PATTERN: /^[a-zA-Z0-9._-]+$/,
  },
  PASSWORD: {
    MIN_LENGTH: 8,
    MAX_LENGTH: 100,
    PATTERN: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
  },
  EMAIL: {
    MAX_LENGTH: 100,
    PATTERN: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  },
  PHONE: {
    MIN_LENGTH: 10,
    MAX_LENGTH: 15,
    PATTERN: /^[0-9+\-\s()]+$/,
  },
  NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 50,
    PATTERN: /^[a-zA-Z\s]+$/,
  },
};
