import { PrismaClient } from '@prisma/client';
import postgres from 'postgres';

// Prisma Client singleton pattern
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// Postgres connection singleton
const globalForPostgres = globalThis as unknown as {
  postgres: postgres.Sql | undefined;
};

export const sql = globalForPostgres.postgres ?? postgres(process.env.POSTGRES_URL!, { 
  ssl: 'require',
  max: 10, // Connection pool size
  idle_timeout: 20, // Close connections after 20 seconds of inactivity
});

if (process.env.NODE_ENV !== 'production') {
  globalForPostgres.postgres = sql;
}

// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
  await sql.end();
});

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  await sql.end();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  await sql.end();
  process.exit(0);
}); 