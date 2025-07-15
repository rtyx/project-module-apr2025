import { seedArtists } from './seedArtists';
import { seedArtworks } from './seedArtworks';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await seedArtists();
  await seedArtworks();
}

main()
  .then(async () => {
    console.log('All data successfully seeded!!!');
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
