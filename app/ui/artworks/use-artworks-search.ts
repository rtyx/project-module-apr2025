import { useState, useEffect, useCallback } from 'react';
import { useQueryState } from 'next-usequerystate';

interface ArtworksSearchState {
  loading: boolean;
  artworks: any[];
  total: number;
  page: number;
  pageSize: number;
  viewType: 'grid' | 'table';
  from: number;
  to: number;
}

interface ArtworksSearchActions {
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  setViewType: (viewType: 'grid' | 'table') => void;
  handleFilterReset: () => void;
}

export function useArtworksSearch(): ArtworksSearchState & ArtworksSearchActions {
  const [loading, setLoading] = useState(false);
  const [artworks, setArtworks] = useState([]);
  const [total, setTotal] = useState(0);
  const [lastSearchParams, setLastSearchParams] = useState<string>('');

  // URL state management with next-usequerystate
  const [page, setPage] = useQueryState('page', { 
    defaultValue: 1, 
    parse: (value: string | null) => parseInt(value, 10) || 1 
  });
  const [pageSize, setPageSize] = useQueryState('pageSize', { 
    defaultValue: 12, 
    parse: (value: string | null) => parseInt(value, 10) || 12 
  });
  const [search, setSearch] = useQueryState('search', { 
    defaultValue: '', 
    throttleMs: 300 
  });
  const [fromYear, setFromYear] = useQueryState('from', { 
    parse: (value: string | null) => value ? parseInt(value, 10) : undefined,
    throttleMs: 1000
  });
  const [toYear, setToYear] = useQueryState('to', { 
    parse: (value: string | null) => value ? parseInt(value, 10) : undefined,
    throttleMs: 1000
  });
  const [withImages, setWithImages] = useQueryState('withImages', { 
    parse: (value: string | null) => value === 'true',
    defaultValue: false
  });
  const [viewType, setViewType] = useQueryState('view', { 
    defaultValue: 'table' as 'grid' | 'table'
  });
  const [artist, setArtist] = useQueryState('artist', { 
    defaultValue: '', 
    throttleMs: 500 
  });
  const [categories, setCategories] = useQueryState('categories', { 
    parse: (value: string | null) => value ? value.split(',') : [],
    defaultValue: [] as string[],
    throttleMs: 1000
  });
  const [keywords, setKeywords] = useQueryState('keywords', { 
    parse: (value: string | null) => value ? value.split(',') : [],
    defaultValue: [] as string[],
    throttleMs: 1000
  });

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  const handleSearch = useCallback(() => {
    if (loading) return;
    
    const queryParams = new URLSearchParams();
    if (page) queryParams.set('page', page.toString());
    if (pageSize) queryParams.set('pageSize', pageSize.toString());
    if (search) queryParams.set('search', search);
    if (fromYear) queryParams.set('from', fromYear.toString());
    if (toYear) queryParams.set('to', toYear.toString());
    if (withImages) queryParams.set('withImages', 'true');
    if (viewType) queryParams.set('view', viewType);
    if (artist) queryParams.set('artist', artist);
    if (categories && categories.length > 0) queryParams.set('categories', categories.join(','));
    if (keywords && keywords.length > 0) queryParams.set('keywords', keywords.join(','));
    queryParams.set('imgSize', '400');
    
    const currentParams = queryParams.toString();
    
    // Prevent duplicate API calls
    if (currentParams === lastSearchParams) {
      return;
    }
    
    setLastSearchParams(currentParams);
    setLoading(true);
    
    const fetchUrl = `/api/artworks?${currentParams}`;

    fetch(fetchUrl)
      .then((response) => response.json())
      .then(({ artworks, total }) => {
        setArtworks(artworks || []);
        setTotal(total || 0);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching artworks:', error);
        setArtworks([]);
        setTotal(0);
        setLoading(false);
      });
  }, [loading, page, pageSize, search, fromYear, toYear, withImages, viewType, artist, categories, keywords, lastSearchParams]);

  const handleFilterReset = useCallback(() => {
    setSearch('');
    setFromYear(undefined);
    setToYear(undefined);
    setWithImages(false);
    setViewType('table');
    setArtist('');
    setCategories([]);
    setKeywords([]);
    setPage(1);
  }, [setSearch, setFromYear, setToYear, setWithImages, setViewType, setArtist, setCategories, setKeywords, setPage]);

  // Fetch data when any filter changes with intelligent debouncing
  useEffect(() => {
    // Skip initial load to prevent double API calls
    if (lastSearchParams === '') {
      handleSearch();
      return;
    }
    
    const timeoutId = setTimeout(() => {
      handleSearch();
    }, 500); // Increased debounce time for better performance

    return () => clearTimeout(timeoutId);
  }, [page, pageSize, search, fromYear, toYear, withImages, viewType, artist, categories, keywords, handleSearch]);

  return {
    loading,
    artworks,
    total,
    page,
    pageSize,
    viewType,
    from,
    to,
    setPage,
    setPageSize,
    setViewType,
    handleFilterReset,
  };
} 