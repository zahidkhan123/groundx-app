/**
 * Test upload connectivity
 * Run this to verify your upload setup is working
 */
import uploadAxios from './uploadAxios';
import { api } from './api';

export const testUploadConnection = async () => {
  try {
    console.log('=== Testing Upload Connection ===');
    
    // Test 1: Check if we can reach the backend
    console.log('Test 1: Testing backend connectivity...');
    const healthCheck = await api.get('/health');
    console.log('✅ Backend is reachable:', healthCheck.data);
    
    // Test 2: Check upload endpoint exists
    console.log('Test 2: Testing upload endpoint...');
    try {
      // This will fail with 401 (unauthorized) but that's OK - it means the endpoint exists
      await uploadAxios.post('/upload/files', new FormData());
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.log('✅ Upload endpoint exists (401 = endpoint found, just needs auth)');
      } else if (error.response && error.response.status === 400) {
        console.log('✅ Upload endpoint exists (400 = endpoint found, needs file)');
      } else if (error.code === 'ERR_NETWORK') {
        console.error('❌ Network error - cannot reach server');
        console.error('Full URL would be:', `${uploadAxios.defaults.baseURL}/upload/files`);
        return false;
      } else {
        console.error('❌ Unexpected error:', error.message);
        return false;
      }
    }
    
    console.log('✅ All tests passed! Upload should work.');
    return true;
  } catch (error) {
    console.error('❌ Connection test failed:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      baseURL: uploadAxios.defaults.baseURL,
    });
    return false;
  }
};

