import { Suspense } from 'react';
import ArtistsTable from '@/app/ui/artists/table';
import { lusitana } from '@/app/ui/fonts';
import Search from '@/app/ui/search';
import { fetchArtists } from '@/app/lib/data';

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
  
  const artistsData = await fetchArtists(query, currentPage);

  return (
    <div className="w-full">
      <div className="flex w-full items-center justify-between">
        <h1 className={`${lusitana.className} text-2xl`}>Artists</h1>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 md:mt-8">
        <Search placeholder="Search artists..." />
      </div>
      <Suspense key={query + currentPage}>
        <ArtistsTable 
          artists={artistsData.data} 
          pagination={artistsData.pagination}
        />
      </Suspense>
    </div>
  );
} 