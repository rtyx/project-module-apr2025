import postgres from 'postgres';
import {
  Revenue,
} from './definitions';

const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

export async function fetchRevenue() {
  try {
    // Artificially delay a response for demo purposes.
    // Don't do this in production :)

    // console.log('Fetching revenue data...');
    // await new Promise((resolve) => setTimeout(resolve, 3000));

    const data = await sql<Revenue[]>`SELECT * FROM revenue`;

    // console.log('Data fetch completed after 3 seconds.');

    return data;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch revenue data.');
  }
}

export async function fetchArtists(query: string, currentPage: number) {
  try {
    const { getArtists } = await import('@/app/lib/artists');
    return await getArtists(query, currentPage);
  } catch (err) {
    console.error('Database Error:', err);
    throw new Error('Failed to fetch artists.');
  }
}

export async function fetchArtworks(query: string, currentPage: number) {
  try {
    const { getArtworks } = await import('@/app/lib/artworks');
    return await getArtworks(query, currentPage);
  } catch (err) {
    console.error('Database Error:', err);
    throw new Error('Failed to fetch artworks.');
  }
}
