// API Service for Real Estate Backend
import { useAuth } from '@clerk/clerk-react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'API request failed' }));
        throw new Error(error.message || 'API request failed');
      }

      // Handle empty response
      const text = await response.text();
      return text ? JSON.parse(text) : {};
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Authenticated request with Clerk token
  async authenticatedRequest(endpoint, options = {}, getToken, user) {
    const token = await getToken();
    const email = user?.primaryEmailAddress?.emailAddress || '';
    
    console.log('API Request - User email:', email);
    console.log('API Request - User object:', user);
    
    return this.request(endpoint, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${token}`,
        'X-User-Email': email,
      },
    });
  }

  // ============ PROPERTIES ============
  
  async getProperties(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/properties${queryString ? `?${queryString}` : ''}`;
    return this.request(endpoint);
  }

  async getPropertyById(id) {
    return this.request(`/properties/${id}`);
  }

  // ============ FAVORITES (Authenticated) ============
  
  async getFavorites(getToken, params = { page: 0, size: 12 }, user) {
    const queryString = new URLSearchParams(params).toString();
    return this.authenticatedRequest(`/favorites?${queryString}`, {}, getToken, user);
  }

  async addToFavorites(propertyId, getToken, user) {
    return this.authenticatedRequest(`/favorites/${propertyId}`, {
      method: 'POST',
    }, getToken, user);
  }

  async removeFromFavorites(propertyId, getToken, user) {
    return this.authenticatedRequest(`/favorites/${propertyId}`, {
      method: 'DELETE',
    }, getToken, user);
  }

  async checkFavorite(propertyId, getToken, user) {
    return this.authenticatedRequest(`/favorites/check/${propertyId}`, {}, getToken, user);
  }

  // ============ BOOKINGS (Authenticated) ============
  
  async createBooking(bookingData, getToken, user) {
    return this.authenticatedRequest('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    }, getToken, user);
  }

  async getUserBookings(getToken, params = { page: 0, size: 10 }, user) {
    const queryString = new URLSearchParams(params).toString();
    return this.authenticatedRequest(`/bookings?${queryString}`, {}, getToken, user);
  }

  async cancelBooking(bookingId, getToken, user) {
    return this.authenticatedRequest(`/bookings/${bookingId}`, {
      method: 'DELETE',
    }, getToken, user);
  }

  // ============ USER PROFILE (Authenticated) ============
  
  async getProfile(getToken, user) {
    return this.authenticatedRequest('/profile', {}, getToken, user);
  }

  async updateProfile(profileData, getToken, user) {
    return this.authenticatedRequest('/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    }, getToken, user);
  }

  // ============ OWNER APIs (Authenticated) ============
  
  async getOwnerDashboard(getToken, user) {
    return this.authenticatedRequest('/owner/dashboard', {}, getToken, user);
  }

  async getOwnerProperties(getToken, params = { page: 0, size: 10 }, user) {
    const queryString = new URLSearchParams(params).toString();
    return this.authenticatedRequest(`/owner/properties?${queryString}`, {}, getToken, user);
  }

  async getOwnerProperty(propertyId, getToken, user) {
    return this.authenticatedRequest(`/owner/properties/${propertyId}`, {}, getToken, user);
  }

  async createProperty(propertyData, getToken, user) {
    return this.authenticatedRequest('/owner/properties', {
      method: 'POST',
      body: JSON.stringify(propertyData),
    }, getToken, user);
  }

  async updateProperty(propertyId, propertyData, getToken, user) {
    return this.authenticatedRequest(`/owner/properties/${propertyId}`, {
      method: 'PUT',
      body: JSON.stringify(propertyData),
    }, getToken, user);
  }

  async deleteProperty(propertyId, getToken, user) {
    return this.authenticatedRequest(`/owner/properties/${propertyId}`, {
      method: 'DELETE',
    }, getToken, user);
  }

  async updatePropertyStatus(propertyId, status, getToken, user) {
    return this.authenticatedRequest(`/owner/properties/${propertyId}/status?status=${status}`, {
      method: 'PATCH',
    }, getToken, user);
  }

  async getOwnerBookings(getToken, params = { page: 0, size: 10 }, user) {
    const queryString = new URLSearchParams(params).toString();
    return this.authenticatedRequest(`/owner/bookings?${queryString}`, {}, getToken, user);
  }

  async updateBookingStatus(bookingId, status, getToken, user) {
    return this.authenticatedRequest(`/owner/bookings/${bookingId}/status?status=${status}`, {
      method: 'PATCH',
    }, getToken, user);
  }

  // ============ ADMIN APIs (Authenticated) ============

  async getAdminStats(getToken, user) {
    return this.authenticatedRequest('/admin/stats', {}, getToken, user);
  }

  async getAdminUsers(getToken, params = { page: 0, size: 20 }, user) {
    const queryString = new URLSearchParams(params).toString();
    return this.authenticatedRequest(`/admin/users?${queryString}`, {}, getToken, user);
  }

  async updateUserRole(userId, role, getToken, user) {
    return this.authenticatedRequest(`/admin/users/${userId}/role?role=${role}`, {
      method: 'PATCH',
    }, getToken, user);
  }
}

export const apiService = new ApiService();

// React Hook for using API with Clerk auth
export const useApi = () => {
  const { getToken, user } = useAuth();

  return {
    // Properties (Public)
    getProperties: (params) => apiService.getProperties(params),
    getPropertyById: (id) => apiService.getPropertyById(id),
    
    // Favorites (Authenticated)
    getFavorites: (params) => apiService.getFavorites(getToken, params),
    addToFavorites: (propertyId) => apiService.addToFavorites(propertyId, getToken, user),
    removeFromFavorites: (propertyId) => apiService.removeFromFavorites(propertyId, getToken, user),
    checkFavorite: (propertyId) => apiService.checkFavorite(propertyId, getToken, user),
    
    // Bookings (Authenticated)
    createBooking: (bookingData) => apiService.createBooking(bookingData, getToken, user),
    getUserBookings: (params) => apiService.getUserBookings(getToken, params, user),
    cancelBooking: (bookingId) => apiService.cancelBooking(bookingId, getToken, user),
    
    // Profile (Authenticated)
    getProfile: () => apiService.getProfile(getToken, user),
    updateProfile: (profileData) => apiService.updateProfile(profileData, getToken, user),

    // Owner APIs (Authenticated)
    getOwnerDashboard: () => apiService.getOwnerDashboard(getToken, user),
    getOwnerProperties: (params) => apiService.getOwnerProperties(getToken, params, user),
    getOwnerProperty: (propertyId) => apiService.getOwnerProperty(propertyId, getToken, user),
    createProperty: (propertyData) => apiService.createProperty(propertyData, getToken, user),
    updateProperty: (propertyId, propertyData) => apiService.updateProperty(propertyId, propertyData, getToken, user),
    deleteProperty: (propertyId) => apiService.deleteProperty(propertyId, getToken, user),
    updatePropertyStatus: (propertyId, status) => apiService.updatePropertyStatus(propertyId, status, getToken, user),
    getOwnerBookings: (params) => apiService.getOwnerBookings(getToken, params, user),
    updateBookingStatus: (bookingId, status) => apiService.updateBookingStatus(bookingId, status, getToken, user),

    // Admin APIs (Authenticated)
    getAdminStats: () => apiService.getAdminStats(getToken, user),
    getAdminUsers: (params) => apiService.getAdminUsers(getToken, params, user),
    updateUserRole: (userId, role) => apiService.updateUserRole(userId, role, getToken, user),
  };
};
