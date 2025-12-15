import api from './api';

export const listingsService = {
  // Get all listings with filters
  getListings: async (params = {}) => {
    const response = await api.get('/listings', { params });
    return response.data;
  },

  // Get listings grouped by sport type
  getGroupedBySportsType: async (limit = 6, city) => {
    const params = { limit };
    if (city) params.city = city;
    const response = await api.get('/listings/grouped-by-sports', { params });
    return response.data;
  },

  // Get listing by ID
  getListingById: async (id) => {
    const response = await api.get(`/listings/${id}`);
    return response.data;
  },

  // Create new listing
  createListing: async (listingData) => {
    const response = await api.post('/listings', listingData);
    return response.data;
  },

  // Update listing
  updateListing: async (id, listingData) => {
    const response = await api.put(`/listings/${id}`, listingData);
    return response.data;
  },

  // Delete listing
  deleteListing: async (id) => {
    const response = await api.delete(`/listings/${id}`);
    return response.data;
  },

  // Get user's listings
  getMyListings: async () => {
    const response = await api.get('/listings/my-listings');
    return response.data;
  },
};

