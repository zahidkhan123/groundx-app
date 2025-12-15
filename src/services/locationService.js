import { api } from './api';

export const locationService = {
  /**
   * Get all countries
   * GET /api/location/countries
   */
  getCountries: async () => {
    try {
      console.log('Fetching countries from:', '/location/countries');
      const response = await api.get('/location/countries');
      console.log('Countries API response:', response.status, response.data);
      if (response.status === 200 && response.data.success) {
        return {
          success: true,
          data: response.data.data || [],
        };
      } else {
        return {
          success: false,
          data: [],
          message: response.data.message || 'Failed to fetch countries',
        };
      }
    } catch (error) {
      console.error('Error fetching countries:', error);
      console.error('Error details:', error.response?.data || error.message);
      return {
        success: false,
        data: [],
        message: error.response?.data?.message || error.message || 'Failed to fetch countries',
      };
    }
  },

  /**
   * Get states by country code
   * GET /api/location/countries/:countryCode/states
   */
  getStatesByCountry: async (countryCode) => {
    try {
      console.log('Fetching states for country:', countryCode);
      const response = await api.get(`/location/countries/${countryCode}/states`);
      console.log('States API response:', response.status, response.data);
      if (response.status === 200 && response.data.success) {
        return {
          success: true,
          data: response.data.data || [],
        };
      } else {
        return {
          success: false,
          data: [],
          message: response.data.message || 'Failed to fetch states',
        };
      }
    } catch (error) {
      console.error('Error fetching states:', error);
      console.error('Error details:', error.response?.data || error.message);
      return {
        success: false,
        data: [],
        message: error.response?.data?.message || error.message || 'Failed to fetch states',
      };
    }
  },

  /**
   * Get cities by country and state code
   * GET /api/location/countries/:countryCode/states/:stateCode/cities
   */
  getCitiesByState: async (countryCode, stateCode) => {
    try {
      console.log('Fetching cities for country:', countryCode, 'state:', stateCode);
      const response = await api.get(
        `/location/countries/${countryCode}/states/${stateCode}/cities`
      );
      console.log('Cities API response:', response.status, response.data);
      if (response.status === 200 && response.data.success) {
        return {
          success: true,
          data: response.data.data || [],
        };
      } else {
        return {
          success: false,
          data: [],
          message: response.data.message || 'Failed to fetch cities',
        };
      }
    } catch (error) {
      console.error('Error fetching cities:', error);
      console.error('Error details:', error.response?.data || error.message);
      return {
        success: false,
        data: [],
        message: error.response?.data?.message || error.message || 'Failed to fetch cities',
      };
    }
  },
};

