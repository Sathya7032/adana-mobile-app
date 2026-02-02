// api/secure.api.js
import axios from "axios";
import API_CONFIG from "../config/api.config";
import { getToken } from "../utils/authStorage";

// Create secure axios instance with token interceptor
const secureApi = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add token interceptor
secureApi.interceptors.request.use(async (config) => {
  try {
    const token = await getToken();
    console.log("Retrieved token:", token);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  } catch (error) {
    return config;
  }
});

// 🔐 Profile APIs (requires token)
export const getProfileApi = () => {
  return secureApi.get("/auth/profile");
};

// 🔑 Password APIs that require token
export const changePasswordApi = (data) => {
  return secureApi.post("/auth/change-password", data);
};

export const updateProfileApi = (data) => {
  return secureApi.put("/auth/update-profile", data);
}

// api/secure.api.js - Fix the console.log error
export const addAddressApi = (data) => {
  return secureApi.post("/addresses", data);
};

export const getAddressesApi = () => {
  return secureApi.get("/addresses");
};

export const getAddressByIdApi = (id) => {
  return secureApi.get(`/addresses/${id}`);
};

export const updateAddressApi = (id, data) => {
  return secureApi.put(`/addresses/${id}`, data);
};

export const deleteAddressApi = (id) => {
  return secureApi.delete(`/addresses/${id}`);
};

//Brands 
export const getBrandsApi = () => {
  return secureApi.get("/brands");
}

export const getCategoriesByBrandId = (brandId) => {
  return secureApi.get(`/categories/brand/${brandId}`);
};

export const getSubcategoriesByCategoryId = (categoryId) => {
  return secureApi.get(`/subcategories/category/${categoryId}`);
};

export const getProductsBySubcategoryId = (subcategoryId) => {
  return secureApi.get(`/products/subcategories/${subcategoryId}`);
};

export const getProductById = (productId) => {
  return secureApi.get(`/products/${productId}`);
};

// cART APIs
export const addToCartApi = (data) => {
  return secureApi.post("/cart/add", data);
};

export const getCartApi = () => {
  return secureApi.get("/cart/my");
};

export const updateCartApi = (itemId) => {
  return secureApi.delete(`/cart/remove/${itemId}`);
}

export const updateCartItemApi = (data) => {
  return secureApi.put('/cart/update', data);
};

export const placeorderApi = () => {
  return secureApi.post('/orders/place');
}

export const getOrdersApi = () => {
  return secureApi.get('/orders/my');
};

export const createReferralApi = (data) => {
  return secureApi.post("/referrals", data);
};

// Sizes API
export const getSizesApi = () => {
  return secureApi.get("/sizes");
};

// Customer order and address APIs
export const placeOrderForCustomerApi = (customerId) => {
  return secureApi.post(`/orders/place/${customerId}`);
};

export const addAddressForCustomerApi = (customerId, data) => {
  return secureApi.post(`/orders/customers/${customerId}/addresses`, data);
};

export const getUsersApi = (role) => {
  return secureApi.get(`/users?role=${role}`);
};

// You can add more secure APIs here as needed
export default secureApi;