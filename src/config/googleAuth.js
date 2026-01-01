/**
 * Google OAuth Configuration
 * 
 * Client IDs from Google Cloud Console:
 * - Web Client ID: Used for both web and mobile (required for token verification)
 * - iOS Client ID: iOS-specific client ID (optional, improves iOS experience)
 * - Android Client ID: Android-specific client ID (configured in Google Cloud Console)
 * 
 * IMPORTANT: 
 * - The webClientId is REQUIRED and must match the backend's GOOGLE_CLIENT_ID
 * - iOS and Android client IDs are optional but recommended for better UX
 */

export const GOOGLE_AUTH_CONFIG = {
  // Web Client ID - REQUIRED (same as website and backend)
  // This is used for token verification on the backend
  // Playlio Web Client ID
  webClientId: '316947717700-blhsqeq7lk3oqrq063oku49shk67orjj.apps.googleusercontent.com',
  
  // iOS Client ID - Optional (improves iOS sign-in experience)
  // Playlio iOS Client ID
  iosClientId: '316947717700-th0547jr82gqegd5asg3eqtue3kd1dcv.apps.googleusercontent.com',
  
  // Android Client ID is configured in Google Cloud Console
  // Playlio Android Client ID: 316947717700-2rl9ngt37ji21fvj4l7hqcppmvjo9t5p.apps.googleusercontent.com
  // No need to specify it here - it's automatically detected from the app's package name
};

