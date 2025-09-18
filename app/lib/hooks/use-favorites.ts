'use client';

import { apiLogger } from '@/app/lib/logger';
import { useCallback, useEffect, useState } from 'react';

const FAVORITES_KEY = 'artcollection.favorites';

/**
 * Interface for the favorites state object
 */
interface Favorites {
  [artworkId: string]: boolean;
}

/**
 * Custom hook for managing user's favorite artworks in localStorage
 *
 * Provides a complete interface for managing favorites with persistence,
 * including individual operations and bulk queries. Handles localStorage
 * errors gracefully and maintains consistency between browser sessions.
 *
 * @returns Object with favorites state and management functions
 *
 * @example
 * ```tsx
 * const {
 *   favorites,
 *   isLoaded,
 *   toggleFavorite,
 *   isFavorited,
 *   getFavoritesCount
 * } = useFavorites();
 *
 * // Check if loaded before rendering
 * if (!isLoaded) return <div>Loading favorites...</div>;
 *
 * // Use in component
 * <button onClick={() => toggleFavorite('123')}>
 *   {isFavorited('123') ? 'Remove' : 'Add'} Favorite
 * </button>
 * ```
 */
export function useFavorites() {
  const [favorites, setFavorites] = useState<Favorites>({});
  const [isLoaded, setIsLoaded] = useState(false);

  // Load favorites from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY);
      if (stored) {
        setFavorites(JSON.parse(stored));
      }
    } catch (error) {
      apiLogger.error({ error }, 'Failed to load favorites from localStorage');
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save favorites to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
      } catch (error) {
        apiLogger.error({ error }, 'Failed to save favorites to localStorage');
      }
    }
  }, [favorites, isLoaded]);

  const toggleFavorite = useCallback((artworkId: string) => {
    setFavorites(prev => ({
      ...prev,
      [artworkId]: !prev[artworkId],
    }));
  }, []);

  const addFavorite = useCallback((artworkId: string) => {
    setFavorites(prev => ({
      ...prev,
      [artworkId]: true,
    }));
  }, []);

  const removeFavorite = useCallback((artworkId: string) => {
    setFavorites(prev => {
      const newFavorites = { ...prev };
      delete newFavorites[artworkId];
      return newFavorites;
    });
  }, []);

  const isFavorited = useCallback(
    (artworkId: string): boolean => {
      return favorites[artworkId] === true;
    },
    [favorites]
  );

  const getFavoriteIds = useCallback((): string[] => {
    return Object.keys(favorites).filter(id => favorites[id] === true);
  }, [favorites]);

  const getFavoritesCount = useCallback((): number => {
    return getFavoriteIds().length;
  }, [getFavoriteIds]);

  return {
    favorites,
    isLoaded,
    toggleFavorite,
    addFavorite,
    removeFavorite,
    isFavorited,
    getFavoriteIds,
    getFavoritesCount,
  };
}
