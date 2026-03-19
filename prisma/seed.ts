import { PrismaClient } from "@prisma/client";
import { hashSync } from "bcryptjs";

const prisma = new PrismaClient();

const PASSWORD_HASH = hashSync("password", 10);

// ─── Scientist Data ──────────────────────────────────────────────
interface ScientistData {
  sno: number;
  employeeId: string;
  name: string;
  email: string;
  designation: string;
  coreArea: string;
  expertise: string;
}

const scientists: ScientistData[] = [
  { sno: 1, employeeId: "AMPRI-001", name: "Dr. P. Asokan", email: "p.asokan@ampri.res.in", designation: "Chief Scientist", coreArea: "Engineering Sciences & Technology", expertise: "Hybrid Green Composite Materials" },
  { sno: 2, employeeId: "AMPRI-002", name: "Dr Mohd. Akram Khan", email: "mohd.akram.khan@ampri.res.in", designation: "Chief Scientist", coreArea: "Physical Earths and Environmental Sciences", expertise: "Industrial Waste Utilization" },
  { sno: 3, employeeId: "AMPRI-003", name: "Shri Hemant Shukla", email: "hemant.shukla@ampri.res.in", designation: "Chief Scientist", coreArea: "Material Science and Technology", expertise: "Polymer Science Carbon fibre" },
  { sno: 4, employeeId: "AMPRI-004", name: "Dr Manish Mudgal", email: "manish.mudgal@ampri.res.in", designation: "Chief Scientist", coreArea: "Physical Earths and Environmental Sciences", expertise: "Environmental Engg Industrial Waste" },
  { sno: 5, employeeId: "AMPRI-005", name: "Dr. Deepti Mishra", email: "deepti.mishra@ampri.res.in", designation: "Chief Scientist", coreArea: "Physical Earths and Environmental Sciences", expertise: "Geopolymer/Polymer Coatings" },
  { sno: 6, employeeId: "AMPRI-006", name: "Shri H.N. Bhargaw", email: "h.n.bhargaw@ampri.res.in", designation: "Chief Scientist", coreArea: "Physics & Electronics", expertise: "Smart Metallic Material SMA" },
  { sno: 7, employeeId: "AMPRI-007", name: "Dr Sanjeev Saxena", email: "sanjeev.saxena@ampri.res.in", designation: "Chief Scientist", coreArea: "Engineering Sciences & Technology", expertise: "Fracture Mechanics FEM" },
  { sno: 8, employeeId: "AMPRI-008", name: "Dr. Neeta V.M.Khalkho", email: "neeta.v.m.khalkho@ampri.res.in", designation: "Chief Scientist", coreArea: "Management of Science and Technology", expertise: "S&T Management" },
  { sno: 9, employeeId: "AMPRI-009", name: "Dr. J. P. Chourasia", email: "j.p.chourasia@ampri.res.in", designation: "Chief Scientist", coreArea: "Management of Science and Technology", expertise: "S&T Management" },
  { sno: 10, employeeId: "AMPRI-010", name: "Shri Prabhat Kumar Baghel", email: "prabhat.kumar.baghel@ampri.res.in", designation: "Sr Principal Scientist", coreArea: "Physics & Electronics", expertise: "Optoelectronics Smart materials" },
  { sno: 11, employeeId: "AMPRI-011", name: "Dr. Vandana", email: "vandana@ampri.res.in", designation: "Sr Principal Scientist", coreArea: "Material Science and Technology", expertise: "Solar Cells" },
  { sno: 12, employeeId: "AMPRI-012", name: "Dr. Raju Khan", email: "raju.khan@ampri.res.in", designation: "Sr Principal Scientist", coreArea: "Chemical Sciences & Chemical Engineering", expertise: "Biomaterials Biosensors" },
  { sno: 13, employeeId: "AMPRI-013", name: "Sh. Sandeep Singhai", email: "sandeep.singhai@ampri.res.in", designation: "Sr Principal Scientist", coreArea: "Management of Science and Technology", expertise: "Planning IP Management" },
  { sno: 14, employeeId: "AMPRI-014", name: "Sh. R.K. Bharilya", email: "r.k.bharilya@ampri.res.in", designation: "Sr Principal Scientist", coreArea: "Engineering Sciences & Technology", expertise: "Advanced materials processes" },
  { sno: 15, employeeId: "AMPRI-015", name: "Dr. Gaurav Kumar Gupta", email: "gaurav.kumar.gupta@ampri.res.in", designation: "Sr Principal Scientist", coreArea: "Material Science and Technology", expertise: "Al foam composites" },
  { sno: 16, employeeId: "AMPRI-016", name: "Dr. N. Satish", email: "n.satish@ampri.res.in", designation: "Sr Principal Scientist", coreArea: "Material Science and Technology", expertise: "Graphene Additive manufacturing" },
  { sno: 17, employeeId: "AMPRI-017", name: "Dr. Sarika Verma", email: "sarika.verma@ampri.res.in", designation: "Sr Principal Scientist", coreArea: "Physical Earths and Environmental Sciences", expertise: "Waste to wealth" },
  { sno: 18, employeeId: "AMPRI-018", name: "Dr.Kirti Soni", email: "kirti.soni@ampri.res.in", designation: "Sr Principal Scientist", coreArea: "Physics & Electronics", expertise: "Applied Acoustics" },
  { sno: 19, employeeId: "AMPRI-019", name: "Dr. Meraj Ahmed", email: "meraj.ahmed@ampri.res.in", designation: "Sr Principal Scientist", coreArea: "Engineering Sciences & Technology", expertise: "Electromagnetic forming" },
  { sno: 20, employeeId: "AMPRI-020", name: "Dr. Archana Singh", email: "archana.singh@ampri.res.in", designation: "Sr Principal Scientist", coreArea: "Material Science and Technology", expertise: "Environmental Sciences" },
  { sno: 21, employeeId: "AMPRI-021", name: "Dr. Neeraj Dwivedi", email: "neeraj.dwivedi@ampri.res.in", designation: "Sr Principal Scientist", coreArea: "Material Science and Technology", expertise: "Thin Films 2D Materials" },
  { sno: 22, employeeId: "AMPRI-022", name: "Dr. Sanjay kumar Panthi", email: "sanjay.kumar.panthi@ampri.res.in", designation: "Sr Principal Scientist", coreArea: "Engineering Sciences & Technology", expertise: "Sheet metal forming" },
  { sno: 23, employeeId: "AMPRI-023", name: "Dr. Rajesh Patidar", email: "rajesh.patidar@ampri.res.in", designation: "Principal Scientist", coreArea: "Chemical Sciences & Chemical Engineering", expertise: "Materials Chemistry" },
  { sno: 24, employeeId: "AMPRI-024", name: "Dr. Satanand Mishra", email: "satanand.mishra@ampri.res.in", designation: "Principal Scientist", coreArea: "Management of Science and Technology", expertise: "Water Resource Management" },
  { sno: 25, employeeId: "AMPRI-025", name: "Dr. Alka Mishra", email: "alka.mishra@ampri.res.in", designation: "Principal Scientist", coreArea: "Material Science and Technology", expertise: "Material Science" },
  { sno: 26, employeeId: "AMPRI-026", name: "Sh Venkat Appla Narasayya CH", email: "venkat.appla.narasayya.ch@ampri.res.in", designation: "Principal Scientist", coreArea: "Material Science and Technology", expertise: "Metallurgy" },
  { sno: 27, employeeId: "AMPRI-027", name: "Dr. Chetna Dhand", email: "chetna.dhand@ampri.res.in", designation: "Principal Scientist", coreArea: "Material Science and Technology", expertise: "2D Nanomaterials Biosensors" },
  { sno: 28, employeeId: "AMPRI-028", name: "Dr. Pradip Kumar", email: "pradip.kumar@ampri.res.in", designation: "Principal Scientist", coreArea: "Material Science and Technology", expertise: "2D materials graphene MXenes" },
  { sno: 29, employeeId: "AMPRI-029", name: "Sh. Abhishek Pandey", email: "abhishek.pandey@ampri.res.in", designation: "Sr Scientist", coreArea: "Material Science and Technology", expertise: "SMAs & Steels" },
  { sno: 30, employeeId: "AMPRI-030", name: "Shri Samarth Singh", email: "samarth.singh@ampri.res.in", designation: "Principal Scientist", coreArea: "Physics & Electronics", expertise: "SMA actuators AI ML" },
  { sno: 31, employeeId: "AMPRI-031", name: "Shri Sriram Sathaiah", email: "sriram.sathaiah@ampri.res.in", designation: "Principal Scientist", coreArea: "Material Science and Technology", expertise: "Metal foams Mg alloys" },
  { sno: 32, employeeId: "AMPRI-032", name: "Dr. Md. Ashiq", email: "md.ashiq@ampri.res.in", designation: "Principal Scientist", coreArea: "Material Science and Technology", expertise: "Electron Microscopy" },
  { sno: 33, employeeId: "AMPRI-033", name: "Dr.Surendra Kumar", email: "surendra.kumar@ampri.res.in", designation: "Principal Scientist", coreArea: "Chemical Sciences & Chemical Engineering", expertise: "Electrochemistry" },
  { sno: 34, employeeId: "AMPRI-034", name: "Dr. Tilak Chandra Joshi", email: "tilak.chandra.joshi@ampri.res.in", designation: "Sr Scientist", coreArea: "Material Science and Technology", expertise: "Metal hollow spheres" },
  { sno: 35, employeeId: "AMPRI-035", name: "Dr.Mohit Sharma", email: "mohit.sharma@ampri.res.in", designation: "Sr Scientist", coreArea: "Material Science and Technology", expertise: "Metallic foam SMA" },
  { sno: 36, employeeId: "AMPRI-036", name: "Dr Nikhil R. Gorhe", email: "nikhil.r.gorhe@ampri.res.in", designation: "Principal Scientist", coreArea: "Material Science and Technology", expertise: "Metal Matrix composites" },
  { sno: 37, employeeId: "AMPRI-037", name: "Dr Manoj Kr. Gupta", email: "manoj.kr.gupta@ampri.res.in", designation: "Principal Scientist", coreArea: "Material Science and Technology", expertise: "Nanocomposites Energy Harvesting" },
  { sno: 38, employeeId: "AMPRI-038", name: "Dr. Shabi T.S.", email: "shabi.t.s@ampri.res.in", designation: "Principal Scientist", coreArea: "Physics & Electronics", expertise: "Radiation shielding" },
  { sno: 39, employeeId: "AMPRI-039", name: "Dr. Supriya Saha", email: "supriya.saha@ampri.res.in", designation: "Sr Scientist", coreArea: "Chemical Sciences & Chemical Engineering", expertise: "Computational Chemistry" },
  { sno: 40, employeeId: "AMPRI-040", name: "Shri Narendra Singh", email: "narendra.singh@ampri.res.in", designation: "Sr Scientist", coreArea: "Management of Science and Technology", expertise: "Information Technology" },
  { sno: 41, employeeId: "AMPRI-041", name: "Ms. Medha Mili", email: "medha.mili@ampri.res.in", designation: "Sr Scientist", coreArea: "Material Science and Technology", expertise: "Natural fiber composites" },
  { sno: 42, employeeId: "AMPRI-042", name: "Shri Shiv Singh Patel", email: "shiv.singh.patel@ampri.res.in", designation: "Sr Scientist", coreArea: "Civil & Structural Engineering", expertise: "Additive Construction" },
  { sno: 43, employeeId: "AMPRI-043", name: "Dr. Shiv Singh", email: "shiv.singh@ampri.res.in", designation: "Sr Scientist", coreArea: "Energy", expertise: "Microbial Fuel Cells CO2 reduction" },
  { sno: 44, employeeId: "AMPRI-044", name: "Dr. Dipen Kumar Rajak", email: "dipen.kumar.rajak@ampri.res.in", designation: "Scientist", coreArea: "Material Science and Technology", expertise: "Metallic Foam HEA" },
  { sno: 45, employeeId: "AMPRI-045", name: "Dr. M.Chandra Shekhar Nayak", email: "m.chandra.shekhar.nayak@ampri.res.in", designation: "Scientist", coreArea: "Chemical Sciences & Chemical Engineering", expertise: "Waste water Polymer membrane" },
  { sno: 46, employeeId: "AMPRI-046", name: "Shri Himanshu Sharma", email: "himanshu.sharma@ampri.res.in", designation: "Scientist", coreArea: "Physics & Electronics", expertise: "Deep learning AI" },
  { sno: 47, employeeId: "AMPRI-047", name: "Dr. Ram Kumar", email: "ram.kumar@ampri.res.in", designation: "Scientist", coreArea: "Material Science and Technology", expertise: "Solid state chemistry TEM" },
  { sno: 48, employeeId: "AMPRI-048", name: "Dr. Tamal Chatterjee", email: "tamal.chatterjee@ampri.res.in", designation: "Scientist", coreArea: "Chemical Sciences & Chemical Engineering", expertise: "Electrochemical CO2 reduction" },
  { sno: 50, employeeId: "AMPRI-050", name: "Dr. K. Karthikeyan", email: "k.karthikeyan@ampri.res.in", designation: "Scientist", coreArea: "Material Science and Technology", expertise: "Energy harvesting storage" },
  { sno: 51, employeeId: "AMPRI-051", name: "Dr Avinash Tiwari", email: "avinash.tiwari@ampri.res.in", designation: "Scientist", coreArea: "Material Science and Technology", expertise: "Polymer tribology" },
  { sno: 52, employeeId: "AMPRI-052", name: "Dr. SriBalaji M", email: "sribalaji.m@ampri.res.in", designation: "Scientist", coreArea: "Material Science and Technology", expertise: "Ceramic matrix composite coatings" },
];

