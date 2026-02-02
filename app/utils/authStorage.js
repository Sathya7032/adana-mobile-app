// utils/authStorage.js
import * as SecureStore from 'expo-secure-store';

// Keys for SecureStore
const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_DATA_KEY = 'user_data';

// Save login data
export const saveLoginData = async (responseData) => {
  try {
    console.log('Saving login data:', responseData);
    
    // Extract data from response
    const { data: authData } = responseData;
    
    if (!authData) {
      throw new Error('No auth data found in response');
    }

    // Save access token
    if (authData.accessToken) {
      await SecureStore.setItemAsync(TOKEN_KEY, authData.accessToken);
      console.log('Access token saved');
    }

    // Save refresh token if available
    if (authData.refreshToken) {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, authData.refreshToken);
      console.log('Refresh token saved');
    }

    // Save user data as JSON string
    if (authData.user) {
      const userDataString = JSON.stringify(authData.user);
      await SecureStore.setItemAsync(USER_DATA_KEY, userDataString);
      console.log('User data saved');
    }

    // Also save role if available
    if (authData.role) {
      await SecureStore.setItemAsync('user_role', authData.role);
      console.log('User role saved:', authData.role);
    }

    return true;
  } catch (error) {
    console.error('Error saving login data:', error);
    throw error;
  }
};

// Get access token
export const getToken = async () => {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch (error) {
    console.error('Error getting token:', error);
    return null;
  }
};

// Get refresh token
export const getRefreshToken = async () => {
  try {
    return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  } catch (error) {
    console.error('Error getting refresh token:', error);
    return null;
  }
};

// Get user data
export const getUserData = async () => {
  try {
    const userDataString = await SecureStore.getItemAsync(USER_DATA_KEY);
    return userDataString ? JSON.parse(userDataString) : null;
  } catch (error) {
    console.error('Error getting user data:', error);
    return null;
  }
};

// Get user role
export const getUserRole = async () => {
  try {
    return await SecureStore.getItemAsync('user_role');
  } catch (error) {
    console.error('Error getting user role:', error);
    return null;
  }
};

// Check if user is logged in
export const isLoggedIn = async () => {
  try {
    const token = await getToken();
    return !!token;
  } catch (error) {
    console.error('Error checking login status:', error);
    return false;
  }
};

// Clear all auth data (logout)
export const clearAuthData = async () => {
  try {
    await Promise.all([
      SecureStore.deleteItemAsync(TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
      SecureStore.deleteItemAsync(USER_DATA_KEY),
      SecureStore.deleteItemAsync('user_role'),
    ]);
    console.log('All auth data cleared');
    return true;
  } catch (error) {
    console.error('Error clearing auth data:', error);
    return false;
  }
};

// Get all auth data
export const getAllAuthData = async () => {
  try {
    const [token, refreshToken, userDataString, role] = await Promise.all([
      getToken(),
      getRefreshToken(),
      SecureStore.getItemAsync(USER_DATA_KEY),
      SecureStore.getItemAsync('user_role'),
    ]);

    return {
      token,
      refreshToken,
      user: userDataString ? JSON.parse(userDataString) : null,
      role,
    };
  } catch (error) {
    console.error('Error getting all auth data:', error);
    return null;
  }
};

// Add this function at the bottom of your authStorage.js file, right after getAllAuthData

/**
 * Complete logout function that clears all auth data and returns to login screen
 * @param {Object} options - Configuration options for logout
 * @param {boolean} options.showAlert - Show confirmation alert (default: true)
 * @param {string} options.alertTitle - Title for confirmation alert
 * @param {string} options.alertMessage - Message for confirmation alert
 * @param {Function} options.onSuccess - Callback after successful logout
 * @param {Function} options.onError - Callback if logout fails
 * @returns {Promise<boolean>} - Returns true if logout was successful
 */
export const logout = async (options = {}) => {
  const {
    showAlert = false,
    alertTitle = "Logout",
    alertMessage = "Are you sure you want to logout?",
    onSuccess,
    onError,
  } = options;

  // If showAlert is true, you'll need to handle the alert in your component
  // This function just clears the data
  try {
    console.log("Starting logout process...");
    
    // Clear all auth data from SecureStore
    await clearAuthData();
    
    console.log("Auth data cleared successfully");
    
    // Call success callback if provided
    if (onSuccess && typeof onSuccess === 'function') {
      onSuccess();
    }
    
    return true;
    
  } catch (error) {
    console.error("Error during logout:", error);
    
    // Call error callback if provided
    if (onError && typeof onError === 'function') {
      onError(error);
    }
    
    return false;
  }
};

/**
 * Silent logout - For token expiration or automatic logout scenarios
 * @returns {Promise<boolean>} - Returns true if logout was successful
 */
export const silentLogout = async () => {
  try {
    console.log("Performing silent logout...");
    await clearAuthData();
    console.log("Silent logout completed");
    return true;
  } catch (error) {
    console.error("Silent logout failed:", error);
    return false;
  }
};

/**
 * Logout with navigation - Use this in your components
 * This is the main function you'll call from your UI
 * @param {Object} router - Expo router instance
 * @param {string} navigateTo - Route to navigate after logout (default: "/(login)")
 * @returns {Promise<boolean>} - Returns true if logout was successful
 */
export const logoutWithNavigation = async (router, navigateTo = "/(login)") => {
  try {
    // Clear all auth data
    await clearAuthData();
    
    // Navigate to login screen
    if (router && typeof router.replace === 'function') {
      router.replace(navigateTo);
    } else {
      console.warn("Router not provided or invalid, cannot navigate");
    }
    
    return true;
  } catch (error) {
    console.error("Logout with navigation failed:", error);
    return false;
  }
};