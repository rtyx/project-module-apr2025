import { useArtworksInfinite } from '@/app/lib/hooks/use-artworks-infinite';
import { Artwork } from '@/app/types/artwork';
import { parseAsArrayOf, parseAsInteger, parseAsString, useQueryStates } from 'nuqs';
import { ArtworkCardArtwork } from './artwork-card';

interface ArtworksInfiniteSearchState {
  loading: boolean;
  artworks: ArtworkCardArtwork[];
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

/**
 * Maps an Artwork object to ArtworkCardArtwork format
 */
function mapArtworkToCardArtwork(artwork: Artwork): ArtworkCardArtwork {
  return {
    id: artwork.id,
    title: artwork.title,
    imageUrl: artwork.imageUrl,
    personsDisplay: artwork.personsDisplay,
    movements: artwork.movements,
    date: artwork.date,
    materialTechnique: artwork.materialTechnique,
    objectNumber: artwork.objectNumber,
  };
}

export function useArtworksInfiniteSearch(): ArtworksInfiniteSearchState &
  ArtworksInfiniteSearchActions {
  // URL state management with nuqs - much simpler!
  const [filters, setFilters] = useQueryStates({
    pageSize: parseAsInteger.withDefault(24).withOptions({ throttleMs: 500 }),
    search: parseAsString.withDefault('').withOptions({ throttleMs: 800 }),
    from: parseAsInteger.withOptions({ throttleMs: 1000 }),
    to: parseAsInteger.withOptions({ throttleMs: 1000 }),
    view: parseAsString.withDefault('grid'),
    person: parseAsInteger.withOptions({ throttleMs: 500 }),
    categories: parseAsArrayOf(parseAsString).withDefault([]).withOptions({ throttleMs: 1000 }),
    keywords: parseAsArrayOf(parseAsString).withDefault([]).withOptions({ throttleMs: 1000 }),
    artisticMovements: parseAsArrayOf(parseAsString)
      .withDefault([])
      .withOptions({ throttleMs: 1000 }),
    provenanceStatuses: parseAsArrayOf(parseAsString)
      .withDefault([])
      .withOptions({ throttleMs: 1000 }),
  });

  // Use React Query for infinite loading
  const {
    data,
    isLoading,
    error: _error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useArtworksInfinite({
    pageSize: filters.pageSize,
    search: filters.search || undefined,
    fromYear: filters.from || undefined,
    toYear: filters.to || undefined,
    viewType: filters.view as 'grid' | 'table' | undefined,
    person: filters.person || undefined,
    categories: filters.categories.length > 0 ? filters.categories : undefined,
    keywords: filters.keywords.length > 0 ? filters.keywords : undefined,
    artisticMovements: filters.artisticMovements.length > 0 ? filters.artisticMovements : undefined,
    provenanceStatuses:
      filters.provenanceStatuses.length > 0 ? filters.provenanceStatuses : undefined,
  });

  // Flatten all pages into a single array and map to ArtworkCardArtwork format
  const artworks =
    data?.pages.flatMap(page => {
      // Defensive check to ensure page and artworks exist
      if (!page?.artworks || !Array.isArray(page.artworks)) {
        console.warn('Invalid page data structure:', page);
        return [];
      }
      return page.artworks.map(mapArtworkToCardArtwork);
    }) || [];
  const total = data?.pages?.[0]?.total || 0;

  // Simple setters with nuqs - automatic URL cleanup
  const handleFilterReset = () => {
    setFilters({
      pageSize: 24,
      search: '',
      from: null,
      to: null,
      view: 'grid',
      person: null,
      categories: [],
      keywords: [],
      artisticMovements: [],
      provenanceStatuses: [],
    });
  };

  return {
    loading: isLoading,
    artworks,
    total,
    hasNextPage: hasNextPage || false,
    isFetchingNextPage: isFetchingNextPage || false,
    pageSize: filters.pageSize,
    viewType: filters.view as 'grid' | 'table',
    // Filter states
    search: filters.search,
    fromYear: filters.from,
    toYear: filters.to,
    person: filters.person,
    categories: filters.categories,
    keywords: filters.keywords,
    artisticMovements: filters.artisticMovements,
    provenanceStatuses: filters.provenanceStatuses,

    // Actions - much simpler with nuqs!
    setPageSize: (value: number) => void setFilters({ pageSize: value }),
    setViewType: (value: 'grid' | 'table') => void setFilters({ view: value }),
    handleFilterReset,
    fetchNextPage: (options?: any) => {
      void fetchNextPage(options);
    },
    // Filter actions
    setSearch: (value: string) => void setFilters({ search: value }),
    setFromYear: (value: number | null) => void setFilters({ from: value }),
    setToYear: (value: number | null) => void setFilters({ to: value }),
    setArtist: (value: number | null) => void setFilters({ person: value }),
    setCategories: (value: string[]) => void setFilters({ categories: value }),
    setKeywords: (value: string[]) => void setFilters({ keywords: value }),
    setArtisticMovements: (value: string[]) => void setFilters({ artisticMovements: value }),
    setProvenanceStatuses: (value: string[]) => void setFilters({ provenanceStatuses: value }),
  };
}
