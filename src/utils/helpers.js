// Common utility functions

// Format date to readable string
export const formatDate = (date, options = {}) => {
  const defaultOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  };
  
  return new Date(date).toLocaleDateString('en-US', { ...defaultOptions, ...options });
};

// Format currency
export const formatCurrency = (amount, currency = 'INR') => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency,
  }).format(amount);
};

// Format number with commas
export const formatNumber = (number) => {
  return new Intl.NumberFormat('en-IN').format(number);
};

// Capitalize first letter of a word using regex
export const capitalize = (str) => {
  if (!str) return '';
  return str.replace(/^./, (char) => char.toUpperCase()) + str.slice(1).toLowerCase();
};

// Capitalize first letter of all words using regex
export const capitalizeWords = (str) => {
  if (!str) return '';
  return str.replace(/\b\w/g, (char) => char.toUpperCase());
};

// Capitalize all letters
export const capitalizeAllLetters = (str) => {
  if (!str) return '';
  return str.toUpperCase();
};

// Validate and ensure positive numbers only using regex
export const validatePositiveNumber = (value, min = 0) => {
  if (value === '' || value === null || value === undefined) return '';
  
  // Regex to validate positive numbers (including decimals)
  const positiveNumberRegex = /^\d+(\.\d+)?$/;
  if (!positiveNumberRegex.test(value)) return '';
  
  const num = parseFloat(value);
  return Math.max(min, num);
};

// Prevent non-numeric characters from being entered
export const preventNonNumericInput = (e, maxDecimals = 2) => {
  const char = e.key;
  const currentValue = e.target.value;
  
  // Allow: backspace, delete, tab, escape, enter, home, end, left, right, up, down
  if (['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'Home', 'End', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(char)) {
    return;
  }
  
  // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X, Ctrl+Z
  if (e.ctrlKey || e.metaKey) {
    return;
  }
  
  // Allow only digits and decimal point
  if (!/^[0-9.]$/.test(char)) {
    e.preventDefault();
    return;
  }
  
  // Prevent multiple decimal points
  if (char === '.' && currentValue.includes('.')) {
    e.preventDefault();
    return;
  }
  
  // Check decimal places limit
  if (char !== '.' && currentValue.includes('.')) {
    const decimalPart = currentValue.split('.')[1];
    if (decimalPart && decimalPart.length >= maxDecimals) {
      e.preventDefault();
      return;
    }
  }
};

// Handle positive number input change with decimal limit using regex
export const handlePositiveNumberChange = (e, min = 0, maxDecimals = 2) => {
  const value = e.target.value;
  if (value === '') {
    e.target.value = '';
    return;
  }
  
  // Remove any non-numeric characters except decimal point (fallback)
  const cleanValue = value.replace(/[^0-9.]/g, '');
  
  // Handle multiple decimal points
  const parts = cleanValue.split('.');
  if (parts.length > 2) {
    e.target.value = parts[0] + '.' + parts.slice(1).join('');
    return;
  }
  
  // Limit decimal places
  if (parts.length === 2 && parts[1].length > maxDecimals) {
    e.target.value = parts[0] + '.' + parts[1].substring(0, maxDecimals);
    return;
  }
  
  const num = parseFloat(cleanValue);
  if (!isNaN(num) && num >= min) {
    // Round to maxDecimals decimal places
    e.target.value = Math.round(num * Math.pow(10, maxDecimals)) / Math.pow(10, maxDecimals);
  } else if (!isNaN(num) && num < min) {
    e.target.value = min;
  }
};

// Generate random string using regex-friendly approach
export const generateRandomString = (length = 8, pattern = 'alphanumeric') => {
  const patterns = {
    alphanumeric: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
    numeric: '0123456789',
    alphabetic: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
    lowercase: 'abcdefghijklmnopqrstuvwxyz0123456789'
  };
  
  const chars = patterns[pattern] || patterns.alphanumeric;
  return Array.from({ length }, () => chars.charAt(Math.floor(Math.random() * chars.length))).join('');
};

// Debounce function
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Throttle function
export const throttle = (func, limit) => {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Deep clone object
export const deepClone = (obj) => {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime());
  if (obj instanceof Array) return obj.map(item => deepClone(item));
  if (typeof obj === 'object') {
    const clonedObj = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key]);
      }
    }
    return clonedObj;
  }
};

