import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // This is the main seed entry point
  // Import and run the consolidated seed function
  console.log('🌱 Starting consolidated seeding process...');
  
  try {
    // Import the consolidated seed function
    const { seedConsolidated } = await import('./seed-consolidated');
    await seedConsolidated();
    console.log('✅ Seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
