import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// Configure your API base URL
const API_BASE_URL = 'http://your-laravel-app.com/api'; // Replace with your actual API URL
// For local development: 'http://192.168.1.XXX:8000/api' or use your actual IP

class AuthService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.tokenKey = 'auth_token';
    this.userKey = 'user_data';
    
    // Create axios instance
    this.api = axios.create({
      baseURL: this.baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    // Add request interceptor to include auth token
    this.api.interceptors.request.use(
      async (config) => {
        const token = await this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Add response interceptor to handle token expiration
    this.api.interceptors.response.use(
      (response) => {
        return response;
      },
      async (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          await this.logout();
        }
        return Promise.reject(error);
      }
    );
  }

  // Token management
  async getToken() {
    try {
      return await AsyncStorage.getItem(this.tokenKey);
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }

  async setToken(token) {
    try {
      await AsyncStorage.setItem(this.tokenKey, token);
    } catch (error) {
      console.error('Error setting token:', error);
    }
  }

  async removeToken() {
    try {
      await AsyncStorage.removeItem(this.tokenKey);
    } catch (error) {
      console.error('Error removing token:', error);
    }
  }

  // User data management
  async getUser() {
    try {
      const userData = await AsyncStorage.getItem(this.userKey);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  }

  async setUser(user) {
    try {
      await AsyncStorage.setItem(this.userKey, JSON.stringify(user));
    } catch (error) {
      console.error('Error setting user data:', error);
    }
  }

  async removeUser() {
    try {
      await AsyncStorage.removeItem(this.userKey);
    } catch (error) {
      console.error('Error removing user data:', error);
    }
  }

  // Check if user is authenticated
  async isAuthenticated() {
    const token = await this.getToken();
    const user = await this.getUser();
    return !!(token && user);
  }

  // Register new user
  async register(userData) {
    try {
      const response = await this.api.post('/auth/register', userData);
      
      if (response.data.success) {
        const { user, token } = response.data.data;
        await this.setToken(token);
        await this.setUser(user);
        return { success: true, user, token };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
        errors: error.response?.data?.errors || null,
      };
    }
  }

  // Login user
  async login(email, password) {
    try {
      const response = await this.api.post('/auth/login', {
        email,
        password,
      });

      if (response.data.success) {
        const { user, token } = response.data.data;
        await this.setToken(token);
        await this.setUser(user);
        return { success: true, user, token };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
        errors: error.response?.data?.errors || null,
      };
    }
  }

  // Get current user data
  async getCurrentUser() {
    try {
      const response = await this.api.get('/user');
      
      if (response.data.success) {
        const { user } = response.data.data;
        await this.setUser(user);
        return { success: true, user };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error('Get user error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to get user data',
      };
    }
  }

  // Update user profile
  async updateProfile(profileData) {
    try {
      const response = await this.api.put('/user/profile', profileData);
      
      if (response.data.success) {
        const { user } = response.data.data;
        await this.setUser(user);
        return { success: true, user, message: response.data.message };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error('Update profile error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Profile update failed',
        errors: error.response?.data?.errors || null,
      };
    }
  }

  // Change password
  async changePassword(currentPassword, newPassword, confirmPassword) {
    try {
      const response = await this.api.put('/user/change-password', {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });

      if (response.data.success) {
        // Password changed successfully, user needs to login again
        await this.logout();
        return { success: true, message: response.data.message };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error('Change password error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Password change failed',
        errors: error.response?.data?.errors || null,
      };
    }
  }

  // Forgot password
  async forgotPassword(email) {
    try {
      const response = await this.api.post('/auth/forgot-password', {
        email,
      });

      if (response.data.success) {
        return { success: true, message: response.data.message };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to send reset email',
        errors: error.response?.data?.errors || null,
      };
    }
  }

  // Reset password
  async resetPassword(email, token, password, confirmPassword) {
    try {
      const response = await this.api.post('/auth/reset-password', {
        email,
        token,
        password,
        password_confirmation: confirmPassword,
      });

      if (response.data.success) {
        return { success: true, message: response.data.message };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error('Reset password error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Password reset failed',
        errors: error.response?.data?.errors || null,
      };
    }
  }

  // Logout user
  async logout() {
    try {
      // Try to logout from server
      await this.api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
      // Continue with local logout even if server request fails
    } finally {
      // Clear local storage
      await this.removeToken();
      await this.removeUser();
    }
  }

  // Logout from all devices
  async logoutAll() {
    try {
      const response = await this.api.post('/auth/logout-all');
      
      if (response.data.success) {
        await this.removeToken();
        await this.removeUser();
        return { success: true, message: response.data.message };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error('Logout all error:', error);
      // Clear local storage even if server request fails
      await this.removeToken();
      await this.removeUser();
      return {
        success: false,
        message: error.response?.data?.message || 'Logout failed',
      };
    }
  }
}

export default new AuthService();