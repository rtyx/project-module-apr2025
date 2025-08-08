import { useQueryState } from 'next-usequerystate';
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
}

interface ArtworksSearchActions {
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  setViewType: (viewType: 'grid' | 'table') => void;
  handleFilterReset: () => void;
}

export function useArtworksSearch(): ArtworksSearchState & ArtworksSearchActions {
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

  // Use React Query for caching
  const { data, isLoading, error } = useArtworksSearchQuery({
    page,
    pageSize,
    search,
    fromYear,
    toYear,
    withImages,
    viewType,
    artist,
    categories,
    keywords,
  });

  const artworks = data?.artworks || [];
  const total = data?.total || 0;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  const handleFilterReset = () => {
    setSearch('');
    setFromYear(undefined);
    setToYear(undefined);
    setWithImages(false);
    setViewType('table');
    setArtist('');
    setCategories([]);
    setKeywords([]);
    setPage(1);
  };

  return {
    loading: isLoading,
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