// path: mobile/src/components/S3Image.tsx
import React, { useState, useEffect } from 'react';
import { Image, ImageProps, ActivityIndicator, View, StyleSheet } from 'react-native';
import { api } from '../services/api';

interface S3ImageProps extends Omit<ImageProps, 'source'> {
  s3Key: string; // S3 key/path (e.g., "public/1765456839854-logo.png" or "uploads/banners/123.png")
  fallbackSource?: ImageProps['source']; // Fallback image if key is invalid
  placeholder?: React.ReactNode; // Custom placeholder while loading
}

/**
 * Get S3 public URL for a key
 * For public/ keys, construct URL directly (bucket is public)
 * For other keys, use API endpoint
 */
const getS3PublicUrl = (key: string): string | null => {
  // S3 configuration - should match backend AWS_BUCKET_NAME and AWS_REGION
  // Update these if your S3 bucket or region changes
  const S3_BUCKET_NAME = 'groundlyx'; // Match AWS_BUCKET_NAME in backend .env
  const S3_REGION = 'ap-south-1'; // Match AWS_REGION in backend .env
  
  // Ensure key doesn't have leading slash
  const cleanKey = key.startsWith('/') ? key.slice(1) : key;
  return `https://${S3_BUCKET_NAME}.s3.${S3_REGION}.amazonaws.com/${cleanKey}`;
};

/**
 * Reusable S3Image component for mobile app
 * Handles public S3 keys directly, fetches URLs for other keys from backend
 */
export const S3Image: React.FC<S3ImageProps> = ({
  s3Key,
  fallbackSource,
  placeholder,
  style,
  ...imageProps
}) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!s3Key) {
      setError(true);
      setLoading(false);
      return;
    }

    // Check if it's already a full URL (backward compatibility)
    if (s3Key.startsWith('http://') || s3Key.startsWith('https://')) {
      setImageUrl(s3Key);
      setLoading(false);
      return;
    }

    // For public/ keys, construct URL directly (no API call needed)
    if (s3Key.startsWith('public/')) {
      const publicUrl = getS3PublicUrl(s3Key);
      setImageUrl(publicUrl);
      setLoading(false);
      return;
    }

    // For uploads/ keys and legacy S3 keys, fetch URL from backend
    const fetchImageUrl = async () => {
      try {
        setLoading(true);
        setError(false);

        const response = await api.get('/images/presigned-url', {
          params: { key: s3Key },
        });

        if (response.data.success && response.data.data?.url) {
          setImageUrl(response.data.data.url);
        } else {
          throw new Error('Failed to get image URL');
        }
      } catch (err) {
        console.error('Error fetching image URL:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchImageUrl();
  }, [s3Key]);

  if (loading) {
    return (
      <View style={[styles.container, style]}>
        {placeholder || (
          <ActivityIndicator size="small" color="#4ECDC4" style={styles.loader} />
        )}
      </View>
    );
  }

  if (error || !imageUrl) {
    if (fallbackSource) {
      return <Image source={fallbackSource} style={style} {...imageProps} />;
    }
    return (
      <View style={[styles.container, styles.errorContainer, style]}>
        {/* Empty view or error placeholder */}
      </View>
    );
  }

  return <Image source={{ uri: imageUrl }} style={style} {...imageProps} />;
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loader: {
    margin: 10,
  },
  errorContainer: {
    backgroundColor: '#E0E0E0',
  },
});

