'use client';

import { apiLogger } from '@/app/lib/logger';
import { useCallback, useEffect, useState } from 'react';

const FAVORITES_KEY = 'artcollection.favorites';

interface Favorites {
  [artworkId: string]: boolean;
}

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
