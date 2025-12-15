import axios from 'axios';

// External upload API configuration
// Can be overridden via environment variable or config
const getUploadApiUrl = () => {
  // Check for environment variable first (for React Native, use react-native-config or similar)
  // For now, using the provided API endpoint
  // return process.env.UPLOAD_API_URL
  return 'https://groundx-backend-production.up.railway.app/api';
};

/**
 * Upload Service - Handles file uploads to external upload service
 * Uses external API endpoint (configurable via UPLOAD_API_URL env variable)
 */
const uploadService = {
  /**
   * Get presigned URL for file upload
   * @param {string} fileName - Original file name
   * @param {string} contentType - MIME type (e.g., 'image/jpeg')
   * @param {string} folder - Optional folder path (e.g., 'grounds', 'avatars')
   * @returns {Promise<{success: boolean, data?: {presignedUrl: string, key: string, url: string}, message?: string}>}
   */
  getPresignedUrl: async (fileName, contentType, folder = 'uploads') => {
    try {
      const { api } = require('./api');
      const response = await api.post('/upload/presigned-url', {
        fileName,
        contentType,
        folder,
      });
      console.log("response", response);
      if (response.status >= 200 && response.status < 300 && response.data?.success) {
        return {
          success: true,
          data: response.data.data,
        };
      } else {
        return {
          success: false,
          message: response.data?.message || 'Failed to get presigned URL',
        };
      }
    } catch (error) {
      console.error('getPresignedUrl error:', error);
      return {
        success: false,
        message:
          error?.response?.data?.message || error?.userMessage || 'Failed to get presigned URL',
      };
    }
  },

  /**
   * Upload file to S3 using presigned URL
   * @param {string} uri - Local file URI (from image picker)
   * @param {string} presignedUrl - Presigned URL from backend
   * @param {string} contentType - MIME type
   * @returns {Promise<{success: boolean, message?: string}>}
   */
  uploadToS3: async (uri, presignedUrl, contentType) => {
    try {
      // For React Native, use XMLHttpRequest with file object format
      // This is the most reliable method for file:// URIs
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        
        xhr.open('PUT', presignedUrl, true);
        xhr.setRequestHeader('Content-Type', contentType);
        
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve({ success: true });
          } else {
            const errorMsg = xhr.responseText || xhr.statusText || `Upload failed with status: ${xhr.status}`;
            console.error('URI upload failed:', xhr.status, errorMsg);
            reject(new Error(errorMsg));
          }
        };
        
        xhr.onerror = (error) => {
          console.error('XHR network error during URI upload:', error);
          reject(new Error('Network request failed. Please check your internet connection and ensure base64 is enabled in image picker.'));
        };
        
        xhr.ontimeout = () => {
          reject(new Error('Upload timeout. The file may be too large.'));
        };
        
        xhr.timeout = 120000; // 2 minutes
        
        // React Native XMLHttpRequest supports file object format for uploads
        const fileName = uri.split('/').pop() || 'image.jpg';
        const fileData = {
          uri: uri,
          type: contentType,
          name: fileName,
        };
        
        try {
          xhr.send(fileData);
        } catch (sendError) {
          console.error('Error sending file data:', sendError);
          reject(new Error(`Failed to send file: ${sendError.message}. Please enable base64 in image picker.`));
        }
      });
    } catch (error) {
      console.error('S3 upload error:', error);
      return {
        success: false,
        message: error.message || 'Failed to upload file to S3. Please enable base64 in image picker for more reliable uploads.',
      };
    }
  },

  /**
   * Upload single image file using external upload API
   * @param {string} uri - Local file URI
   * @param {string} folder - Optional folder path (not used by external API, kept for compatibility)
   * @param {object} asset - Optional asset object from image picker
   * @returns {Promise<{success: boolean, data?: {url: string, key: string}, message?: string}>}
   */
  uploadImage: async (uri, folder = 'uploads', asset = null) => {
    try {
      if (!uri) {
        return {
          success: false,
          message: 'No file URI provided',
        };
      }

      const fileName = asset?.fileName || asset?.uri?.split('/').pop() || uri.split('/').pop() || 'upload.jpg';
      const contentType = asset?.type || 'image/jpeg';

      const formData = new FormData();
      formData.append('image', {
        uri: uri,
        type: contentType,
        name: fileName,
      });

      const uploadApiUrl = getUploadApiUrl();
      console.log('[uploadService] Starting single file upload to external API:', {
        fileName,
        contentType,
        endpoint: uploadApiUrl,
      });

      // Use axios directly for external API
      const response = await axios.post(uploadApiUrl, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 120000, // 2 minutes
      });

      console.log('[uploadService] Upload response:', {
        status: response.status,
        success: response.data?.success,
      });

      if (response.status >= 200 && response.status < 300 && response.data?.success) {
        const data = response.data.data;
        if (data && data.url && data.key) {
          return {
            success: true,
            data: {
              url: data.url,
              key: data.key,
            },
          };
        }
        return {
          success: false,
          message: 'Invalid response format from upload service',
        };
      } else {
        return {
          success: false,
          message: response.data?.message || 'Failed to upload file',
        };
      }
    } catch (error) {
      console.error('[uploadService] Upload image error:', error);
      return {
        success: false,
        message: error?.response?.data?.message || error?.message || 'Failed to upload image',
      };
    }
  },

  /**
   * Upload base64 data to S3 using presigned URL
   * @param {string} base64Data - Base64 encoded file data
   * @param {string} presignedUrl - Presigned URL from backend
   * @param {string} contentType - MIME type
   * @returns {Promise<{success: boolean, message?: string}>}
   */
  uploadBase64ToS3: async (base64Data, presignedUrl, contentType) => {
    try {
      // Remove data URL prefix if present (e.g., "data:image/jpeg;base64,")
      const base64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
      
      // Use fetch with base64 data URI - this is more reliable in React Native
      const dataUri = `data:${contentType};base64,${base64}`;
      
      // Fetch the data URI to get a blob
      const response = await fetch(dataUri);
      if (!response.ok) {
        throw new Error(`Failed to convert base64 to blob: ${response.status}`);
      }
      
      const blob = await response.blob();
      
      // Use XMLHttpRequest to upload blob
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        
        xhr.open('PUT', presignedUrl, true);
        xhr.setRequestHeader('Content-Type', contentType);
        
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve({
              success: true,
            });
          } else {
            const errorMsg = xhr.responseText || `Upload failed with status: ${xhr.status}`;
            console.error('Base64 upload failed:', xhr.status, errorMsg);
            reject(new Error(errorMsg));
          }
        };
        
        xhr.onerror = (error) => {
          console.error('XHR network error during base64 upload:', error);
          reject(new Error('Network request failed. Please check your internet connection and S3 configuration.'));
        };
        
        xhr.ontimeout = () => {
          reject(new Error('Upload timeout. The file may be too large.'));
        };
        
        xhr.timeout = 120000; // 2 minutes for large files
        
        try {
          // Send blob - React Native XMLHttpRequest supports this
          xhr.send(blob);
        } catch (sendError) {
          console.error('Error sending base64 blob:', sendError);
          reject(new Error(`Failed to send data: ${sendError.message}`));
        }
      });
    } catch (error) {
      console.error('Base64 upload error:', error);
      return {
        success: false,
        message: error.message || 'Failed to upload base64 data to S3',
      };
    }
  },

  /**
   * Upload single file - matches website's uploadAPI.uploadFile exactly
   * @param {string} uri - Local file URI
   * @param {string} folder - Optional folder (defaults to 'uploads', not used if you don't have folders in S3)
   * @param {object} asset - Optional asset object from image picker
   * @returns {Promise<{data: {url: string, key: string}}>}
   */
  uploadFile: async (uri, folder = 'uploads', asset = null) => {
    const fileName = asset?.fileName || asset?.uri?.split('/').pop() || uri.split('/').pop() || 'upload.jpg';
    const contentType = asset?.type || 'image/jpeg';

    // Verify URI is valid
    if (!uri) {
      throw new Error('No file URI provided');
    }

    // Create FormData exactly like VerificationScreen does (it works there)
    const formData = new FormData();
    formData.append('file', {
      uri: uri,
      type: contentType,
      name: fileName,
    });
    
    // Add folder parameter if provided (matches website)
    if (folder && folder !== 'uploads') {
      formData.append('folder', folder);
    }

    try {
      // Get API instance and token for fetch request
      const { api } = require('./api');
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      const accessToken = await AsyncStorage.getItem("accessToken") || await AsyncStorage.getItem("token");
      
      const fullUrl = `${api.defaults.baseURL}/upload/file`;
      console.log('[uploadService] Making fetch request to:', fullUrl);
      
      // Use fetch API directly - React Native's fetch handles FormData better than axios
      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'Authorization': accessToken ? `Bearer ${accessToken}` : '',
          'ngrok-skip-browser-warning': 'true',
          // Don't set Content-Type - fetch will set it with boundary automatically
        },
        body: formData,
      });
      
      console.log('[uploadService] Fetch response:', {
        status: response.status,
        ok: response.ok,
      });
      
      const data = await response.json();
      
      // Match website response handling
      if (response.ok && data.success && data.data) {
        const { url, key } = data.data;
        return {
          data: {
            url,
            key: key || url.split('/').pop() || `${folder}/${Date.now()}.jpg`,
          },
        };
      } else {
        throw new Error(data.message || 'Failed to upload file');
      }
    } catch (error) {
      console.error('Upload error:', error);
      throw new Error(error?.message || 'Failed to upload file');
    }
  },

  /**
   * Upload multiple images - matches website implementation pattern
   * Uploads files one by one using uploadFile (same as website)
   * @param {string[]} uris - Array of local file URIs
   * @param {string} folder - Folder path (defaults to 'uploads')
   * @param {Array} assets - Optional array of asset objects from image picker
   * @returns {Promise<{success: boolean, data?: Array<{url: string, key: string}>, message?: string}>}
   */
  uploadImages: async (uris, folder = 'uploads', assets = null) => {
    try {
      if (!uris || uris.length === 0) {
        return {
          success: false,
          message: 'No files provided for upload',
        };
      }

      // Upload files one by one - matching website pattern exactly
      // Website: const result = await uploadAPI.uploadFile(file, 'grounds');
      //          return { url: result.data.url, key: result.data.key };
      const uploadPromises = uris.map(async (uri, index) => {
        if (!uri) {
          return null; // Skip empty URIs
        }

        try {
          const asset = assets && assets[index] ? assets[index] : null;
          // Use uploadFile method (matches website pattern)
          const result = await uploadService.uploadFile(uri, folder, asset);
          // Return format matching website: { url, key }
          return {
            url: result.data.url,
            key: result.data.key,
          };
        } catch (error) {
          console.error(`[uploadService] Failed to upload file ${index}:`, error);
          return null;
        }
      });

      const results = await Promise.all(uploadPromises);
      const validData = results.filter((item) => item !== null);

      if (validData.length === 0) {
        return {
          success: false,
          message: 'All uploads failed. Please try again.',
        };
      }

      // Return format matching website: { success: true, data: [{ url, key }, ...] }
      return {
        success: true,
        data: validData,
      };
    } catch (error) {
      console.error('[uploadService] Upload images error:', error);
      return {
        success: false,
        message: error?.message || 'Failed to upload images',
      };
    }
  },
};

export default uploadService;

