import { lusitana } from '@/app/ui/fonts';
import Search from '@/app/ui/search';

interface Artwork {
  id: number;
  title: string;
  alternativeTitles: string | null;
  technique: string | null;
  dimensions: string | null;
  inventoryKey: string | null;
  credit: string | null;
  editionNr: string | null;
  dateFrom: number | null;
  dateTo: number | null;
  place: string | null;
  category: string | null;
  movements: string[] | null;
  keywords: string[] | null;
  imageUrl: string | null;
}

export default async function ArtworksTable({
  artworks,
  pagination,
}: {
  artworks: Artwork[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}) {
  return (
    <div className="w-full">
      <div className="mt-6 flow-root">
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full align-middle">
            <div className="overflow-hidden rounded-md bg-gray-50 p-2 md:pt-0">
              <div className="md:hidden">
                {artworks?.map((artwork) => (
                  <div
                    key={artwork.id}
                    className="mb-2 w-full rounded-md bg-white p-4"
                  >
                    <div className="flex items-center justify-between border-b pb-4">
                      <div>
                        <div className="mb-2 flex items-center">
                          <p className="text-lg font-semibold">{artwork.title}</p>
                        </div>
                        <p className="text-sm text-gray-500">
                          {artwork.alternativeTitles}
                        </p>
                      </div>
                    </div>
                    <div className="flex w-full items-center justify-between border-b py-5">
                      <div className="flex w-1/2 flex-col">
                        <p className="text-xs">Technique</p>
                        <p className="font-medium">{artwork.technique}</p>
                      </div>
                      <div className="flex w-1/2 flex-col">
                        <p className="text-xs">Category</p>
                        <p className="font-medium">{artwork.category}</p>
                      </div>
                    </div>
                    <div className="pt-4 text-sm">
                      <p>Date: {artwork.dateFrom} - {artwork.dateTo}</p>
                      <p>Place: {artwork.place}</p>
                      <p>Credit: {artwork.credit}</p>
                    </div>
                  </div>
                ))}
              </div>
              <table className="hidden min-w-full rounded-md text-gray-900 md:table">
                <thead className="rounded-md bg-gray-50 text-left text-sm font-normal">
                  <tr>
                    <th scope="col" className="px-4 py-5 font-medium sm:pl-6">
                      Title
                    </th>
                    <th scope="col" className="px-3 py-5 font-medium">
                      Alternative Titles
                    </th>
                    <th scope="col" className="px-3 py-5 font-medium">
                      Technique
                    </th>
                    <th scope="col" className="px-3 py-5 font-medium">
                      Category
                    </th>
                    <th scope="col" className="px-4 py-5 font-medium">
                      Date
                    </th>
                    <th scope="col" className="px-4 py-5 font-medium">
                      Place
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200 text-gray-900">
                  {artworks.map((artwork) => (
                    <tr key={artwork.id} className="group">
                      <td className="whitespace-nowrap bg-white py-5 pl-4 pr-3 text-sm text-black group-first-of-type:rounded-md group-last-of-type:rounded-md sm:pl-6">
                        <div className="flex items-center gap-3">
                          <p className="font-semibold">{artwork.title}</p>
                        </div>
                      </td>
                      <td className="whitespace-nowrap bg-white px-4 py-5 text-sm">
                        {artwork.alternativeTitles}
                      </td>
                      <td className="whitespace-nowrap bg-white px-4 py-5 text-sm">
                        {artwork.technique}
                      </td>
                      <td className="whitespace-nowrap bg-white px-4 py-5 text-sm">
                        {artwork.category}
                      </td>
                      <td className="whitespace-nowrap bg-white px-4 py-5 text-sm">
                        {artwork.dateFrom} - {artwork.dateTo}
                      </td>
                      <td className="whitespace-nowrap bg-white px-4 py-5 text-sm group-first-of-type:rounded-md group-last-of-type:rounded-md">
                        {artwork.place}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      {pagination && (
        <div className="mt-5 flex w-full justify-center">
          <div className="flex items-center gap-2">
            <p className="text-sm text-gray-700">
              Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
              {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
              {pagination.total} results
            </p>
          </div>
        </div>
      )}
    </div>
  );
} 