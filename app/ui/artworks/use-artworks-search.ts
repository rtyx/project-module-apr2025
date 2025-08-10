import { useEffect } from 'react';
import { useQueryState, parseAsInteger, parseAsBoolean, parseAsString, parseAsArrayOf } from 'next-usequerystate';
import { useArtworksSearch as useArtworksSearchQuery } from '@/app/lib/hooks/use-artworks-cache';

interface ArtworksSearchState {
  loading: boolean;
  artworks: any[];
  total: number;
  page: number;
  pageSize: number;
  viewType: 'grid' | 'table';
  from: number;
  to: number;
  // Filter states
  search: string;
  fromYear: number | null;
  toYear: number | null;
  artist: string;
  categories: string[];
  keywords: string[];
  withImages: boolean;
}

interface ArtworksSearchActions {
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  setViewType: (viewType: 'grid' | 'table') => void;
  handleFilterReset: () => void;
  // Filter handlers
  setSearch: (search: string) => void;
  setFromYear: (year: number | null) => void;
  setToYear: (year: number | null) => void;
  setArtist: (artist: string) => void;
  setCategories: (categories: string[]) => void;
  setKeywords: (keywords: string[]) => void;
  setWithImages: (withImages: boolean) => void;
}

export function useArtworksSearch(): ArtworksSearchState & ArtworksSearchActions {
  // URL state management with next-usequerystate
  const [page, setPage] = useQueryState('page', 
    parseAsInteger.withDefault(1).withOptions({ 
      throttleMs: 100
    })
  );
  const [pageSize, setPageSize] = useQueryState('pageSize', 
    parseAsInteger.withDefault(12)
  );
  const [search, setSearch] = useQueryState('search', 
    parseAsString.withDefault('').withOptions({ 
      throttleMs: 800
    })
  );
  const [fromYear, setFromYear] = useQueryState('from', 
    parseAsInteger.withOptions({ 
      throttleMs: 1000
    })
  );
  const [toYear, setToYear] = useQueryState('to', 
    parseAsInteger.withOptions({ 
      throttleMs: 1000
    })
  );
  const [withImages, setWithImages] = useQueryState('withImages', 
    parseAsBoolean.withDefault(false)
  );
  const [viewType, setViewType] = useQueryState('view', 
    parseAsString.withDefault('table')
  );
  const [artist, setArtist] = useQueryState('artist', 
    parseAsString.withDefault('').withOptions({ 
      throttleMs: 500
    })
  );
  const [categories, setCategories] = useQueryState('categories', 
    parseAsArrayOf(parseAsString).withDefault([]).withOptions({ 
      throttleMs: 1000
    })
  );
  const [keywords, setKeywords] = useQueryState('keywords', 
    parseAsArrayOf(parseAsString).withDefault([]).withOptions({ 
      throttleMs: 1000
    })
  );

  // Reset page to 1 when search parameters change
  useEffect(() => {
    if (page > 1) {
      setPage(1);
    }
  }, [search, fromYear, toYear, withImages, artist, categories, keywords, setPage]);

  // Use React Query for caching
  const { data, isLoading, error } = useArtworksSearchQuery({
    page,
    pageSize,
    search,
    fromYear: fromYear || undefined,
    toYear: toYear || undefined,
    withImages,
    viewType: viewType as 'grid' | 'table' | undefined,
    artist,
    categories,
    keywords,
  });

  const artworks = data?.artworks || [];
  const total = data?.total || 0;
  const currentPage = page || 1;
  const from = (currentPage - 1) * pageSize + 1;
  const to = Math.min(currentPage * pageSize, total);

  // Enhanced setters that clean up URL when setting to default values
  const enhancedSetSearch = (value: string) => {
    setSearch(value === '' ? null : value);
  };

  const enhancedSetArtist = (value: string) => {
    setArtist(value === '' ? null : value);
  };

  const enhancedSetPage = (value: number) => {
    setPage(value);
  };

  const enhancedSetPageSize = (value: number) => {
    setPageSize(value === 12 ? null : value);
  };

  const enhancedSetWithImages = (value: boolean) => {
    setWithImages(value === false ? null : value);
  };

  const enhancedSetViewType = (value: 'grid' | 'table') => {
    setViewType(value === 'table' ? null : value);
  };

  const enhancedSetCategories = (value: string[]) => {
    setCategories(value.length === 0 ? null : value);
  };

  const enhancedSetKeywords = (value: string[]) => {
    setKeywords(value.length === 0 ? null : value);
  };

  const handleFilterReset = () => {
    setSearch(null);
    setFromYear(null);
    setToYear(null);
    setWithImages(null);
    setViewType(null);
    setArtist(null);
    setCategories(null);
    setKeywords(null);
    setPage(1);
  };

  return {
    loading: isLoading,
    artworks,
    total,
    page: currentPage,
    pageSize,
    viewType: viewType as 'grid' | 'table',
    from,
    to,
    // Filter states
    search: search || '',
    fromYear,
    toYear,
    artist: artist || '',
    categories: categories || [],
    keywords: keywords || [],
    withImages: withImages || false,
    // Actions
    setPage: enhancedSetPage,
    setPageSize: enhancedSetPageSize,
    setViewType: enhancedSetViewType,
    handleFilterReset,
    // Filter actions
    setSearch: enhancedSetSearch,
    setFromYear,
    setToYear,
    setArtist: enhancedSetArtist,
    setCategories: enhancedSetCategories,
    setKeywords: enhancedSetKeywords,
    setWithImages: enhancedSetWithImages,
  };
} 