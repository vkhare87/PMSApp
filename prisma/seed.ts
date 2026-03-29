import { PrismaClient } from "@prisma/client";
import { hashSync } from "bcryptjs";

const prisma = new PrismaClient();

const PASSWORD_HASH = hashSync("password", 10);

// Parse DD.MM.YYYY date string to Date object
function parseDate(dateStr: string): Date {
  const [day, month, year] = dateStr.split(".").map(Number);
  return new Date(year, month - 1, day);
}

// ─── Scientist Data ──────────────────────────────────────────────
interface ScientistData {
  sno: number;
  employeeId: string;
  name: string;
  email: string;
  designation: string;
  division: string;
  coreArea: string;
  expertise: string;
  level: number;
  highestQualification: string;
  dateOfJoining: string; // DD.MM.YYYY
  dateOfBirth: string;   // DD.MM.YYYY
  category: string;
  group: string;
}

const scientists: ScientistData[] = [
  { sno: 1, employeeId: "AMPRI-001", name: "Dr. P. Asokan", email: "p.asokan@ampri.res.in", designation: "Scientist-G", division: "FMCD", coreArea: "Engineering Sciences & Technology", expertise: "Hybrid Green Composites", level: 10, highestQualification: "PhD", dateOfJoining: "24.09.1990", dateOfBirth: "11.05.1967", category: "Gen", group: "Group-IV" },
  { sno: 2, employeeId: "AMPRI-002", name: "Dr Mohd. Akram Khan", email: "mohd.akram.khan@ampri.res.in", designation: "Scientist-G", division: "EESD", coreArea: "Earth & Environment Science", expertise: "Industrial Waste Utilization", level: 10, highestQualification: "PhD", dateOfJoining: "29.05.1997", dateOfBirth: "28.12.1970", category: "Gen", group: "Group-IV" },
  { sno: 3, employeeId: "AMPRI-003", name: "Shri Hemant Shukla", email: "hemant.shukla@ampri.res.in", designation: "Scientist-G", division: "RPBD", coreArea: "Material Science and Technology", expertise: "Polymer/Carbon Fibre", level: 11, highestQualification: "B.Sc", dateOfJoining: "15.11.2002", dateOfBirth: "05.09.1971", category: "Gen", group: "Group-IV" },
  { sno: 4, employeeId: "AMPRI-004", name: "Dr Manish Mudgal", email: "manish.mudgal@ampri.res.in", designation: "Scientist-G", division: "SCMD", coreArea: "Earth & Environment Science", expertise: "Bulk Waste Utilization", level: 10, highestQualification: "PhD", dateOfJoining: "30.05.1997", dateOfBirth: "18.07.1969", category: "Gen", group: "Group-IV" },
  { sno: 5, employeeId: "AMPRI-005", name: "Dr. Deepti Mishra", email: "deepti.mishra@ampri.res.in", designation: "Scientist-G", division: "EESD", coreArea: "Earth & Environment Science", expertise: "Geopolymer Coatings", level: 10, highestQualification: "PhD", dateOfJoining: "11.03.1999", dateOfBirth: "03.10.1967", category: "Gen", group: "Group-IV" },
  { sno: 6, employeeId: "AMPRI-006", name: "Dr H.N. Bhargaw", email: "h.n.bhargaw@ampri.res.in", designation: "Scientist-G", division: "IMDD", coreArea: "Physics & Electronics", expertise: "SMAs & Actuators", level: 10, highestQualification: "PhD", dateOfJoining: "09.12.1997", dateOfBirth: "15.05.1975", category: "Gen", group: "Group-IV" },
  { sno: 7, employeeId: "AMPRI-007", name: "Dr Sanjeev Saxena", email: "sanjeev.saxena@ampri.res.in", designation: "Scientist-G", division: "LWMD", coreArea: "Engineering Sciences & Technology", expertise: "Fracture Mechanics", level: 11, highestQualification: "PhD", dateOfJoining: "02.07.2001", dateOfBirth: "02.09.1974", category: "Gen", group: "Group-IV" },
  { sno: 8, employeeId: "AMPRI-008", name: "Dr. Neeta V.M. Khalkho", email: "neeta.v.m.khalkho@ampri.res.in", designation: "Scientist-G", division: "RPBD", coreArea: "S&T Management", expertise: "Policy Studies", level: 10, highestQualification: "PhD", dateOfJoining: "17.06.1991", dateOfBirth: "08.03.1969", category: "Gen", group: "Group-IV" },
  { sno: 9, employeeId: "AMPRI-009", name: "Dr. J. P. Chourasia", email: "j.p.chourasia@ampri.res.in", designation: "Scientist-G", division: "RPBD", coreArea: "S&T Management", expertise: "S&T Management", level: 11, highestQualification: "PhD", dateOfJoining: "18.09.2003", dateOfBirth: "21.07.1966", category: "Gen", group: "Group-IV" },
  { sno: 10, employeeId: "AMPRI-010", name: "Dr. Prabhat K. Baghel", email: "prabhat.kumar.baghel@ampri.res.in", designation: "Scientist-F", division: "IMDD", coreArea: "Physics & Electronics", expertise: "Optoelectronics/SMA", level: 10, highestQualification: "PhD", dateOfJoining: "18.12.2003", dateOfBirth: "29.12.1978", category: "Gen", group: "Group-IV" },
  { sno: 11, employeeId: "AMPRI-011", name: "Dr. Vandana", email: "vandana@ampri.res.in", designation: "Scientist-F", division: "EESD", coreArea: "Material Science and Technology", expertise: "Solar Cells", level: 11, highestQualification: "PhD", dateOfJoining: "23.02.2009", dateOfBirth: "03.06.1980", category: "Gen", group: "Group-IV" },
  { sno: 12, employeeId: "AMPRI-012", name: "Dr. Raju Khan", email: "raju.khan@ampri.res.in", designation: "Scientist-F", division: "EESD", coreArea: "Chemical Sciences", expertise: "Biomaterials/Biosensors", level: 11, highestQualification: "PhD", dateOfJoining: "24.03.2008", dateOfBirth: "08.07.1977", category: "Gen", group: "Group-IV" },
  { sno: 13, employeeId: "AMPRI-013", name: "Dr. Sandeep Singhai", email: "sandeep.singhai@ampri.res.in", designation: "Scientist-F", division: "RPBD", coreArea: "S&T Management", expertise: "IPR/BD Management", level: 10, highestQualification: "PhD", dateOfJoining: "16.09.2004", dateOfBirth: "16.09.1978", category: "Gen", group: "Group-IV" },
  { sno: 14, employeeId: "AMPRI-014", name: "Dr. R.K. Bharilya", email: "r.k.bharilya@ampri.res.in", designation: "Scientist-F", division: "FMCD", coreArea: "Engineering Sciences & Technology", expertise: "Adv. Materials/Proc.", level: 10, highestQualification: "PhD", dateOfJoining: "12.11.1997", dateOfBirth: "23.03.1973", category: "Gen", group: "Group-IV" },
  { sno: 15, employeeId: "AMPRI-015", name: "Dr. Gaurav K. Gupta", email: "gaurav.kumar.gupta@ampri.res.in", designation: "Scientist-F", division: "LWMD", coreArea: "Material Science and Technology", expertise: "Al Foams/Composites", level: 10, highestQualification: "PhD", dateOfJoining: "26.06.2006", dateOfBirth: "10.08.1980", category: "Gen", group: "Group-IV" },
  { sno: 16, employeeId: "AMPRI-016", name: "Dr. N. Satish", email: "n.satish@ampri.res.in", designation: "Scientist-F", division: "IMPD", coreArea: "Material Science and Technology", expertise: "Graphene/AM", level: 12, highestQualification: "PhD", dateOfJoining: "26.09.2014", dateOfBirth: "26.04.1977", category: "Gen", group: "Group-IV" },
  { sno: 17, employeeId: "AMPRI-017", name: "Dr. Sarika Verma", email: "sarika.verma@ampri.res.in", designation: "Scientist-F", division: "FMCD", coreArea: "Earth & Environment Science", expertise: "Waste to Wealth", level: 13, highestQualification: "PhD", dateOfJoining: "04.10.2018", dateOfBirth: "20.07.1979", category: "Gen", group: "Group-IV" },
  { sno: 18, employeeId: "AMPRI-018", name: "Dr. Kirti Soni", email: "kirti.soni@ampri.res.in", designation: "Scientist-F", division: "EESD", coreArea: "Physics & Electronics", expertise: "Applied Acoustics", level: 10, highestQualification: "PhD", dateOfJoining: "20.11.2007", dateOfBirth: "19.01.1978", category: "Gen", group: "Group-IV" },
  { sno: 19, employeeId: "AMPRI-019", name: "Dr. Meraj Ahmed", email: "meraj.ahmed@ampri.res.in", designation: "Scientist-F", division: "FMCD", coreArea: "Engineering Sciences & Technology", expertise: "Production Engg.", level: 10, highestQualification: "PhD", dateOfJoining: "24.04.2006", dateOfBirth: "19.02.1981", category: "Gen", group: "Group-IV" },
  { sno: 20, employeeId: "AMPRI-020", name: "Dr. Archana Singh", email: "archana.singh@ampri.res.in", designation: "Scientist-F", division: "IMPD", coreArea: "Material Science and Technology", expertise: "Env/Chem Sciences", level: 13, highestQualification: "PhD", dateOfJoining: "07.05.2019", dateOfBirth: "20.06.1983", category: "Gen", group: "Group-IV" },
  { sno: 21, employeeId: "AMPRI-021", name: "Dr. Neeraj Dwivedi", email: "neeraj.dwivedi@ampri.res.in", designation: "Scientist-F", division: "FMCD", coreArea: "Material Science and Technology", expertise: "Thin Films/Coatings", level: 13, highestQualification: "PhD", dateOfJoining: "12.06.2019", dateOfBirth: "21.07.1985", category: "Gen", group: "Group-IV" },
  { sno: 22, employeeId: "AMPRI-022", name: "Dr. Sanjay K. Panthi", email: "sanjay.kumar.panthi@ampri.res.in", designation: "Scientist-F", division: "SCMD", coreArea: "Engineering Sciences & Technology", expertise: "Sheet Metal Forming", level: 10, highestQualification: "PhD", dateOfJoining: "31.03.2006", dateOfBirth: "27.07.1976", category: "Gen", group: "Group-IV" },
  { sno: 23, employeeId: "AMPRI-023", name: "Dr. Rajesh Patidar", email: "rajesh.patidar@ampri.res.in", designation: "Scientist-E", division: "SCMD", coreArea: "Chemical Sciences", expertise: "Materials Chemistry", level: 10, highestQualification: "PhD", dateOfJoining: "09.01.2008", dateOfBirth: "10.06.1980", category: "Gen", group: "Group-IV" },
  { sno: 24, employeeId: "AMPRI-024", name: "Dr. Satanand Mishra", email: "satanand.mishra@ampri.res.in", designation: "Scientist-E", division: "SCMD", coreArea: "S&T Management", expertise: "Water Resource Mgmt", level: 10, highestQualification: "PhD", dateOfJoining: "28.02.2010", dateOfBirth: "15.05.1971", category: "Gen", group: "Group-IV" },
  { sno: 25, employeeId: "AMPRI-025", name: "Dr. Alka Mishra", email: "alka.mishra@ampri.res.in", designation: "Scientist-E", division: "FMCD", coreArea: "Material Science and Technology", expertise: "Material Science", level: 11, highestQualification: "PhD", dateOfJoining: "09.10.2012", dateOfBirth: "29.02.1972", category: "Gen", group: "Group-IV" },
  { sno: 26, employeeId: "AMPRI-026", name: "Dr. Venkat A.N. Chilla", email: "venkat.appla.narasayya.ch@ampri.res.in", designation: "Scientist-E", division: "LWMD", coreArea: "Material Science and Technology", expertise: "Metallurgy", level: 11, highestQualification: "PhD", dateOfJoining: "18.03.2015", dateOfBirth: "15.07.1980", category: "Gen", group: "Group-IV" },
  { sno: 27, employeeId: "AMPRI-027", name: "Dr. Chetna Dhand", email: "chetna.dhand@ampri.res.in", designation: "Scientist-E", division: "IMPD", coreArea: "Material Science and Technology", expertise: "2D Nanomaterials", level: 12, highestQualification: "PhD", dateOfJoining: "19.07.2019", dateOfBirth: "24.09.1984", category: "Gen", group: "Group-IV" },
  { sno: 28, employeeId: "AMPRI-028", name: "Dr. Pradip Kumar", email: "pradip.kumar@ampri.res.in", designation: "Scientist-E", division: "FMCD", coreArea: "Material Science and Technology", expertise: "EMI Shielding/MXenes", level: 12, highestQualification: "PhD", dateOfJoining: "21.11.2019", dateOfBirth: "15.07.1984", category: "Gen", group: "Group-IV" },
  { sno: 29, employeeId: "AMPRI-029", name: "Dr. Abhishek Pandey", email: "abhishek.pandey@ampri.res.in", designation: "Scientist-D", division: "IMPD", coreArea: "Material Science and Technology", expertise: "Characterization SMA", level: 11, highestQualification: "PhD", dateOfJoining: "10.02.2015", dateOfBirth: "27.07.1986", category: "Gen", group: "Group-IV" },
  { sno: 30, employeeId: "AMPRI-030", name: "Sh. Samarth Singh", email: "samarth.singh@ampri.res.in", designation: "Scientist-E", division: "IMDD", coreArea: "Physics & Electronics", expertise: "SMA/Drones/AI", level: 11, highestQualification: "M.Tech", dateOfJoining: "07.03.2016", dateOfBirth: "27.12.1989", category: "Gen", group: "Group-IV" },
  { sno: 31, employeeId: "AMPRI-031", name: "Sh. Sriram Sathaiah", email: "sriram.sathaiah@ampri.res.in", designation: "Scientist-E", division: "LWMD", coreArea: "Material Science and Technology", expertise: "Open-cell foams", level: 11, highestQualification: "M.Tech", dateOfJoining: "09.03.2017", dateOfBirth: "23.05.1989", category: "Gen", group: "Group-IV" },
  { sno: 32, employeeId: "AMPRI-032", name: "Dr. Md. Ashiq", email: "md.ashiq@ampri.res.in", designation: "Scientist-E", division: "IMPD", coreArea: "Material Science and Technology", expertise: "Electron Microscopy", level: 11, highestQualification: "PhD", dateOfJoining: "20.03.2017", dateOfBirth: "20.08.1982", category: "Gen", group: "Group-IV" },
  { sno: 33, employeeId: "AMPRI-033", name: "Dr. Surendra Kumar", email: "surendra.kumar@ampri.res.in", designation: "Scientist-E", division: "IMPD", coreArea: "Chemical Sciences", expertise: "Electrochemistry", level: 11, highestQualification: "PhD", dateOfJoining: "20.03.2017", dateOfBirth: "06.09.1986", category: "Gen", group: "Group-IV" },
  { sno: 34, employeeId: "AMPRI-034", name: "Dr. Tilak C. Joshi", email: "tilak.chandra.joshi@ampri.res.in", designation: "Scientist-D", division: "LWMD", coreArea: "Material Science and Technology", expertise: "Metal Syntactic Foams", level: 11, highestQualification: "PhD", dateOfJoining: "10.03.2017", dateOfBirth: "12.07.1985", category: "Gen", group: "Group-IV" },
  { sno: 35, employeeId: "AMPRI-035", name: "Dr. Mohit Sharma", email: "mohit.sharma@ampri.res.in", designation: "Scientist-D", division: "IMDD", coreArea: "Material Science and Technology", expertise: "Metallic foam/SMA", level: 11, highestQualification: "PhD", dateOfJoining: "31.03.2017", dateOfBirth: "05.03.1985", category: "Gen", group: "Group-IV" },
  { sno: 36, employeeId: "AMPRI-036", name: "Dr. Nikhil R. Gorhe", email: "nikhil.r.gorhe@ampri.res.in", designation: "Scientist-E", division: "IMPD", coreArea: "Material Science and Technology", expertise: "MMCs/Metal Foam", level: 11, highestQualification: "M.Tech", dateOfJoining: "12.04.2017", dateOfBirth: "18.11.1989", category: "Gen", group: "Group-IV" },
  { sno: 37, employeeId: "AMPRI-037", name: "Dr. Manoj Kr. Gupta", email: "manoj.kr.gupta@ampri.res.in", designation: "Scientist-E", division: "FMCD", coreArea: "Material Science and Technology", expertise: "Energy Harvesting", level: 11, highestQualification: "PhD", dateOfJoining: "16.05.2017", dateOfBirth: "07.01.1985", category: "Gen", group: "Group-IV" },
  { sno: 38, employeeId: "AMPRI-038", name: "Dr. Shabi T.S.", email: "shabi.t.s@ampri.res.in", designation: "Scientist-E", division: "EESD", coreArea: "Physics & Electronics", expertise: "Radiation Shielding", level: 11, highestQualification: "PhD", dateOfJoining: "07.08.2017", dateOfBirth: "31.07.1984", category: "Gen", group: "Group-IV" },
  { sno: 39, employeeId: "AMPRI-039", name: "Dr. Supriya Saha", email: "supriya.saha@ampri.res.in", designation: "Scientist-D", division: "IMPD", coreArea: "Chemical Sciences", expertise: "Computational Chem.", level: 11, highestQualification: "PhD", dateOfJoining: "01.09.2017", dateOfBirth: "11.05.1986", category: "Gen", group: "Group-IV" },
  { sno: 40, employeeId: "AMPRI-040", name: "Sh. Narendra Singh", email: "narendra.singh@ampri.res.in", designation: "Scientist-D", division: "RPBD", coreArea: "S&T Management", expertise: "Information Tech.", level: 11, highestQualification: "M.Tech", dateOfJoining: "25.10.2018", dateOfBirth: "01.08.1990", category: "Gen", group: "Group-IV" },
  { sno: 41, employeeId: "AMPRI-041", name: "Ms. Medha Mili", email: "medha.mili@ampri.res.in", designation: "Scientist-D", division: "FMCD", coreArea: "Material Science and Technology", expertise: "Bamboo Composites", level: 11, highestQualification: "M.Tech", dateOfJoining: "08.10.2018", dateOfBirth: "05.08.1989", category: "Gen", group: "Group-IV" },
  { sno: 42, employeeId: "AMPRI-042", name: "Sh. Shiv Singh Patel", email: "shiv.singh.patel@ampri.res.in", designation: "Scientist-D", division: "SCMD", coreArea: "Civil/Structural", expertise: "Additive Construction", level: 11, highestQualification: "M.Tech", dateOfJoining: "05.11.2018", dateOfBirth: "15.02.1988", category: "Gen", group: "Group-IV" },
  { sno: 43, employeeId: "AMPRI-043", name: "Dr. Shiv Singh", email: "shiv.singh@ampri.res.in", designation: "Scientist-D", division: "EESD", coreArea: "Energy", expertise: "Microbial Fuel Cells", level: 11, highestQualification: "PhD", dateOfJoining: "08.05.2019", dateOfBirth: "20.12.1984", category: "Gen", group: "Group-IV" },
  { sno: 44, employeeId: "AMPRI-044", name: "Dr. Dipen K. Rajak", email: "dipen.kumar.rajak@ampri.res.in", designation: "Scientist-C", division: "LWMD", coreArea: "Material Science and Technology", expertise: "HEA/Sandwich Struct.", level: 11, highestQualification: "PhD", dateOfJoining: "13.03.2023", dateOfBirth: "05.01.1990", category: "Gen", group: "Group-IV" },
  { sno: 45, employeeId: "AMPRI-045", name: "Dr. M.C.S. Nayak", email: "m.chandra.shekhar.nayak@ampri.res.in", designation: "Scientist-C", division: "FMCD", coreArea: "Chemical Sciences", expertise: "Membrane Tech", level: 11, highestQualification: "PhD", dateOfJoining: "23.05.2023", dateOfBirth: "15.08.1988", category: "Gen", group: "Group-IV" },
  { sno: 46, employeeId: "AMPRI-046", name: "Sh. Himanshu Sharma", email: "himanshu.sharma@ampri.res.in", designation: "Scientist-C", division: "IMDD", coreArea: "Physics & Electronics", expertise: "Deep Learning/AI", level: 11, highestQualification: "M.Tech", dateOfJoining: "25.07.2023", dateOfBirth: "03.05.1990", category: "Gen", group: "Group-IV" },
  { sno: 47, employeeId: "AMPRI-047", name: "Dr. Ram Kumar", email: "ram.kumar@ampri.res.in", designation: "Scientist-C", division: "IMPD", coreArea: "Material Science and Technology", expertise: "Solid State Chem/TEM", level: 11, highestQualification: "PhD", dateOfJoining: "25.09.2023", dateOfBirth: "29.07.1987", category: "Gen", group: "Group-IV" },
  { sno: 48, employeeId: "AMPRI-048", name: "Dr. Tamal Chatterjee", email: "tamal.chatterjee@ampri.res.in", designation: "Scientist-C", division: "IMPD", coreArea: "Chemical Sciences", expertise: "3D Printing/Energy", level: 11, highestQualification: "PhD", dateOfJoining: "29.11.2023", dateOfBirth: "18.01.1989", category: "Gen", group: "Group-IV" },
  { sno: 50, employeeId: "AMPRI-050", name: "Dr. K. Karthikeyan", email: "k.karthikeyan@ampri.res.in", designation: "Scientist-C", division: "IMPD", coreArea: "Material Science and Technology", expertise: "Energy Storage", level: 11, highestQualification: "PhD", dateOfJoining: "14.12.2023", dateOfBirth: "05.04.1985", category: "Gen", group: "Group-IV" },
  { sno: 51, employeeId: "AMPRI-051", name: "Dr. Avinash Tiwari", email: "avinash.tiwari@ampri.res.in", designation: "Scientist-C", division: "FMCD", coreArea: "Material Science and Technology", expertise: "Polymer Tribology", level: 11, highestQualification: "PhD", dateOfJoining: "15.10.2024", dateOfBirth: "22.08.1988", category: "Gen", group: "Group-IV" },
  { sno: 52, employeeId: "AMPRI-052", name: "Dr. SriBalaji M", email: "sribalaji.m@ampri.res.in", designation: "Scientist-C", division: "IMPD", coreArea: "Material Science and Technology", expertise: "Thermal Spray Coating", level: 11, highestQualification: "PhD", dateOfJoining: "30.03.2025", dateOfBirth: "08.09.1989", category: "Gen", group: "Group-IV" },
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
    division: "DTC",
    roles: ["EMPOWERED_COMMITTEE"],
  },
  {
    employeeId: "AMPRI-ADMIN",
    name: "System Administrator",
    email: "admin@ampri.res.in",
    designation: "System Administrator",
    division: "IT",
    roles: ["ADMINISTRATOR", "SUPER_ADMIN"],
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
  // Scientists to be assessed by this collegium
  scientistEmployeeIds: string[];
}

