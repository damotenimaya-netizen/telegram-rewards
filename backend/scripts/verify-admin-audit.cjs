require('dotenv/config');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function main() {
  const admins = await prisma.adminUser.findMany();
  console.log('adminCount=' + admins.length);
  if (admins.length === 0) {
    const password = 'TestAdmin!' + Math.floor(Math.random() * 9000 + 1000);
    const hash = await bcrypt.hash(password, 10);
    const admin = await prisma.adminUser.create({ data: { username: 'test_admin', passwordHash: hash } });
    console.log('createdAdmin=' + admin.username);
    console.log('createdPassword=' + password);
  }
  const audits = await prisma.adminAuditLog.findMany({ take: 5, orderBy: { createdAt: 'desc' } });
  console.log('auditCount=' + audits.length);
  audits.forEach((a) => console.log(JSON.stringify(a, null, 2)));
}

main()
  .catch((e) => {
    console.error('ERR', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
