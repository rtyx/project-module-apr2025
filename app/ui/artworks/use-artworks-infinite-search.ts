import { useArtworksInfinite } from '@/app/lib/hooks/use-artworks-infinite';
import { parseAsArrayOf, parseAsInteger, parseAsString, useQueryState } from 'next-usequerystate';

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
  person: number | null;
  categories: string[];
  keywords: string[];
  artisticMovements: string[];
  provenanceStatuses: string[];
}

interface ArtworksInfiniteSearchActions {
  setPageSize: (pageSize: number) => void;
  setViewType: (viewType: 'grid' | 'table') => void;
  handleFilterReset: () => void;
  fetchNextPage: () => void;
  // Filter actions
  setSearch: (search: string) => void;
  setFromYear: (fromYear: number | null) => void;
  setToYear: (toYear: number | null) => void;
  setArtist: (person: number | null) => void;
  setCategories: (categories: string[]) => void;
  setKeywords: (keywords: string[]) => void;
  setArtisticMovements: (artisticMovements: string[]) => void;
  setProvenanceStatuses: (provenanceStatuses: string[]) => void;
}

export function useArtworksInfiniteSearch(): ArtworksInfiniteSearchState &
  ArtworksInfiniteSearchActions {
  // URL state management with next-usequerystate
  const [pageSize, setPageSize] = useQueryState('pageSize', parseAsInteger.withDefault(24));
  const [search, setSearch] = useQueryState(
    'search',
    parseAsString.withDefault('').withOptions({
      throttleMs: 800,
    })
  );
  const [fromYear, setFromYear] = useQueryState(
    'from',
    parseAsInteger.withOptions({
      throttleMs: 1000,
    })
  );
  const [toYear, setToYear] = useQueryState(
    'to',
    parseAsInteger.withOptions({
      throttleMs: 1000,
    })
  );

  const [viewType, setViewType] = useQueryState('view', parseAsString.withDefault('grid'));
  const [person, setArtist] = useQueryState(
    'person',
    parseAsInteger.withOptions({
      throttleMs: 500,
    })
  );
  const [categories, setCategories] = useQueryState(
    'categories',
    parseAsArrayOf(parseAsString).withDefault([]).withOptions({
      throttleMs: 1000,
    })
  );
  const [keywords, setKeywords] = useQueryState(
    'keywords',
    parseAsArrayOf(parseAsString).withDefault([]).withOptions({
      throttleMs: 1000,
    })
  );
  const [artisticMovements, setArtisticMovements] = useQueryState(
    'artisticMovements',
    parseAsArrayOf(parseAsString).withDefault([]).withOptions({
      throttleMs: 1000,
    })
  );
  const [provenanceStatuses, setProvenanceStatuses] = useQueryState(
    'provenanceStatuses',
    parseAsArrayOf(parseAsString).withDefault([]).withOptions({
      throttleMs: 1000,
    })
  );

  // Use React Query for infinite loading
  const {
    data,
    isLoading,
    error: _error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useArtworksInfinite({
    pageSize: pageSize || 24,
    search: search || undefined,
    fromYear: fromYear || undefined,
    toYear: toYear || undefined,
    viewType: viewType as 'grid' | 'table' | undefined,
    person: person || undefined,
    categories: categories || undefined,
    keywords: keywords || undefined,
    artisticMovements: artisticMovements || undefined,
    provenanceStatuses: provenanceStatuses || undefined,
  });

  // Flatten all pages into a single array
  const artworks = data?.pages.flatMap(page => page.artworks) || [];
  const total = data?.pages[0]?.total || 0;

  // Enhanced setters that clean up URL when setting to default values
  const enhancedSetSearch = (value: string) => {
    setSearch(value === '' ? null : value);
  };

  const enhancedSetArtist = (value: number | null) => {
    setArtist(value === 0 ? null : value);
  };

  const enhancedSetPageSize = (value: number) => {
    setPageSize(value === 24 ? null : value);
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

  const enhancedSetProvenanceStatuses = (value: string[]) => {
    setProvenanceStatuses(value.length === 0 ? null : value);
  };

  const handleFilterReset = () => {
    setSearch(null);
    setFromYear(null);
    setToYear(null);
    setArtist(null);
    setCategories(null);
    setKeywords(null);
    setArtisticMovements(null);
    setProvenanceStatuses(null);
    setViewType(null);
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
    person: person,
    categories: categories || [],
    keywords: keywords || [],
    artisticMovements: artisticMovements || [],
    provenanceStatuses: provenanceStatuses || [],

    // Actions
    setPageSize: enhancedSetPageSize,
    setViewType: enhancedSetViewType,
    handleFilterReset,
    fetchNextPage: (options?: any) => {
      void fetchNextPage(options);
    },
    // Filter actions
    setSearch: enhancedSetSearch,
    setFromYear: (value: number | null) => {
      void setFromYear(value);
    },
    setToYear: (value: number | null) => {
      void setToYear(value);
    },
    setArtist: enhancedSetArtist,
    setCategories: enhancedSetCategories,
    setKeywords: enhancedSetKeywords,
    setArtisticMovements: (value: string[]) => {
      void setArtisticMovements(value);
    },
    setProvenanceStatuses: enhancedSetProvenanceStatuses,
  };
}
