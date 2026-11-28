import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { TOTAL_CLASSES } from "../src/lib/curriculum";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("changeme123", 10);

  const owner = await prisma.admin.upsert({
    where: { email: "palashrajak21@gmail.com" },
    update: {},
    create: {
      name: "Palash",
      email: "palashrajak21@gmail.com",
      passwordHash,
      role: "OWNER",
    },
  });

  const batch = await prisma.batch.upsert({
    where: { id: "seed-batch-1" },
    update: {},
    create: {
      id: "seed-batch-1",
      name: "15 Nov 2026 batch",
      startDate: new Date("2026-11-15"),
      classDays: "Saturday, Sunday",
      classTime: "11:00 AM - 1:00 PM IST",
      trainerId: owner.id,
    },
  });

  const classSessions: { id: string; classNumber: number }[] = [];
  for (let classNumber = 1; classNumber <= TOTAL_CLASSES; classNumber++) {
    const isFirst = classNumber === 1;
    const classSession = await prisma.session.upsert({
      where: { batchId_classNumber: { batchId: batch.id, classNumber } },
      update: {},
      create: {
        batchId: batch.id,
        classNumber,
        title: isFirst ? "Class 1: Intro + App idea" : `Class ${classNumber}`,
        scheduledAt: isFirst ? new Date("2026-11-15T11:00:00+05:30") : null,
        zoomLink: isFirst ? "https://zoom.us/j/example" : null,
      },
    });
    classSessions.push({ id: classSession.id, classNumber: classSession.classNumber });
  }

  const student = await prisma.student.upsert({
    where: { phone: "919999999999" },
    update: {},
    create: {
      name: "Test Student",
      phone: "919999999999",
      stage: "TRAINING",
      tokenPaidAt: new Date(),
      qualificationResult: "PASSED",
      fullPaidAt: new Date(),
      fullAmount: 15000,
      batchId: batch.id,
    },
  });

  const class1 = classSessions.find((s) => s.classNumber === 1);
  if (class1) {
    await prisma.attendance.upsert({
      where: { studentId_sessionId: { studentId: student.id, sessionId: class1.id } },
      update: {},
      create: {
        studentId: student.id,
        sessionId: class1.id,
        status: "PRESENT",
        markedById: owner.id,
      },
    });
  }

  await prisma.progress.upsert({
    where: { id: "seed-progress-1" },
    update: {},
    create: {
      id: "seed-progress-1",
      studentId: student.id,
      recordedById: owner.id,
      title: "Week 1: App idea + UI",
      score: 80,
      notes: "Good start, needs clearer wireframes.",
    },
  });

  console.log("Seeded admin login: palashrajak21@gmail.com / changeme123");
  console.log("Seeded test student phone: 9999999999 (OTP will print in server logs)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
