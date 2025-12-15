import { api } from './api';

const verificationService = {
  /**
   * Get verification stats
   * GET /api/verification/stats
   */
  getStats: async () => {
    try {
      const response = await api.get('/verification/stats');
      return {
        success: true,
        data: response.data.data,
      };
    } catch (error) {
      return {
        success: false,
        message:
          error?.response?.data?.message ||
          'Failed to fetch verification stats',
      };
    }
  },

  /**
   * Get verification status
   * GET /api/verification/status
   */
  getStatus: async () => {
    try {
      const response = await api.get('/verification/status');
      return {
        success: true,
        data: response.data.data,
      };
    } catch (error) {
      return {
        success: false,
        message:
          error?.response?.data?.message ||
          'Failed to fetch verification status',
      };
    }
  },

  /**
   * Submit verification request
   * POST /api/verification/request
   */
  submitRequest: async (data) => {
    try {
      const response = await api.post('/verification/request', data);
      return {
        success: true,
        data: response.data.data,
        message: response.data.message,
      };
    } catch (error) {
      return {
        success: false,
        message:
          error?.response?.data?.message ||
          'Failed to submit verification request',
      };
    }
  },

  /**
   * Get presigned URL for file upload
   * POST /api/upload/presigned-url
   */
  getPresignedUrl: async (fileName, contentType) => {
    try {
      const response = await api.post('/upload/presigned-url', {
        fileName,
        contentType,
      });
      return {
        success: true,
        data: response.data.data,
      };
    } catch (error) {
      return {
        success: false,
        message:
          error?.response?.data?.message || 'Failed to get presigned URL',
      };
    }
  },
};

export default verificationService;

