import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function main() {
  const username = 'release_admin';
  const password = 'ReleaseAdmin123!';
  const existing = await prisma.adminUser.findUnique({ where: { username } });
  if (existing) {
    console.log('admin exists', username);
  } else {
    const hash = await bcrypt.hash(password, 10);
    await prisma.adminUser.create({ data: { username, passwordHash: hash } });
    console.log('created admin', username, 'password', password);
  }
}

main()
  .catch((e) => {
    console.error('ERR', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
