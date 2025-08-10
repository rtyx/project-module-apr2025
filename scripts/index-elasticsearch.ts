import { prisma } from '../app/lib/db';
import { initializeIndices, indexArtworks, indexArtists } from '../app/lib/elasticsearch/index';
import { getSignedImageUrl } from '../app/util/s3';

async function indexAllData() {
  try {
    console.log('Checking Elasticsearch indices...');
    // Skip initialization since indices already exist
    // await initializeIndices();

    console.log('Fetching all artworks from database...');
    const artworks = await prisma.artwork.findMany({
      orderBy: { id: 'asc' }
    });

    console.log(`Found ${artworks.length} artworks to index`);

    // Process artworks in batches to avoid memory issues
    const batchSize = 100;
    for (let i = 0; i < artworks.length; i += batchSize) {
      const batch = artworks.slice(i, i + batchSize);
      
      // Add image URLs to artworks that actually have images in S3
      const artworksWithImages = await Promise.all(
        batch.map(async (artwork) => {
          if (!artwork.hasImageInS3) {
            return artwork;
          }

          // Only add imageUrl if we have a multimediaReference
          if (artwork.multimediaReference && artwork.multimediaReference !== '0.jpg') {
            const url = `img/${artwork.multimediaReference}`;
            return {
              ...artwork,
              imageUrl: await getSignedImageUrl(url)
            };
          }

          return artwork;
        })
      );

      console.log(`Indexing batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(artworks.length / batchSize)}`);
      await indexArtworks(artworksWithImages);
    }

    console.log('Fetching all artists from database...');
    const artists = await prisma.artist.findMany({
      orderBy: { id: 'asc' }
    });

    console.log(`Found ${artists.length} artists to index`);

    // Process artists in batches
    for (let i = 0; i < artists.length; i += batchSize) {
      const batch = artists.slice(i, i + batchSize);
      
      console.log(`Indexing artist batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(artists.length / batchSize)}`);
      await indexArtists(batch);
    }

    console.log('Elasticsearch indexing completed successfully!');
  } catch (error) {
    console.error('Error during Elasticsearch indexing:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the indexing script
if (require.main === module) {
  indexAllData();
}
