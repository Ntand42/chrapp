# CHR Connect HR - Mobile Authentication Integration

This directory contains the React Native/Expo authentication integration for the CHR Connect HR system.

## 🚀 Features

- **Complete Authentication Flow**: Login, registration, forgot password, reset password
- **Token-based Authentication**: Using Laravel Sanctum
- **Secure Token Storage**: AsyncStorage with automatic token management
- **Auto Token Refresh**: Automatic handling of expired tokens
- **Context-based State Management**: React Context for global auth state
- **Form Validation**: Client-side validation with error handling
- **Loading States**: Proper loading indicators and disabled states
- **Error Handling**: Comprehensive error handling and user feedback

## 📦 Installation

### 1. Install Dependencies

```bash
npm install @react-native-async-storage/async-storage axios
```

Or with yarn:

```bash
yarn add @react-native-async-storage/async-storage axios
```

### 2. Setup AsyncStorage (React Native CLI projects)

For React Native CLI projects, you need to link AsyncStorage:

```bash
cd ios && pod install
```

For Expo projects, AsyncStorage is included by default.

### 3. Copy Integration Files

Copy the following files to your React Native project:

- `services/AuthService.js` → `src/services/AuthService.js`
- `contexts/AuthContext.js` → `src/contexts/AuthContext.js`
- `screens/LoginScreen.js` → `src/screens/auth/LoginScreen.js`
- `screens/ForgotPasswordScreen.js` → `src/screens/auth/ForgotPasswordScreen.js`
- `screens/ResetPasswordScreen.js` → `src/screens/auth/ResetPasswordScreen.js`

## ⚙️ Configuration

### 1. Update API Base URL

In `services/AuthService.js`, update the `API_BASE_URL`:

```javascript
// For production
const API_BASE_URL = 'https://your-domain.com/api';

// For local development
const API_BASE_URL = 'http://192.168.1.100:8000/api'; // Use your actual IP
```

### 2. Setup Navigation

Add the auth screens to your navigation stack:

```javascript
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';

import LoginScreen from './src/screens/auth/LoginScreen';
import ForgotPasswordScreen from './src/screens/auth/ForgotPasswordScreen';
import ResetPasswordScreen from './src/screens/auth/ResetPasswordScreen';
import HomeScreen from './src/screens/HomeScreen'; // Your main app screen

const Stack = createStackNavigator();

const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
  </Stack.Navigator>
);

const AppStack = () => (
  <Stack.Navigator>
    <Stack.Screen name="Home" component={HomeScreen} />
    {/* Add your other app screens here */}
  </Stack.Navigator>
);

const AppNavigator = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />; // Create a loading screen component
  }

  return isAuthenticated ? <AppStack /> : <AuthStack />;
};

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}
```

## 🔧 Usage

### Using the Auth Context

```javascript
import { useAuth } from '../contexts/AuthContext';

const MyComponent = () => {
  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    register,
    updateProfile,
    clearError,
  } = useAuth();

  // Use the auth state and methods
};
```

### Login Example

```javascript
const handleLogin = async () => {
  const result = await login(email, password);
  
  if (result.success) {
    // Login successful - navigation handled automatically
    console.log('Login successful');
  } else {
    // Handle error
    Alert.alert('Login Failed', result.message);
  }
};
```

### Registration Example

```javascript
const handleRegister = async () => {
  const result = await register({
    first_name: firstName,
    last_name: lastName,
    email: email,
    password: password,
    password_confirmation: confirmPassword,
    phone: phone,
  });
  
  if (result.success) {
    // Registration successful
    console.log('Registration successful');
  } else {
    // Handle error
    Alert.alert('Registration Failed', result.message);
  }
};
```

## 🌐 API Endpoints

The following API endpoints are available:

### Public Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Send password reset email
- `POST /api/auth/reset-password` - Reset password with token

### Protected Endpoints (require authentication)
- `GET /api/user` - Get current user
- `PUT /api/user/profile` - Update user profile
- `PUT /api/user/change-password` - Change password
- `POST /api/auth/logout` - Logout current session
- `POST /api/auth/logout-all` - Logout all sessions

## 🔒 Security Features

- **Token Expiration Handling**: Automatic logout on token expiration
- **Secure Storage**: Tokens stored securely using AsyncStorage
- **Request Interceptors**: Automatic token inclusion in API requests
- **Response Interceptors**: Automatic error handling for auth failures
- **Input Validation**: Client-side validation for all forms
- **Password Visibility Toggle**: Secure password input with visibility option

## 🛠️ Customization

### Styling
All screens use StyleSheet for styling. You can customize the styles by modifying the `styles` object in each screen component.

### Error Handling
The `AuthContext` provides a centralized error state. You can customize error handling by modifying the error handling logic in the context.

### Loading States
Loading states are managed in the context and can be customized for different operations.

## 📱 Testing

### Local Development
1. Start your Laravel development server:
   ```bash
   php artisan serve --host=0.0.0.0 --port=8000
   ```

2. Update the API_BASE_URL in AuthService.js to use your computer's IP address:
   ```javascript
   const API_BASE_URL = 'http://192.168.1.100:8000/api';
   ```

3. Test the authentication flow in your React Native app.

### Production Testing
1. Deploy your Laravel API to a production server
2. Update the API_BASE_URL to your production URL
3. Test all authentication flows

## 🐛 Troubleshooting

### Common Issues

1. **Network Request Failed**
   - Check if the API URL is correct and accessible
   - Ensure your device/simulator can reach the API server
   - For iOS simulator, use localhost; for Android emulator, use 10.0.2.2

2. **Token Not Persisting**
   - Ensure AsyncStorage is properly installed and linked
   - Check for any AsyncStorage errors in the console

3. **Authentication Errors**
   - Verify the Laravel Sanctum configuration
   - Check that the User model has the HasApiTokens trait
   - Ensure the API routes are properly protected with auth:sanctum middleware

4. **Password Reset Not Working**
   - Configure Laravel mail settings in .env
   - Check that the password reset routes are accessible
   - Verify email configuration for sending reset emails

## 📄 License

This integration is part of the CHR Connect HR system and follows the same licensing terms.