// Check if object is empty
export const isEmpty = (obj) => {
  if (obj == null) return true;
  if (Array.isArray(obj) || typeof obj === 'string') return obj.length === 0;
  if (typeof obj === 'object') return Object.keys(obj).length === 0;
  return false;
};

// Get nested object property safely
export const getNestedProperty = (obj, path, defaultValue = null) => {
  return path.split('.').reduce((current, key) => {
    return current && current[key] !== undefined ? current[key] : defaultValue;
  }, obj);
};

// Remove duplicates from array
export const removeDuplicates = (array, key = null) => {
  if (!key) return [...new Set(array)];
  return array.filter((item, index, self) => 
    index === self.findIndex(t => t[key] === item[key])
  );
};

// Group array by key
export const groupBy = (array, key) => {
  return array.reduce((groups, item) => {
    const group = item[key];
    groups[group] = groups[group] || [];
    groups[group].push(item);
    return groups;
  }, {});
};

// Sort array by key
export const sortBy = (array, key, direction = 'asc') => {
  return [...array].sort((a, b) => {
    if (direction === 'desc') {
      return a[key] > b[key] ? -1 : a[key] < b[key] ? 1 : 0;
    }
    return a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0;
  });
};

// Generate pagination info
export const generatePagination = (currentPage, totalPages, maxVisible = 5) => {
  const pages = [];
  const start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  const end = Math.min(totalPages, start + maxVisible - 1);
  
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }
  
  return {
    pages,
    hasPrev: currentPage > 1,
    hasNext: currentPage < totalPages,
    prevPage: currentPage - 1,
    nextPage: currentPage + 1,
  };
};

// Regex-based utility functions

// Validate email using regex
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate phone number using regex
export const isValidPhone = (phone) => {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
};

// Validate URL using regex
export const isValidUrl = (url) => {
  const urlRegex = /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/;
  return urlRegex.test(url);
};

// Remove special characters using regex
export const removeSpecialChars = (str, keepSpaces = true) => {
  const pattern = keepSpaces ? /[^a-zA-Z0-9\s]/g : /[^a-zA-Z0-9]/g;
  return str.replace(pattern, '');
};

// Extract numbers from string using regex
export const extractNumbers = (str) => {
  const numbers = str.match(/\d+/g);
  return numbers ? numbers.map(Number) : [];
};

// Validate alphanumeric string using regex
export const isAlphanumeric = (str) => {
  const alphanumericRegex = /^[a-zA-Z0-9]+$/;
  return alphanumericRegex.test(str);
};

// Format string to slug using regex
export const toSlug = (str) => {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
};

// Validate Indian PIN code using regex
export const isValidPinCode = (pinCode) => {
  const pinRegex = /^[1-9][0-9]{5}$/;
  return pinRegex.test(pinCode);
};

// Validate Indian PAN number using regex
export const isValidPAN = (pan) => {
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  return panRegex.test(pan);
};

// Validate Indian Aadhaar number using regex
export const isValidAadhaar = (aadhaar) => {
  const aadhaarRegex = /^[2-9]{1}[0-9]{11}$/;
  return aadhaarRegex.test(aadhaar.replace(/\s/g, ''));
};

// Timezone utility functions
export const convertToUTC = (date) => {
  if (!date) return null;
  return new Date(date).toISOString();
};

