import { PrismaClient } from "@prisma/client";
import { hashSync } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = hashSync("password", 10);

  // Create users
  const scientist1 = await prisma.user.upsert({
    where: { employeeId: "SCI001" },
    update: {},
    create: {
      employeeId: "SCI001",
      name: "Dr. Amit Kumar",
      email: "scientist1@institute.org",
      passwordHash: password,
      designation: "Senior Scientist",
      division: "Chemical Sciences",
      roles: {
        create: [{ name: "SCIENTIST" }],
      },
    },
  });

  const scientist2 = await prisma.user.upsert({
    where: { employeeId: "SCI002" },
    update: {},
    create: {
      employeeId: "SCI002",
      name: "Dr. Priya Sharma",
      email: "scientist2@institute.org",
      passwordHash: password,
      designation: "Principal Scientist",
      division: "Biological Sciences",
      roles: {
        create: [{ name: "SCIENTIST" }],
      },
    },
  });

  const collegium1 = await prisma.user.upsert({
    where: { employeeId: "COL001" },
    update: {},
    create: {
      employeeId: "COL001",
      name: "Dr. Rajesh Verma",
      email: "collegium1@institute.org",
      passwordHash: password,
      designation: "Chief Scientist",
      division: "Chemical Sciences",
      roles: {
        create: [{ name: "COLLEGIUM_MEMBER" }],
      },
    },
  });

  const collegium2 = await prisma.user.upsert({
    where: { employeeId: "COL002" },
    update: {},
    create: {
      employeeId: "COL002",
      name: "Dr. Sunita Patel",
      email: "collegium2@institute.org",
      passwordHash: password,
      designation: "Chief Scientist",
      division: "Chemical Sciences",
      roles: {
        create: [{ name: "COLLEGIUM_MEMBER" }],
      },
    },
  });

  const chairman1 = await prisma.user.upsert({
    where: { employeeId: "CHR001" },
    update: {},
    create: {
      employeeId: "CHR001",
      name: "Dr. Vikram Singh",
      email: "chairman1@institute.org",
      passwordHash: password,
      designation: "Outstanding Scientist",
      division: "Chemical Sciences",
      roles: {
        create: [{ name: "COLLEGIUM_CHAIRMAN" }],
      },
    },
  });

  const committee1 = await prisma.user.upsert({
    where: { employeeId: "COM001" },
    update: {},
    create: {
      employeeId: "COM001",
      name: "Dr. Anand Mehta",
      email: "committee1@institute.org",
      passwordHash: password,
      designation: "Director",
      division: "Administration",
      roles: {
        create: [{ name: "EMPOWERED_COMMITTEE" }],
      },
    },
  });

  const admin1 = await prisma.user.upsert({
    where: { employeeId: "ADM001" },
    update: {},
    create: {
      employeeId: "ADM001",
      name: "Admin User",
      email: "admin1@institute.org",
      passwordHash: password,
      designation: "System Administrator",
      division: "IT",
      roles: {
        create: [{ name: "ADMINISTRATOR" }],
      },
    },
  });

  // Create appraisal cycle
  await prisma.appraisalCycle.upsert({
    where: { id: "cycle-2025-2026" },
    update: {},
    create: {
      id: "cycle-2025-2026",
      name: "2025-2026",
      startDate: new Date("2025-04-01"),
      endDate: new Date("2026-03-31"),
      status: "OPEN",
    },
  });

  console.log("Seed data created successfully!");
  console.log("Test users (all passwords: 'password'):");
  console.log("  scientist1@institute.org  (Scientist)");
  console.log("  scientist2@institute.org  (Scientist)");
  console.log("  collegium1@institute.org  (Collegium Member)");
  console.log("  collegium2@institute.org  (Collegium Member)");
  console.log("  chairman1@institute.org   (Collegium Chairman)");
  console.log("  committee1@institute.org  (Empowered Committee)");
  console.log("  admin1@institute.org      (Administrator)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
