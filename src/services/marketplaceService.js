import api from './api';

export const marketplaceService = {
  // Get all marketplace ads with filters
  getAds: async (params = {}) => {
    const response = await api.get('/marketplace', { params });
    return response.data;
  },

  // Get featured ads
  getFeaturedAds: async () => {
    const response = await api.get('/marketplace/featured');
    return response.data;
  },

  // Get ad by ID
  getAdById: async (id) => {
    const response = await api.get(`/marketplace/${id}`);
    return response.data;
  },

  // Create new ad
  createAd: async (adData) => {
    const response = await api.post('/marketplace', adData);
    return response.data;
  },

  // Update ad
  updateAd: async (id, adData) => {
    const response = await api.put(`/marketplace/${id}`, adData);
    return response.data;
  },

  // Delete ad
  deleteAd: async (id) => {
    const response = await api.delete(`/marketplace/${id}`);
    return response.data;
  },

  // Get user's ads
  getMyAds: async (status = null) => {
    const params = status ? { status } : {};
    const response = await api.get('/marketplace/user/my-ads', { params });
    return response.data;
  },

  // Mark ad as sold
  markAsSold: async (id) => {
    const response = await api.patch(`/marketplace/${id}/sold`);
    return response.data;
  },

  // Report ad
  reportAd: async (id) => {
    const response = await api.post(`/marketplace/${id}/report`);
    return response.data;
  },

  // Toggle wishlist
  toggleWishlist: async (id) => {
    const response = await api.post(`/marketplace/${id}/wishlist`);
    return response.data;
  },

  // Get categories
  getCategories: async () => {
    const response = await api.get('/marketplace/categories');
    return response.data;
  },

  // Get marketplace ads grouped by sports type
  getGroupedBySportsType: async (limit = 6) => {
    const response = await api.get('/marketplace/grouped-by-sports', {
      params: { limit },
    });
    return response.data;
  },

  // Boost an ad
  boostAd: async (id) => {
    const response = await api.post(`/marketplace/${id}/boost`);
    return response.data;
  },

  // Feature an ad
  featureAd: async (id, featuredDuration = 7) => {
    const response = await api.post(`/marketplace/${id}/feature`, {
      featuredDuration,
    });
    return response.data;
  },
};