export const convertFromUTC = (utcDate, timezone = Intl.DateTimeFormat().resolvedOptions().timeZone) => {
  if (!utcDate) return null;
  return new Date(utcDate).toLocaleString('en-GB', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
};

export const formatDateForAPI = (date) => {
  if (!date) return null;
  // Ensure the date is treated as local time and converted to UTC
  const localDate = new Date(date);
  return localDate.toISOString();
};

// Timezone conversion utilities using date-fns
import { format, parseISO, isValid } from 'date-fns';

/**
 * Convert UTC datetime string to user's local timezone for display
 * @param {string} utcDateTimeString - UTC datetime string from API (e.g., "2025-09-05T18:30:00.000Z")
 * @param {string} formatString - Display format (default: "dd-MM-yyyy HH:mm")
 * @returns {string|null} - Formatted datetime string in user's local timezone
 */
export const convertUTCToLocal = (utcDateTimeString, formatString = "dd-MM-yyyy HH:mm") => {
  if (!utcDateTimeString) return null;
  
  try {
    // Parse the UTC datetime string
    const utcDate = parseISO(utcDateTimeString);
    
    // Check if the date is valid
    if (!isValid(utcDate)) {
      console.warn('Invalid datetime string:', utcDateTimeString);
      return null;
    }
    
    // Format to user's local timezone
    return format(utcDate, formatString);
  } catch (error) {
    console.error('Error converting UTC to local time:', error);
    return null;
  }
};

/**
 * Convert UTC datetime string to user's local timezone for display with time
 * @param {string} utcDateTimeString - UTC datetime string from API
 * @returns {string|null} - Formatted datetime string with time
 */
export const convertUTCToLocalWithTime = (utcDateTimeString) => {
  return convertUTCToLocal(utcDateTimeString, "dd-MM-yyyy HH:mm");
};

/**
 * Convert UTC datetime string to user's local timezone for display (date only)
 * @param {string} utcDateTimeString - UTC datetime string from API
 * @returns {string|null} - Formatted date string
 */
export const convertUTCToLocalDateOnly = (utcDateTimeString) => {
  return convertUTCToLocal(utcDateTimeString, "dd-MM-yyyy");
};

/**
 * Convert UTC datetime string to user's local timezone for display (time only)
 * @param {string} utcDateTimeString - UTC datetime string from API
 * @returns {string|null} - Formatted time string
 */
export const convertUTCToLocalTimeOnly = (utcDateTimeString) => {
  return convertUTCToLocal(utcDateTimeString, "HH:mm");
};

/**
 * Convert UTC datetime string to user's local timezone for display (full format)
 * @param {string} utcDateTimeString - UTC datetime string from API
 * @returns {string|null} - Formatted datetime string with full details
 */
export const convertUTCToLocalFull = (utcDateTimeString) => {
  return convertUTCToLocal(utcDateTimeString, "dd-MM-yyyy 'at' HH:mm:ss");
};

/**
 * Get user's current timezone
 * @returns {string} - User's timezone (e.g., "Asia/Kolkata")
 */
export const getUserTimezone = () => {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
};

/**
 * Check if a datetime string is in UTC format
 * @param {string} dateTimeString - Datetime string to check
 * @returns {boolean} - True if string is in UTC format
 */
export const isUTCFormat = (dateTimeString) => {
  if (!dateTimeString) return false;
  return dateTimeString.endsWith('Z') || dateTimeString.includes('T');
};

/**
 * Parse date strings in dd-mm-yyyy format to proper Date objects
 * @param {string} dateString - Date string in dd-mm-yyyy HH:MM format
 * @returns {Date|null} - Parsed Date object or null if invalid
 */
export const parseDateString = (dateString) => {
  if (!dateString) return null;
  
  try {
    // Handle dd-mm-yyyy HH:MM format
    if (dateString.includes('-') && dateString.includes(' ')) {
      const [datePart, timePart] = dateString.split(' ');
      const [day, month, year] = datePart.split('-');
      const [hours, minutes] = timePart.split(':');
      
      // Create date in yyyy-mm-dd format for proper parsing
      const isoString = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}T${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}:00`;
      return new Date(isoString);
    }
    
    // Fallback to default Date parsing
    return new Date(dateString);
  } catch (error) {
    console.warn('Error parsing date:', dateString, error);
    return null;
  }
};