// ─── Additional non-scientist users ──────────────────────────────

interface ExtraUserData {
  employeeId: string;
  name: string;
  email: string;
  designation: string;
  division: string;
  roles: string[];
}

const extraUsers: ExtraUserData[] = [
  {
    employeeId: "AMPRI-DIR",
    name: "Dr Thallada Bhaskar",
    email: "thallada.bhaskar@ampri.res.in",
    designation: "Director",
    division: "",
    roles: ["EMPOWERED_COMMITTEE"],
  },
  {
    employeeId: "AMPRI-ADMIN",
    name: "System Administrator",
    email: "admin@ampri.res.in",
    designation: "System Administrator",
    division: "IT",
    roles: ["ADMINISTRATOR"],
  },
];

// ─── Additional role assignments for existing scientists ─────────

const additionalRoles: Record<string, string[]> = {
  "AMPRI-001": ["EMPOWERED_COMMITTEE", "COLLEGIUM_CHAIRMAN", "COLLEGIUM_MEMBER"],
  "AMPRI-002": ["EMPOWERED_COMMITTEE", "COLLEGIUM_CHAIRMAN", "COLLEGIUM_MEMBER"],
  "AMPRI-003": ["EMPOWERED_COMMITTEE", "COLLEGIUM_CHAIRMAN", "COLLEGIUM_MEMBER"],
  "AMPRI-004": ["COLLEGIUM_MEMBER"],
  "AMPRI-005": ["COLLEGIUM_MEMBER"],
  "AMPRI-006": ["COLLEGIUM_MEMBER"],
  "AMPRI-007": ["COLLEGIUM_MEMBER"],
  "AMPRI-008": ["COLLEGIUM_MEMBER"],
  "AMPRI-016": ["COLLEGIUM_MEMBER"],
  "AMPRI-018": ["COLLEGIUM_MEMBER"],
};

