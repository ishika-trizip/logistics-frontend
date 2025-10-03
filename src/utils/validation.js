import * as yup from 'yup';

// Common validation patterns
export const validationPatterns = {
  email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  phone: /^[0-9+\-\s()]+$/,
  username: /^[a-zA-Z0-9._-]+$/,
  name: /^[a-zA-Z\s]+$/,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
  alphanumeric: /^[a-zA-Z0-9]+$/,
  numeric: /^[0-9]+$/,
  decimal: /^\d+(\.\d{1,2})?$/,
};

// Common validation messages
export const validationMessages = {
  required: 'This field is required',
  email: 'Please enter a valid email address',
  phone: 'Please enter a valid phone number',
  username: 'Username can only contain letters, numbers, dots, underscores, and hyphens',
  name: 'Name can only contain letters and spaces',
  password: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
  minLength: (min) => `Must be at least ${min} characters`,
  maxLength: (max) => `Must be less than ${max} characters`,
  min: (min) => `Must be at least ${min}`,
  max: (max) => `Must be less than ${max}`,
  match: 'Values must match',
  oneOf: 'Must be one of the allowed values',
};

// Helper function to create common field validations
export const createFieldValidation = (type, options = {}) => {
  const {
    required = true,
    minLength,
    maxLength,
    min,
    max,
    pattern,
    customMessage,
  } = options;

  let field = yup.string();

  // Add required validation
  if (required) {
    field = field.required(validationMessages.required);
  }

  // Add type-specific validations
  switch (type) {
    case 'email':
      field = field.email(validationMessages.email);
      break;
    case 'phone':
      field = field.matches(validationPatterns.phone, validationMessages.phone);
      break;
    case 'username':
      field = field.matches(validationPatterns.username, validationMessages.username);
      break;
    case 'name':
      field = field.matches(validationPatterns.name, validationMessages.name);
      break;
    case 'password':
      field = field.matches(validationPatterns.password, validationMessages.password);
      break;
    case 'alphanumeric':
      field = field.matches(validationPatterns.alphanumeric, 'Must contain only letters and numbers');
      break;
    case 'numeric':
      field = field.matches(validationPatterns.numeric, 'Must contain only numbers');
      break;
    case 'decimal':
      field = field.matches(validationPatterns.decimal, 'Must be a valid decimal number');
      break;
  }

  // Add length validations
  if (minLength) {
    field = field.min(minLength, validationMessages.minLength(minLength));
  }
  if (maxLength) {
    field = field.max(maxLength, validationMessages.maxLength(maxLength));
  }

  // Add custom pattern validation
  if (pattern) {
    field = field.matches(pattern, customMessage || 'Invalid format');
  }

  // Add min/max for numbers
  if (min !== undefined) {
    field = field.min(min, validationMessages.min(min));
  }
  if (max !== undefined) {
    field = field.max(max, validationMessages.max(max));
  }

  return field;
};

// Helper function to create confirmation field validation
export const createConfirmationField = (refField, message = validationMessages.match) => {
  return yup.string().oneOf([yup.ref(refField)], message);
};

// Helper function to validate form data
export const validateFormData = async (schema, data) => {
  try {
    await schema.validate(data, { abortEarly: false });
    return { isValid: true, errors: {} };
  } catch (error) {
    const errors = {};
    error.inner.forEach((err) => {
      if (err.path) {
        errors[err.path] = err.message;
      }
    });
    return { isValid: false, errors };
  }
};
