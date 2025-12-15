# Backend API Integration Guide

This document explains how the mobile app integrates with the SportsHub backend API.

## API Configuration

### Base URL

The API base URL is configured in `src/services/api.js`:

- **Development (iOS Simulator)**: `http://localhost:4000/api`
- **Development (Android Emulator)**: `http://10.0.2.2:4000/api`
- **Development (Physical Device)**: Update to your computer's IP address (e.g., `http://192.168.1.100:4000/api`)
- **Production**: Update with your production API URL

### For Physical Device Testing

If testing on a physical device, you need to:

1. Find your computer's IP address:

   ```bash
   # macOS/Linux
   ifconfig | grep "inet "

   # Windows
   ipconfig
   ```

2. Update `src/services/api.js`:

   ```javascript
   if (Platform.OS === 'android') {
     return 'http://YOUR_IP_ADDRESS:4000/api'; // e.g., 'http://192.168.1.100:4000/api'
   } else {
     return 'http://YOUR_IP_ADDRESS:4000/api'; // e.g., 'http://192.168.1.100:4000/api'
   }
   ```

3. Ensure your backend server is running and accessible from your device
4. Make sure your device and computer are on the same network

## Authentication Endpoints

All authentication endpoints are integrated in `src/services/authService.ts`:

### 1. Register User

- **Endpoint**: `POST /api/auth/register`
- **Usage**: `authService.signup(userData)`
- **Data Transformation**:
  - `phoneNumber` (with country code) → `phone` (digits only, 10-15 digits)
  - `role` (single string) → `role` (array)
  - All other fields map directly

### 2. Login

- **Endpoint**: `POST /api/auth/login`
- **Usage**: `authService.login(email, password)`
- **Returns**: User data and JWT token (automatically saved to AsyncStorage)

### 3. Forgot Password

- **Endpoint**: `POST /api/auth/forgot-password`
- **Usage**: `authService.forgotPassword(email)`
- **Note**: OTP is logged to backend console in development

### 4. Verify OTP

- **Endpoint**: `POST /api/auth/verify-otp`
- **Usage**: `authService.verifyOTP(email, otp)`

### 5. Reset Password

- **Endpoint**: `POST /api/auth/reset-password`
- **Usage**: `authService.resetPassword(email, otp, newPassword)`

### 6. Get Profile

- **Endpoint**: `GET /api/auth/profile`
- **Usage**: `authService.getProfile()`
- **Requires**: Valid JWT token in Authorization header

## Data Format Mapping

### Registration Data

**Frontend Format** (RegisterScreen2):

```javascript
{
  fullName: "John Doe",
  email: "john@example.com",
  password: "password123",
  confirmPassword: "password123",
  phoneNumber: "+11234567890",  // With country code
  city: "New York",
  role: "Player",  // Single string
  gender: "Male",
  favoriteSports: ["cricket", "football"]
}
```

**Backend Format** (Transformed by authService):

```javascript
{
  fullName: "John Doe",
  email: "john@example.com",
  password: "password123",
  confirmPassword: "password123",
  phone: "1234567890",  // Digits only
  city: "New York",
  role: ["Player"],  // Array
  gender: "Male",
  favoriteSports: ["cricket", "football"]
}
```

## Token Management

The `authService` automatically:

- Saves JWT token to AsyncStorage after login/register
- Saves user data to AsyncStorage
- Adds token to Authorization header for authenticated requests
- Removes token on 401 errors (token expired/invalid)

## Error Handling

All API methods return a consistent format:

```typescript
{
  success: boolean;
  message?: string;
  data?: any;
  errors?: string[];
}
```

Error messages are extracted from:

1. `error.response.data.message` (single error message)
2. `error.response.data.errors[0]` (first validation error)
3. Fallback message

## Testing

### Start Backend Server

```bash
cd backend
npm run dev
```

### Test on Simulator/Emulator

1. Ensure backend is running on port 4000
2. Run the mobile app
3. API calls will automatically use the correct base URL

### Test on Physical Device

1. Find your computer's IP address
2. Update `src/services/api.js` with your IP
3. Ensure device and computer are on same network
4. Start backend server
5. Run the mobile app

## Troubleshooting

### Connection Refused

- Ensure backend server is running
- Check if port 4000 is correct
- For Android emulator, use `10.0.2.2` instead of `localhost`

### CORS Errors

- Backend should have CORS enabled (already configured)
- Check backend `server.ts` for CORS settings

### 401 Unauthorized

- Token may be expired
- Check if token is being saved correctly
- Verify token format in Authorization header

### Validation Errors

- Check backend validation requirements
- Ensure all required fields are provided
- Check data format matches backend expectations

## API Response Examples

### Successful Registration

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "...",
      "fullName": "John Doe",
      "email": "john@example.com",
      "role": ["Player"],
      ...
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Error Response

```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    "Full name must be at least 2 characters",
    "Passwords do not match"
  ]
}
```