// ─── Collegium definitions ───────────────────────────────────────

interface CollegiumDef {
  name: string;
  description: string;
  chairmanEmployeeId: string;
  memberEmployeeIds: string[];
}

const collegiumDefs: CollegiumDef[] = [
  {
    name: "Collegium 1: Material Science and Technology",
    description: "Material Science and Technology",
    chairmanEmployeeId: "AMPRI-001", // Dr. P. Asokan
    memberEmployeeIds: ["AMPRI-003", "AMPRI-006", "AMPRI-007"], // Hemant Shukla, H.N. Bhargaw, Sanjeev Saxena
  },
  {
    name: "Collegium 2: Material Science and Technology (Junior)",
    description: "Material Science and Technology (Junior)",
    chairmanEmployeeId: "AMPRI-001", // Dr. P. Asokan
    memberEmployeeIds: ["AMPRI-003", "AMPRI-016"], // Hemant Shukla, N. Satish
  },
  {
    name: "Collegium 3: Engineering, Physics & Electronics",
    description: "Engineering, Physics & Electronics",
    chairmanEmployeeId: "AMPRI-003", // Hemant Shukla
    memberEmployeeIds: ["AMPRI-007", "AMPRI-005"], // Sanjeev Saxena, Deepti Mishra
  },
  {
    name: "Collegium 4: Chemical, Environmental & Energy Sciences",
    description: "Chemical, Environmental & Energy Sciences",
    chairmanEmployeeId: "AMPRI-002", // Mohd. Akram Khan
    memberEmployeeIds: ["AMPRI-004", "AMPRI-003"], // Manish Mudgal, Hemant Shukla
  },
  {
    name: "Collegium 5: Chemical, Environmental & Energy Sciences (Junior)",
    description: "Chemical, Environmental & Energy Sciences (Junior)",
    chairmanEmployeeId: "AMPRI-002", // Mohd. Akram Khan
    memberEmployeeIds: ["AMPRI-003", "AMPRI-018"], // Hemant Shukla, Kirti Soni
  },
  {
    name: "Collegium 6: Management, IT & Rural Technologies",
    description: "Management, IT & Rural Technologies",
    chairmanEmployeeId: "AMPRI-003", // Hemant Shukla
    memberEmployeeIds: ["AMPRI-004", "AMPRI-008"], // Manish Mudgal, Neeta Khalkho
  },
];

