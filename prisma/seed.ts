import { seedArtistsNew } from './seedArtistsNew';
import { seedArtworksNew } from './seedArtworksNew';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await seedArtistsNew();
  await seedArtworksNew();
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
