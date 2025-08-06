import { getSignedImageUrl } from '@/app/util/s3';
import { prisma } from '@/app/lib/db';
import type { Artwork, ArtworkWhereInput } from '@/app/lib/types';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const page = parseInt(searchParams.get('page') || '1');
  const pageSize = parseInt(searchParams.get('pageSize') || '12');
  const search = searchParams.get('search');
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const withImages = searchParams.get('withImages');
  const artist = searchParams.get('artist');
  const imgSize = searchParams.get('imgSize');
  const categories: string[] = searchParams.get('categories')?.split(',') || [];
  const keywords: string[] = searchParams.get('keywords')?.split(',') || [];

  const skip = (page - 1) * pageSize;
  const take = pageSize;

  const whereClause: ArtworkWhereInput = {};

  if (from && to) {
    whereClause.dateFrom = {
      gte: parseInt(from),
      lte: parseInt(to)
    };
  } else if (from) {
    whereClause.dateFrom = {
      gte: parseInt(from)
    };
  } else if (to) {
    whereClause.dateFrom = {
      lte: parseInt(to)
    };
  }

  if (withImages) {
    whereClause.multimediaReference = {
      not: '0.jpg'
    };
  }

  if (search) {
    // TODO: We need to deburr the search string to remove accents
    // Try searching for Öl auf Leinwand
    whereClause.OR = [
      {
        personsDisplay: {
          contains: search,
          mode: 'insensitive'
        }
      },
      {
        title: {
          contains: search,
          mode: 'insensitive'
        }
      },
      {
        technique: {
          contains: search,
          mode: 'insensitive'
        }
      },
      {
        credit: {
          contains: search,
          mode: 'insensitive'
        }
      },
      {
        alternativeTitles: {
          contains: search,
          mode: 'insensitive'
        }
      }
    ];
  }

  if (artist) {
    try {
      const name = artist.replace(/\s*\(\d{4}\)$/, '').trim();
      const yearMatch = artist.match(/\((\d{4})\)/);

      if (yearMatch) {
        const year = parseInt(yearMatch[1]);

        whereClause.AND = [
          {
            personsDisplay: {
              contains: name,
              mode: 'insensitive'
            }
          },
          {
            personsDisplay: {
              contains: year.toString(),
              mode: 'insensitive'
            }
          }
        ];
      } else {
        whereClause.personsDisplay = {
          contains: name,
          mode: 'insensitive'
        };
      }
    } catch (error) {
      console.error('Failed to parse artist year:', error);
    }
  }

  if (categories && categories.length > 0) {
    whereClause.category = {
      in: categories
    };
  }

  if (keywords && keywords.length > 0) {
    whereClause.keywords = {
      hasSome: keywords
    };
  }

  let artworks = await prisma.artwork.findMany({
    skip,
    take,
    where: whereClause,
    orderBy: [
      { multimediaReference: { sort: 'asc', nulls: 'last' } },
      { title: { sort: 'asc', nulls: 'last' } }
    ]
  });

  artworks = await Promise.all(
    artworks.map(async (artwork: Artwork) => {
      if (!artwork.multimediaReference) {
        return artwork;
      }

      let url = `img/${artwork.id}.jpg`;

      if (imgSize === '200') {
        url = `thumbnails_200/${artwork.id}.jpg`;
      }

      if (imgSize === '400') {
        url = `thumbnails_400/${artwork.id}.jpg`;
      }

      return ({
        ...artwork,
        imageUrl: await getSignedImageUrl(url)
      });
    })
  );

  const total = await prisma.artwork.count({
    where: whereClause
  });

  return Response.json({
    artworks,
    total
  });
} 