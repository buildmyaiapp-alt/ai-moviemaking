// Creates (or updates) a single real OWNER admin account. Run this against
// production once, with real values, instead of prisma/seed.ts (which also
// creates a dummy test batch/student/payment — fine for local dev, not for
// production).
//
// Usage: set ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD in the environment
// (e.g. in a local .env pointed at the production DATABASE_URL, or via
// `vercel env pull`), then run `npm run db:seed-admin`.

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error("Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD before running this.");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.admin.upsert({
    where: { email },
    update: { name, passwordHash, role: "OWNER" },
    create: { name, email, passwordHash, role: "OWNER" },
  });

  console.log(`Admin account ready: ${email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
