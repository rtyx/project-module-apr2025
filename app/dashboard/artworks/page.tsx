import { Suspense } from 'react';
import ArtworksTable from '@/app/ui/artworks/table';
import { lusitana } from '@/app/ui/fonts';
import Search from '@/app/ui/search';
import { fetchArtworks } from '@/app/lib/data';

export default async function Page({
  searchParams,
}: {
  searchParams?: Promise<{
    query?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const query = params?.query || '';
  const currentPage = Number(params?.page) || 1;
  
  const artworksData = await fetchArtworks(query, currentPage);

  return (
    <div className="w-full">
      <div className="flex w-full items-center justify-between">
        <h1 className={`${lusitana.className} text-2xl`}>Artworks</h1>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 md:mt-8">
        <Search placeholder="Search artworks..." />
      </div>
      <Suspense key={query + currentPage}>
        <ArtworksTable 
          artworks={artworksData.data} 
          pagination={artworksData.pagination}
        />
      </Suspense>
    </div>
  );
} 