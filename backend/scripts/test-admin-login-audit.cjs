require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

const BASE_URL = 'http://127.0.0.1:3000';
const ADMIN_USERNAME = 'test_admin';
const ADMIN_PASSWORD = 'TestAdmin!7930';

async function main() {
  const loginRes = await fetch(`${BASE_URL}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: ADMIN_USERNAME, password: ADMIN_PASSWORD }),
  });

  const loginBody = await loginRes.text();
  console.log('loginStatus=', loginRes.status);
  console.log('loginBody=', loginBody);

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  try {
    const audits = await prisma.adminAuditLog.findMany({ where: { action: 'Admin login' }, orderBy: { createdAt: 'desc' }, take: 5 });
    console.log('auditCount=', audits.length);
    audits.forEach((a) => console.log(JSON.stringify(a, null, 2)));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error('ERR', e);
  process.exit(1);
});
