import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AuthService from '../resources/mobile-app-integration/services/AuthService';

// Auth context
const AuthContext = createContext();

// Auth actions
const AUTH_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_USER: 'SET_USER',
  SET_TOKEN: 'SET_TOKEN',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGOUT: 'LOGOUT',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
};

// Initial state
const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

// Auth reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };

    case AUTH_ACTIONS.SET_USER:
      return {
        ...state,
        user: action.payload,
        isAuthenticated: !!action.payload,
      };

    case AUTH_ACTIONS.SET_TOKEN:
      return {
        ...state,
        token: action.payload,
      };

    case AUTH_ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };

    case AUTH_ACTIONS.LOGOUT:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };

    case AUTH_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };

    case AUTH_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };

    default:
      return state;
  }
};

// Auth provider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check authentication status on app start
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });

      const isAuth = await AuthService.isAuthenticated();

      if (isAuth) {
        const user = await AuthService.getUser();
        const token = await AuthService.getToken();

        if (user && token) {
          dispatch({
            type: AUTH_ACTIONS.LOGIN_SUCCESS,
            payload: { user, token },
          });
        } else {
          dispatch({ type: AUTH_ACTIONS.LOGOUT });
        }
      } else {
        dispatch({ type: AUTH_ACTIONS.LOGOUT });
      }
    } catch (error) {
      console.error('Auth check error:', error);
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
    } finally {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
    }
  };

  const register = async (userData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });

      const result = await AuthService.register(userData);

      if (result.success) {
        dispatch({
          type: AUTH_ACTIONS.LOGIN_SUCCESS,
          payload: { user: result.user, token: result.token },
        });
        return { success: true };
      } else {
        dispatch({
          type: AUTH_ACTIONS.SET_ERROR,
          payload: result.message || 'Registration failed',
        });
        return { success: false, message: result.message, errors: result.errors };
      }
    } catch (error) {
      console.error('Registration error:', error);
      dispatch({
        type: AUTH_ACTIONS.SET_ERROR,
        payload: 'Registration failed',
      });
      return { success: false, message: 'Registration failed' };
    }
  };

  const login = async (email, password) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });

      const result = await AuthService.login(email, password);

      if (result.success) {
        dispatch({
          type: AUTH_ACTIONS.LOGIN_SUCCESS,
          payload: { user: result.user, token: result.token },
        });
        return { success: true };
      } else {
        dispatch({
          type: AUTH_ACTIONS.SET_ERROR,
          payload: result.message || 'Login failed',
        });
        return { success: false, message: result.message, errors: result.errors };
      }
    } catch (error) {
      console.error('Login error:', error);
      dispatch({
        type: AUTH_ACTIONS.SET_ERROR,
        payload: 'Login failed',
      });
      return { success: false, message: 'Login failed' };
    }
  };

  const logout = async () => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      await AuthService.logout();
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
    } catch (error) {
      console.error('Logout error:', error);
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
    }
  };

  const updateProfile = async (profileData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });

      const result = await AuthService.updateProfile(profileData);

      if (result.success) {
        dispatch({
          type: AUTH_ACTIONS.SET_USER,
          payload: result.user,
        });
        return { success: true, message: result.message };
      } else {
        dispatch({
          type: AUTH_ACTIONS.SET_ERROR,
          payload: result.message || 'Profile update failed',
        });
        return { success: false, message: result.message, errors: result.errors };
      }
    } catch (error) {
      console.error('Update profile error:', error);
      dispatch({
        type: AUTH_ACTIONS.SET_ERROR,
        payload: 'Profile update failed',
      });
      return { success: false, message: 'Profile update failed' };
    }
  };

  const changePassword = async (currentPassword, newPassword, confirmPassword) => {
    try {
      dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });

      const result = await AuthService.changePassword(
        currentPassword,
        newPassword,
        confirmPassword
      );

      if (result.success) {
        // User will be logged out and needs to login again
        dispatch({ type: AUTH_ACTIONS.LOGOUT });
        return { success: true, message: result.message };
      } else {
        dispatch({
          type: AUTH_ACTIONS.SET_ERROR,
          payload: result.message || 'Password change failed',
        });
        return { success: false, message: result.message, errors: result.errors };
      }
    } catch (error) {
      console.error('Change password error:', error);
      dispatch({
        type: AUTH_ACTIONS.SET_ERROR,
        payload: 'Password change failed',
      });
      return { success: false, message: 'Password change failed' };
    }
  };

  const forgotPassword = async (email) => {
    try {
      dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });

      const result = await AuthService.forgotPassword(email);

      if (result.success) {
        return { success: true, message: result.message };
      } else {
        dispatch({
          type: AUTH_ACTIONS.SET_ERROR,
          payload: result.message || 'Failed to send reset email',
        });
        return { success: false, message: result.message, errors: result.errors };
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      dispatch({
        type: AUTH_ACTIONS.SET_ERROR,
        payload: 'Failed to send reset email',
      });
      return { success: false, message: 'Failed to send reset email' };
    }
  };

  const resetPassword = async (email, token, password, confirmPassword) => {
    try {
      dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });

      const result = await AuthService.resetPassword(
        email,
        token,
        password,
        confirmPassword
      );

      if (result.success) {
        return { success: true, message: result.message };
      } else {
        dispatch({
          type: AUTH_ACTIONS.SET_ERROR,
          payload: result.message || 'Password reset failed',
        });
        return { success: false, message: result.message, errors: result.errors };
      }
    } catch (error) {
      console.error('Reset password error:', error);
      dispatch({
        type: AUTH_ACTIONS.SET_ERROR,
        payload: 'Password reset failed',
      });
      return { success: false, message: 'Password reset failed' };
    }
  };

  const refreshUser = async () => {
    try {
      const result = await AuthService.getCurrentUser();

      if (result.success) {
        dispatch({
          type: AUTH_ACTIONS.SET_USER,
          payload: result.user,
        });
        return { success: true, user: result.user };
      } else {
        return { success: false, message: result.message };
      }
    } catch (error) {
      console.error('Refresh user error:', error);
      return { success: false, message: 'Failed to refresh user data' };
    }
  };

  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  };

  const value = {
    // State
    user: state.user,
    token: state.token,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    error: state.error,

    // Actions
    register,
    login,
    logout,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword,
    refreshUser,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};

export default AuthContext;