const collegiumDefs: CollegiumDef[] = [
  {
    name: "Collegium 1: Material Science and Technology",
    description: "Material Science and Technology (Sr Principal & Principal Scientists)",
    chairmanEmployeeId: "AMPRI-001", // Dr. P. Asokan
    memberEmployeeIds: ["AMPRI-003", "AMPRI-006", "AMPRI-007"], // Hemant Shukla, H.N. Bhargaw, Sanjeev Saxena
    scientistEmployeeIds: [
      "AMPRI-015", // Dr. Gaurav K. Gupta
      "AMPRI-016", // Dr. N. Satish
      "AMPRI-017", // Dr. Sarika Verma
      "AMPRI-021", // Dr. Neeraj Dwivedi
      "AMPRI-025", // Dr. Alka Mishra
      "AMPRI-026", // Venkat Appla Narasayya CH
      "AMPRI-027", // Dr. Chetna Dhand
      "AMPRI-028", // Dr. Pradip Kumar
    ],
  },
  {
    name: "Collegium 2: Material Science and Technology (Junior)",
    description: "Material Science and Technology (Sr Scientists & Scientists)",
    chairmanEmployeeId: "AMPRI-001", // Dr. P. Asokan
    memberEmployeeIds: ["AMPRI-003", "AMPRI-016"], // Hemant Shukla, N. Satish
    scientistEmployeeIds: [
      "AMPRI-029", // Abhishek Pandey
      "AMPRI-031", // Sriram Sathaiah
      "AMPRI-032", // Md. Ashiq
      "AMPRI-034", // Tilak Chandra Joshi
      "AMPRI-035", // Mohit Sharma
      "AMPRI-036", // Nikhil R. Gorhe
      "AMPRI-037", // Manoj Kr. Gupta
      "AMPRI-041", // Medha Mili
      "AMPRI-044", // Dipen Kumar Rajak
      "AMPRI-047", // Ram Kumar
      "AMPRI-050", // K. Karthikeyan
      "AMPRI-051", // Avinash Tiwari
      "AMPRI-052", // SriBalaji M
    ],
  },
  {
    name: "Collegium 3: Engineering, Physics & Electronics",
    description: "Engineering, Physics & Electronics",
    chairmanEmployeeId: "AMPRI-003", // Hemant Shukla
    memberEmployeeIds: ["AMPRI-007", "AMPRI-005"], // Sanjeev Saxena, Deepti Mishra
    scientistEmployeeIds: [
      "AMPRI-010", // Prabhat Kumar Baghel
      "AMPRI-014", // R.K. Bharilya
      "AMPRI-019", // Meraj Ahmed
      "AMPRI-022", // Sanjay Kumar Panthi
      "AMPRI-030", // Samarth Singh
      "AMPRI-042", // Shiv Singh Patel
      "AMPRI-046", // Himanshu Sharma
    ],
  },
  {
    name: "Collegium 4: Chemical, Environmental & Energy Sciences",
    description: "Chemical, Environmental & Energy Sciences (Sr Principal & Principal Scientists)",
    chairmanEmployeeId: "AMPRI-002", // Mohd. Akram Khan
    memberEmployeeIds: ["AMPRI-004", "AMPRI-003"], // Manish Mudgal, Hemant Shukla
    scientistEmployeeIds: [
      "AMPRI-011", // Dr. Vandana
      "AMPRI-012", // Dr. Raju Khan
      "AMPRI-018", // Dr. Kirti Soni
      "AMPRI-020", // Dr. Archana Singh
      "AMPRI-023", // Dr. Rajesh Patidar
    ],
  },
  {
    name: "Collegium 5: Chemical, Environmental & Energy Sciences (Junior)",
    description: "Chemical, Environmental & Energy Sciences (Sr Scientists & Scientists)",
    chairmanEmployeeId: "AMPRI-002", // Mohd. Akram Khan
    memberEmployeeIds: ["AMPRI-003", "AMPRI-018"], // Hemant Shukla, Kirti Soni
    scientistEmployeeIds: [
      "AMPRI-033", // Dr. Surendra Kumar
      "AMPRI-038", // Dr. Shabi T.S.
      "AMPRI-039", // Dr. Supriya Saha
      "AMPRI-043", // Dr. Shiv Singh
      "AMPRI-045", // M. Chandra Shekhar Nayak
      "AMPRI-048", // Dr. Tamal Chatterjee
    ],
  },
  {
    name: "Collegium 6: Management, IT & Rural Technologies",
    description: "Management, IT & Rural Technologies",
    chairmanEmployeeId: "AMPRI-003", // Hemant Shukla
    memberEmployeeIds: ["AMPRI-004", "AMPRI-008"], // Manish Mudgal, Neeta Khalkho
    scientistEmployeeIds: [
      "AMPRI-013", // Sandeep Singhai
      "AMPRI-024", // Satanand Mishra
      "AMPRI-040", // Narendra Singh
    ],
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
        division: s.division,
        coreArea: s.coreArea,
        expertise: s.expertise,
        level: s.level,
        highestQualification: s.highestQualification,
        dateOfJoining: parseDate(s.dateOfJoining),
        dateOfBirth: parseDate(s.dateOfBirth),
        category: s.category,
        group: s.group,
      },
      create: {
        employeeId: s.employeeId,
        name: s.name,
        email: s.email,
        passwordHash: PASSWORD_HASH,
        designation: s.designation,
        division: s.division,
        coreArea: s.coreArea,
        expertise: s.expertise,
        level: s.level,
        highestQualification: s.highestQualification,
        dateOfJoining: parseDate(s.dateOfJoining),
        dateOfBirth: parseDate(s.dateOfBirth),
        category: s.category,
        group: s.group,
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

    // Add scientists assigned to this collegium
    for (const sciEmpId of def.scientistEmployeeIds) {
      const sciUserId = userMap.get(sciEmpId);
      if (sciUserId) {
        await prisma.collegiumScientist.upsert({
          where: {
            collegiumId_userId: {
              collegiumId: collegium.id,
              userId: sciUserId,
            },
          },
          update: {},
          create: {
            collegiumId: collegium.id,
            userId: sciUserId,
          },
        });
      }
    }

    const chairSci = scientists.find(
      (s) => s.employeeId === def.chairmanEmployeeId
    );
    console.log(
      `  [OK] ${def.name} -- Chair: ${chairSci?.name ?? def.chairmanEmployeeId}, Members: ${def.memberEmployeeIds.length}, Scientists: ${def.scientistEmployeeIds.length}`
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