// ─── Main seed function ──────────────────────────────────────────

async function main() {
  console.log("Starting CSIR-AMPRI database seed...\n");

  // Map to track employeeId -> userId
  const userMap = new Map<string, string>();

  // ─── Step 1: Create all scientist users ────────────────────────
  console.log("--- Creating scientist users ---");
  for (const s of scientists) {
    const user = await prisma.user.upsert({
      where: { employeeId: s.employeeId },
      update: {
        name: s.name,
        email: s.email,
        designation: s.designation,
        coreArea: s.coreArea,
        expertise: s.expertise,
      },
      create: {
        employeeId: s.employeeId,
        name: s.name,
        email: s.email,
        passwordHash: PASSWORD_HASH,
        designation: s.designation,
        coreArea: s.coreArea,
        expertise: s.expertise,
      },
    });
    userMap.set(s.employeeId, user.id);

    // Ensure SCIENTIST role exists
    await prisma.role.upsert({
      where: { userId_name: { userId: user.id, name: "SCIENTIST" } },
      update: {},
      create: { userId: user.id, name: "SCIENTIST" },
    });

    console.log(`  [OK] ${s.employeeId} - ${s.name} (${s.designation})`);
  }
  console.log(`\n  Total scientists created: ${scientists.length}\n`);

  // ─── Step 2: Create extra users (Director, Admin) ──────────────
  console.log("--- Creating additional users ---");
  for (const u of extraUsers) {
    const user = await prisma.user.upsert({
      where: { employeeId: u.employeeId },
      update: {
        name: u.name,
        email: u.email,
        designation: u.designation,
        division: u.division || undefined,
      },
      create: {
        employeeId: u.employeeId,
        name: u.name,
        email: u.email,
        passwordHash: PASSWORD_HASH,
        designation: u.designation,
        division: u.division || undefined,
      },
    });
    userMap.set(u.employeeId, user.id);

    for (const roleName of u.roles) {
      await prisma.role.upsert({
        where: { userId_name: { userId: user.id, name: roleName } },
        update: {},
        create: { userId: user.id, name: roleName },
      });
    }

    console.log(`  [OK] ${u.employeeId} - ${u.name} (${u.roles.join(", ")})`);
  }
  console.log();

  // ─── Step 3: Add additional roles to scientists ────────────────
  console.log("--- Assigning additional roles to scientists ---");
  for (const [employeeId, roles] of Object.entries(additionalRoles)) {
    const userId = userMap.get(employeeId);
    if (!userId) {
      console.warn(`  [WARN] User not found for ${employeeId}, skipping roles`);
      continue;
    }

    for (const roleName of roles) {
      await prisma.role.upsert({
        where: { userId_name: { userId, name: roleName } },
        update: {},
        create: { userId, name: roleName },
      });
    }

    const scientist = scientists.find((s) => s.employeeId === employeeId);
    console.log(`  [OK] ${employeeId} - ${scientist?.name} += [${roles.join(", ")}]`);
  }
  console.log();

  // ─── Step 4: Create Appraisal Cycles ──────────────────────────
  console.log("--- Creating appraisal cycles ---");

  const cycle2024 = await prisma.appraisalCycle.upsert({
    where: { id: "cycle-2024-25" },
    update: {
      name: "2024-25",
      startDate: new Date("2024-04-01"),
      endDate: new Date("2025-03-31"),
      status: "OPEN",
    },
    create: {
      id: "cycle-2024-25",
      name: "2024-25",
      startDate: new Date("2024-04-01"),
      endDate: new Date("2025-03-31"),
      status: "OPEN",
    },
  });
  console.log(`  [OK] Cycle: ${cycle2024.name} (${cycle2024.status})`);

  const cycle2025 = await prisma.appraisalCycle.upsert({
    where: { id: "cycle-2025-26" },
    update: {
      name: "2025-26",
      startDate: new Date("2025-04-01"),
      endDate: new Date("2026-03-31"),
      status: "OPEN",
    },
    create: {
      id: "cycle-2025-26",
      name: "2025-26",
      startDate: new Date("2025-04-01"),
      endDate: new Date("2026-03-31"),
      status: "OPEN",
    },
  });
  console.log(`  [OK] Cycle: ${cycle2025.name} (${cycle2025.status})`);
  console.log();

  // ─── Step 5: Create Collegiums for 2025-26 cycle ──────────────
  console.log("--- Creating collegiums for cycle 2025-26 ---");

  for (const def of collegiumDefs) {
    const collegium = await prisma.collegium.upsert({
      where: {
        name_cycleId: { name: def.name, cycleId: cycle2025.id },
      },
      update: { description: def.description },
      create: {
        name: def.name,
        description: def.description,
        cycleId: cycle2025.id,
      },
    });

    // Add chairman
    const chairmanUserId = userMap.get(def.chairmanEmployeeId);
    if (chairmanUserId) {
      await prisma.collegiumMember.upsert({
        where: {
          collegiumId_userId: {
            collegiumId: collegium.id,
            userId: chairmanUserId,
          },
        },
        update: { role: "CHAIRMAN" },
        create: {
          collegiumId: collegium.id,
          userId: chairmanUserId,
          role: "CHAIRMAN",
        },
      });
    }

    // Add members
    for (const memberEmpId of def.memberEmployeeIds) {
      const memberUserId = userMap.get(memberEmpId);
      if (memberUserId) {
        await prisma.collegiumMember.upsert({
          where: {
            collegiumId_userId: {
              collegiumId: collegium.id,
              userId: memberUserId,
            },
          },
          update: { role: "MEMBER" },
          create: {
            collegiumId: collegium.id,
            userId: memberUserId,
            role: "MEMBER",
          },
        });
      }
    }

    const chairSci = scientists.find(
      (s) => s.employeeId === def.chairmanEmployeeId
    );
    console.log(
      `  [OK] ${def.name} -- Chair: ${chairSci?.name ?? def.chairmanEmployeeId}, Members: ${def.memberEmployeeIds.length}`
    );
  }
  console.log();

  // ─── Summary ──────────────────────────────────────────────────
  console.log("===================================================");
  console.log("  SEED SUMMARY");
  console.log("===================================================");
  console.log(`  Scientists created:       ${scientists.length}`);
  console.log(`  Additional users created: ${extraUsers.length}`);
  console.log(`  Total users:              ${userMap.size}`);
  console.log(`  Appraisal cycles:         2`);
  console.log(`  Collegiums:               ${collegiumDefs.length}`);
  console.log("===================================================");

  // Print all users and their roles
  console.log("\n--- All Users and Roles ---\n");
  const allUsers = await prisma.user.findMany({
    include: { roles: true },
    orderBy: { employeeId: "asc" },
  });
  for (const user of allUsers) {
    const roleNames = user.roles.map((r) => r.name).join(", ");
    console.log(`  ${user.employeeId.padEnd(12)} ${user.name.padEnd(35)} [${roleNames}]`);
  }

  console.log("\nSeed completed successfully!\n");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("Seed failed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
