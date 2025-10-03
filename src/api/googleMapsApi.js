// API Configuration
export const API_CONFIG = {
  // Backend API base URL
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  
  // Google Maps API endpoints (proxied through backend)
  GOOGLE_MAPS: {
    PLACES_AUTOCOMPLETE: '/places/autocomplete',
    PLACE_DETAILS: '/places/details',
    GEOCODE_SEARCH: '/geocode/search',
    GEOCODE_REVERSE: '/geocode/reverse',
    DISTANCE: '/distance',
    HEALTH_CHECK: '/health'
  }
};

// Helper function to build full API URLs
export const buildApiUrl = (endpoint) => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// Helper function to build Google Maps API URLs
export const buildGoogleMapsUrl = (endpoint) => {
  return buildApiUrl(API_CONFIG.GOOGLE_MAPS[endpoint]);
};
