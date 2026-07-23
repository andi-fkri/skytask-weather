import { PrismaClient } from '@prisma/client';

// Singleton instance of PrismaClient
export const prisma = new PrismaClient();

export async function initDb() {
  try {
    await prisma.$connect();
    console.log('✅ Connected to SQLite database via Prisma ORM');
  } catch (error: any) {
    console.error('❌ Prisma Database Connection Error:', error.message);
  }
}
