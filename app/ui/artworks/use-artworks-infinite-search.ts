import { useEffect } from 'react';
import { useQueryState, parseAsInteger, parseAsBoolean, parseAsString, parseAsArrayOf } from 'next-usequerystate';
import { useArtworksInfinite } from '@/app/lib/hooks/use-artworks-infinite';

interface ArtworksInfiniteSearchState {
  loading: boolean;
  artworks: any[];
  total: number;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  pageSize: number;
  viewType: 'grid' | 'table';
  // Filter states
  search: string;
  fromYear: number | null;
  toYear: number | null;
  artist: string;
  categories: string[];
  keywords: string[];
  withImages: boolean; // Defaults to true (show only artworks with images)
}

interface ArtworksInfiniteSearchActions {
  setPageSize: (pageSize: number) => void;
  setViewType: (viewType: 'grid' | 'table') => void;
  handleFilterReset: () => void;
  fetchNextPage: () => void;
  // Filter handlers
  setSearch: (search: string) => void;
  setFromYear: (year: number | null) => void;
  setToYear: (year: number | null) => void;
  setArtist: (artist: string) => void;
  setCategories: (categories: string[]) => void;
  setKeywords: (keywords: string[]) => void;
  setWithImages: (withImages: boolean) => void;
}

export function useArtworksInfiniteSearch(): ArtworksInfiniteSearchState & ArtworksInfiniteSearchActions {
  // URL state management with next-usequerystate
  const [pageSize, setPageSize] = useQueryState('pageSize', 
    parseAsInteger.withDefault(24) // Increased page size for better infinite scroll experience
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
    parseAsBoolean.withDefault(true)
  );
  const [viewType, setViewType] = useQueryState('view', 
    parseAsString.withDefault('grid') // Default to grid view for masonry layout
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

  // Use React Query for infinite loading
  const { 
    data, 
    isLoading, 
    error, 
    hasNextPage, 
    isFetchingNextPage, 
    fetchNextPage 
  } = useArtworksInfinite({
    pageSize: pageSize || 24,
    search: search || undefined,
    fromYear: fromYear || undefined,
    toYear: toYear || undefined,
    withImages: withImages || true,
    viewType: viewType as 'grid' | 'table' | undefined,
    artist: artist || undefined,
    categories: categories || undefined,
    keywords: keywords || undefined,
  });

  // Flatten all pages into a single array
  const artworks = data?.pages.flatMap(page => page.artworks) || [];
  const total = data?.pages[0]?.total || 0;

  // Enhanced setters that clean up URL when setting to default values
  const enhancedSetSearch = (value: string) => {
    setSearch(value === '' ? null : value);
  };

  const enhancedSetArtist = (value: string) => {
    setArtist(value === '' ? null : value);
  };

  const enhancedSetPageSize = (value: number) => {
    setPageSize(value === 24 ? null : value);
  };

  const enhancedSetWithImages = (value: boolean) => {
    setWithImages(value === true ? null : value);
  };

  const enhancedSetViewType = (value: 'grid' | 'table') => {
    setViewType(value === 'grid' ? null : value);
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
    setWithImages(true); // Reset to true (show only artworks with images)
    setViewType(null);
    setArtist(null);
    setCategories(null);
    setKeywords(null);
    setPageSize(24);
  };

  return {
    loading: isLoading,
    artworks,
    total,
    hasNextPage: hasNextPage || false,
    isFetchingNextPage: isFetchingNextPage || false,
    pageSize: pageSize || 24,
    viewType: viewType as 'grid' | 'table',
    // Filter states
    search: search || '',
    fromYear,
    toYear,
    artist: artist || '',
    categories: categories || [],
    keywords: keywords || [],
    withImages: withImages || true,
    // Actions
    setPageSize: enhancedSetPageSize,
    setViewType: enhancedSetViewType,
    handleFilterReset,
    fetchNextPage,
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
