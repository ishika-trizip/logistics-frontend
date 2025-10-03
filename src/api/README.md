# API Structure Documentation

This directory contains the API configuration and service files for the application.

## Structure

```
src/api/
├── config.js          # Axios configuration with interceptors
├── auth.js            # Authentication API endpoints
├── index.js           # Main API exports
└── README.md          # This documentation
```

## Configuration

### Axios Instance (`config.js`)

The main Axios instance is configured with:

- **Base URL**: Environment variable `VITE_API_BASE_URL` or default `http://localhost:8000/api`
- **Timeout**: 10 seconds
- **Default Headers**: `Content-Type: application/json`
- **Request Interceptor**: Adds auth token automatically
- **Response Interceptor**: Handles errors and shows toast notifications

### Request Interceptor

- Automatically adds `Authorization: Bearer <token>` header
- Logs requests in development mode
- Handles request errors

### Response Interceptor

- Logs responses in development mode
- Handles different HTTP status codes:
  - `401`: Unauthorized - clears token and redirects to login
  - `403`: Forbidden - shows access denied message
  - `404`: Not Found - shows resource not found message
  - `422`: Validation Error - shows validation messages
  - `500`: Server Error - shows server error message
- Shows toast notifications for errors
- Handles network errors

## API Services

### Authentication (`auth.js`)

Available endpoints:

- `login(credentials)` - User login
- `refreshToken()` - Refresh access token
- `getProfile()` - Get user profile
- `updateProfile(profileData)` - Update user profile
- `changePassword(passwordData)` - Change password
- `verifyToken(token)` - Verify token validity

## Usage Examples

### Using API Services

```javascript
import { authAPI } from '@/api';

// Login
const result = await authAPI.login({
  username: 'user@example.com',
  password: 'password123'
});

// Get profile
const profile = await authAPI.getProfile();
```

### Using Custom Hooks

```javascript
import { useAuth } from '@/hooks';

function LoginComponent() {
  const { login, loading, error } = useAuth();
  
  const handleLogin = async (credentials) => {
    const result = await login(credentials);
    if (result.success) {
      // Handle success
    }
  };
}
```

### Using Generic API Hook

```javascript
import { useAPI } from '@/hooks';

function DataComponent() {
  const { get, post, loading, error, data } = useAPI();
  
  const fetchData = async () => {
    const result = await get('/api/data');
    if (result.success) {
      // Handle success
    }
  };
}
```

## Error Handling

All API calls are wrapped with proper error handling:

1. **Network Errors**: Shows "Network error" message
2. **Server Errors**: Shows specific error messages from server
3. **Validation Errors**: Shows field-specific validation messages
4. **Authentication Errors**: Automatically redirects to login

## Environment Variables

Required environment variables:

```env
VITE_API_BASE_URL=http://localhost:5000
```

## Adding New API Services

1. Create a new service file in `src/api/` (e.g., `user.js`)
2. Define your API endpoints
3. Export the service in `src/api/index.js`
4. Create corresponding custom hooks in `src/hooks/`
5. Add validation schemas in `src/validations/`

Example:

```javascript
// src/api/user.js
import api from './config';

export const userAPI = {
  getUsers: () => api.get('/api/users'),
  createUser: (userData) => api.post('/api/users', userData),
  updateUser: (id, userData) => api.put(`/api/users/${id}`, userData),
  deleteUser: (id) => api.delete(`/api/users/${id}`),
};
```

## Best Practices

1. **Always use the configured Axios instance** from `config.js`
2. **Handle errors appropriately** - the interceptors handle most cases
3. **Use custom hooks** for complex API operations
4. **Validate data** before sending to API
5. **Use TypeScript** for better type safety (if applicable)
6. **Test API calls** with proper mocking
7. **Document API endpoints** and their expected data structures
