// path: SportsHub/src/api/favorites.ts
import { api } from '../services/api';
import { Ground } from './grounds';

export interface Favorite {
  _id: string;
  ground: Ground;
  createdAt: string;
  updatedAt: string;
}

export interface FavoritesResponse {
  success: boolean;
  data: Favorite[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export const favoritesAPI = {
  // Get all user favorites
  getFavorites: async (page: number = 1, limit: number = 20): Promise<FavoritesResponse> => {
    const response = await api.get('/favorites', {
      params: { page, limit },
    });
    return response.data;
  },

  // Add ground to favorites
  addFavorite: async (groundId: string) => {
    const response = await api.post(`/favorites/${groundId}`);
    return response.data;
  },

  // Remove ground from favorites
  removeFavorite: async (groundId: string) => {
    const response = await api.delete(`/favorites/${groundId}`);
    return response.data;
  },

  // Check if ground is favorited (by getting all favorites and checking)
  isFavorite: async (groundId: string): Promise<boolean> => {
    try {
      const response = await favoritesAPI.getFavorites(1, 1000); // Get all to check
      return response.data.some((fav) => fav.ground._id === groundId);
    } catch (error) {
      return false;
    }
  },
};

