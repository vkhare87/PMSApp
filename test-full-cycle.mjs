/**
 * Full Cycle End-to-End Test
 * Tests BOTH workflows:
 *   A) Scientist C  → DRAFT → SUBMITTED → UNDER_COLLEGIUM_REVIEW → CHAIRMAN_REVIEW
 *                  → EMPOWERED_COMMITTEE_REVIEW → FINALIZED
 *   B) Scientist G  → DRAFT → UNDER_DIRECTOR_REVIEW → FINALIZED
 *
 * Run with:  node test-full-cycle.mjs
 */

import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();

/* ─── helpers ─────────────────────────────────────────────────────────────── */

let passed = 0;
let failed = 0;
const errors = [];

function ok(label) {
  console.log(`  ✅  ${label}`);
  passed++;
}

function fail(label, err) {
  console.log(`  ❌  ${label}`);
  console.log(`       ${err?.message ?? err}`);
  failed++;
  errors.push({ label, err: err?.message ?? String(err) });
}

async function step(label, fn) {
  try {
    const result = await fn();
    ok(label);
    return result;
  } catch (err) {
    fail(label, err);
    return null;
  }
}

/* ─── test users / data ───────────────────────────────────────────────────── */

// Scientist C (standard workflow) – Dr. Avinash Tiwari
const SCIENTIST_C_ID  = "cmmw7vwsb0043ck018ebcqujd";
// Scientist G (director workflow) – Dr. P. Asokan
const SCIENTIST_G_ID  = "cmmw7tm5y0000ck01hs6lhai5";
// Collegium member evaluator – Dr. Kirti Soni
const EVALUATOR_ID    = "cmmw7uesj001fck012uo9dcfh";
// Collegium Chairman – Dr. P. Asokan (has COLLEGIUM_CHAIRMAN role)
const CHAIRMAN_ID     = "cmmw7tm5y0000ck01hs6lhai5";
// Empowered Committee – Dr. Mohd. Akram Khan
const COMMITTEE_ID    = "cmmw7tnue0003ck014v8yxtbb";
// Director (EMPOWERED_COMMITTEE) – Director review for Scientist G
const DIRECTOR_ID     = "cmmw7w04d0049ck01dsvlxa56";   // Dr. Thallada Bhaskar
// Cycle
const SCIENTIST_C_CYCLE = "cycle-2024-25";
const SCIENTIST_G_CYCLE = "cycle-2025-26";   // Scientist G gets a fresh report on 2025-26

/* ─────────────────────────────────────────────────────────────────────────── */
/* WORKFLOW A  –  Scientist C (Standard)                                       */
/* ─────────────────────────────────────────────────────────────────────────── */

async function testScientistC() {
  console.log("\n══════════════════════════════════════════════════════════");
  console.log(" WORKFLOW A  ·  Scientist C  (Dr. Avinash Tiwari)");
  console.log("══════════════════════════════════════════════════════════");

  // ── Step 1: Verify scientist exists and is Scientist-C ────────────────────
  const scientist = await step("1. Scientist-C user exists", async () => {
    const u = await p.user.findUniqueOrThrow({ where: { id: SCIENTIST_C_ID } });
    if (!u.designation?.toLowerCase().includes("scientist-c"))
      throw new Error(`Expected Scientist-C, got: ${u.designation}`);
    return u;
  });
  if (!scientist) return null;

  // ── Step 2: Clean up any existing test report for this cycle ──────────────
  await step("2. Clean up prior test report (if any)", async () => {
    const existing = await p.report.findFirst({
      where: { scientistId: SCIENTIST_C_ID, cycleId: SCIENTIST_C_CYCLE },
    });
    if (existing) {
      await p.reportSection.deleteMany({ where: { reportId: existing.id } });
      await p.evaluation.deleteMany({ where: { reportId: existing.id } });
      await p.chairmanReview.deleteMany({ where: { reportId: existing.id } });
      await p.committeeDecision.deleteMany({ where: { reportId: existing.id } });
      await p.report.delete({ where: { id: existing.id } });
    }
  });

  // ── Step 3: Create report ─────────────────────────────────────────────────
  const report = await step("3. Create DRAFT report (reportType=STANDARD)", async () => {
    const r = await p.report.create({
      data: {
        cycleId: SCIENTIST_C_CYCLE,
        scientistId: SCIENTIST_C_ID,
        status: "DRAFT",
        reportType: "STANDARD",
      },
    });
    if (r.reportType !== "STANDARD") throw new Error("reportType mismatch");
    if (r.status !== "DRAFT") throw new Error("status mismatch");
    return r;
  });
  if (!report) return null;

  const reportId = report.id;

  // ── Step 4: Save summary section ─────────────────────────────────────────
  await step("4. Save summary section (with selfScore)", async () => {
    const data = { periodFrom: "2024-04-01", periodTo: "2025-03-31", selfScore: "0.9" };
    await p.reportSection.upsert({
      where: { reportId_sectionKey: { reportId, sectionKey: "summary" } },
      create: { reportId, sectionKey: "summary", data },
      update: { data },
    });
    const saved = await p.reportSection.findUnique({
      where: { reportId_sectionKey: { reportId, sectionKey: "summary" } },
    });
    if (!saved) throw new Error("Section not saved");
    const d = saved.data;
    if (d.selfScore !== "0.9") throw new Error(`selfScore mismatch: ${d.selfScore}`);
  });

  // ── Step 5: Save R&D sections ─────────────────────────────────────────────
  await step("5. Save R&D sections (I.1–I.5)", async () => {
    const sections = ["sectionI1","sectionI2","sectionI3","sectionI4","sectionI5"];
    for (const key of sections) {
      const data = { projects: [{ title: `Test project for ${key}`, role: "PI" }] };
      await p.reportSection.upsert({
        where: { reportId_sectionKey: { reportId, sectionKey: key } },
        create: { reportId, sectionKey: key, data },
        update: { data },
      });
    }
  });

  // ── Step 6: Save Publications section ─────────────────────────────────────
  await step("6. Save Publications sections (II.1–II.4)", async () => {
    const data = {
      journalPapers: [{ category: "Peer Reviewed/SCI", authors: "Tiwari A.", title: "Test Paper", year: "2024", journal: "Test Journal", impactFactor: "2.1" }],
      conferencePapers: [],
      bookContributions: [],
      institutionalPublications: [],
    };
    await p.reportSection.upsert({
      where: { reportId_sectionKey: { reportId, sectionKey: "sectionII1" } },
      create: { reportId, sectionKey: "sectionII1", data },
      update: { data },
    });
  });

  // ── Step 7: Save remaining sections ───────────────────────────────────────
  await step("7. Save Field Work, Policy, HRD, Awards sections", async () => {
    for (const key of ["sectionIII","sectionIV","sectionV","sectionVI"]) {
      const data = { items: [{ description: `Sample entry for ${key}` }] };
      await p.reportSection.upsert({
        where: { reportId_sectionKey: { reportId, sectionKey: key } },
        create: { reportId, sectionKey: key, data },
        update: { data },
      });
    }
  });

  // ── Step 8: Submit report → SUBMITTED ─────────────────────────────────────
  const submitted = await step("8. Submit report → status=SUBMITTED", async () => {
    const r = await p.report.update({
      where: { id: reportId },
      data: { status: "SUBMITTED", submittedAt: new Date() },
    });
    if (r.status !== "SUBMITTED") throw new Error(`Expected SUBMITTED, got ${r.status}`);
    return r;
  });
  if (!submitted) return null;

  // ── Step 9: Admin assigns evaluator → UNDER_COLLEGIUM_REVIEW ──────────────
  const evaluation = await step("9. Admin assigns collegium evaluator → UNDER_COLLEGIUM_REVIEW", async () => {
    const ev = await p.evaluation.create({
      data: { reportId, evaluatorId: EVALUATOR_ID, status: "PENDING" },
    });
    await p.report.update({
      where: { id: reportId },
      data: { status: "UNDER_COLLEGIUM_REVIEW" },
    });
    // Verify status
    const r = await p.report.findUniqueOrThrow({ where: { id: reportId } });
    if (r.status !== "UNDER_COLLEGIUM_REVIEW")
      throw new Error(`Expected UNDER_COLLEGIUM_REVIEW, got ${r.status}`);
    return ev;
  });
  if (!evaluation) return null;

  // ── Step 10: Evaluator submits scores → CHAIRMAN_REVIEW ───────────────────
  await step("10. Collegium member submits scores → CHAIRMAN_REVIEW", async () => {
    await p.evaluation.update({
      where: { id: evaluation.id },
      data: {
        rdScore: 0.9,
        publicationsScore: 0.85,
        financialScore: 0.8,
        fieldWorkScore: 0.9,
        policyScore: 0.85,
        hrdScore: 0.8,
        awardsScore: 0.9,
        personalityScore: 0.9,
        logicalThinkingScore: 0.85,
        leadershipScore: 0.8,
        communicationScore: 0.85,
        crisisHandlingScore: 0.8,
        overallScore: 0.87,
        comments: "Good performance across all areas.",
        status: "COMPLETED",
        completedAt: new Date(),
      },
    });
    // Since all evaluations completed → transition to CHAIRMAN_REVIEW
    await p.report.update({
      where: { id: reportId },
      data: { status: "CHAIRMAN_REVIEW" },
    });
    const r = await p.report.findUniqueOrThrow({ where: { id: reportId } });
    if (r.status !== "CHAIRMAN_REVIEW")
      throw new Error(`Expected CHAIRMAN_REVIEW, got ${r.status}`);
  });

  // ── Step 11: Chairman submits recommended range → EMPOWERED_COMMITTEE_REVIEW
  await step("11. Chairman submits review → EMPOWERED_COMMITTEE_REVIEW", async () => {
    await p.chairmanReview.upsert({
      where: { reportId },
      create: {
        reportId,
        chairmanId: CHAIRMAN_ID,
        collegiumAverage: 0.87,
        recommendedMin: 0.8,
        recommendedMax: 0.95,
        comments: "Performance is commendable. Recommending range 0.8–0.95.",
        completedAt: new Date(),
      },
      update: {
        chairmanId: CHAIRMAN_ID,
        collegiumAverage: 0.87,
        recommendedMin: 0.8,
        recommendedMax: 0.95,
        completedAt: new Date(),
      },
    });
    await p.report.update({
      where: { id: reportId },
      data: { status: "EMPOWERED_COMMITTEE_REVIEW" },
    });
    const r = await p.report.findUniqueOrThrow({ where: { id: reportId } });
    if (r.status !== "EMPOWERED_COMMITTEE_REVIEW")
      throw new Error(`Expected EMPOWERED_COMMITTEE_REVIEW, got ${r.status}`);
  });

  // ── Step 12: Empowered Committee final decision → FINALIZED ───────────────
  await step("12. Committee final decision (CONCUR, 0.87) → FINALIZED", async () => {
    await p.committeeDecision.upsert({
      where: { reportId },
      create: {
        reportId,
        memberId: COMMITTEE_ID,
        decision: "CONCUR",
        finalScore: 0.87,
        justification: "The committee concurs with the chairman's recommendation. Performance is consistent with expectations for a Scientist-C grade.",
        completedAt: new Date(),
      },
      update: {
        decision: "CONCUR",
        finalScore: 0.87,
        completedAt: new Date(),
      },
    });
    await p.report.update({
      where: { id: reportId },
      data: { status: "FINALIZED" },
    });
    const r = await p.report.findUniqueOrThrow({ where: { id: reportId } });
    if (r.status !== "FINALIZED")
      throw new Error(`Expected FINALIZED, got ${r.status}`);
  });

  // ── Step 13: Verify final state ───────────────────────────────────────────
  await step("13. Verify complete final state", async () => {
    const r = await p.report.findUniqueOrThrow({
      where: { id: reportId },
      include: {
        sections: true,
        evaluations: true,
        chairmanReview: true,
        committeeDecision: true,
      },
    });
    if (r.status !== "FINALIZED") throw new Error(`status=${r.status}`);
    if (r.reportType !== "STANDARD") throw new Error(`reportType=${r.reportType}`);
    if (r.sections.length < 6) throw new Error(`Only ${r.sections.length} sections saved`);
    if (r.evaluations.length !== 1) throw new Error(`evaluations count=${r.evaluations.length}`);
    if (!r.chairmanReview) throw new Error("chairmanReview missing");
    if (!r.committeeDecision) throw new Error("committeeDecision missing");
    if (r.committeeDecision.finalScore !== 0.87) throw new Error(`finalScore=${r.committeeDecision.finalScore}`);
    console.log(`       reportId=${reportId}`);
    console.log(`       sections=${r.sections.map(s => s.sectionKey).join(", ")}`);
    console.log(`       finalScore=${r.committeeDecision.finalScore}  decision=${r.committeeDecision.decision}`);
  });

  return reportId;
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* WORKFLOW B  –  Scientist G  (Dr. P. Asokan)                                 */
/* ─────────────────────────────────────────────────────────────────────────── */

async function testScientistG() {
  console.log("\n══════════════════════════════════════════════════════════");
  console.log(" WORKFLOW B  ·  Scientist G  (Dr. P. Asokan)");
  console.log("══════════════════════════════════════════════════════════");

  let reportId;

  // ── Step 1: Get or create a fresh Scientist G DRAFT report ────────────────
  const report = await step("1. Get or create Scientist G DRAFT report (SCIENTIST_G type)", async () => {
    // Clean up any existing report for this cycle to start fresh
    const existing = await p.report.findFirst({
      where: { scientistId: SCIENTIST_G_ID, cycleId: SCIENTIST_G_CYCLE },
    });
    if (existing) {
      await p.directorReview.deleteMany({ where: { reportId: existing.id } });
      await p.reportSection.deleteMany({ where: { reportId: existing.id } });
      await p.evaluation.deleteMany({ where: { reportId: existing.id } });
      await p.report.delete({ where: { id: existing.id } });
    }
    // Create fresh
    const r = await p.report.create({
      data: {
        cycleId: SCIENTIST_G_CYCLE,
        scientistId: SCIENTIST_G_ID,
        status: "DRAFT",
        reportType: "SCIENTIST_G",
      },
    });
    if (r.reportType !== "SCIENTIST_G") throw new Error(`reportType=${r.reportType}`);
    if (r.status !== "DRAFT") throw new Error(`status=${r.status}`);
    console.log(`       Created reportId=${r.id}`);
    return r;
  });
  if (!report) return null;
  reportId = report.id;

  // ── Step 2: Verify scientist designation ──────────────────────────────────
  await step("2. Verify scientist is Scientist-G designation", async () => {
    const u = await p.user.findUniqueOrThrow({ where: { id: SCIENTIST_G_ID } });
    if (!u.designation?.toLowerCase().includes("scientist-g"))
      throw new Error(`Expected Scientist-G, got: ${u.designation}`);
    console.log(`       ${u.name} – ${u.designation}`);
  });

  // ── Step 3: Save summary (no selfScore for Scientist G) ───────────────────
  await step("3. Save summary section (no selfScore)", async () => {
    const data = { periodFrom: "2024-04-01", periodTo: "2025-03-31" };  // no selfScore
    await p.reportSection.upsert({
      where: { reportId_sectionKey: { reportId, sectionKey: "summary" } },
      create: { reportId, sectionKey: "summary", data },
      update: { data },
    });
    const saved = await p.reportSection.findUniqueOrThrow({
      where: { reportId_sectionKey: { reportId, sectionKey: "summary" } },
    });
    const d = saved.data;
    if (d.selfScore !== undefined && d.selfScore !== null && d.selfScore !== "")
      throw new Error(`selfScore should not be set for Scientist G, got: ${d.selfScore}`);
  });

  // ── Step 4: Save questionnaire (10 questions) ─────────────────────────────
  await step("4. Save questionnaire section (10 questions)", async () => {
    const data = {
      q1:  "My major achievement this year was leading the development of a novel fly-ash based construction material with 30% lower carbon footprint, benefiting both public and strategic goods sectors.",
      q2:  "Contributed to the Swachh Bharat Mission by developing waste utilisation technologies. Presented research to the CSIR-Mission on Sustainable Materials.",
      q3:  "Primarily involved in Knowledge Generation through experimental research and Knowledge Development through technology transfer to industry partners.",
      q4:  "Led the AMPRI safety and quality assurance task force; improved lab accreditation compliance by 40%.",
      q5:  "Mentored 3 junior scientists (Scientist-C/D grade) on research methodology and publication writing. Two of them published their first SCI papers this year.",
      q6:  "Established a new materials testing facility, enhancing AMPRI's capability to take up industry-sponsored projects worth ₹2 Cr.",
      q7:  "The fly-ash brick technology was licensed to a MSME, generating employment for 150 workers in rural Madhya Pradesh.",
      q8:  "Represented CSIR-AMPRI at two international conferences; invited as a reviewer for Nature Sustainability.",
      q9:  "Plan to focus on geopolymer concrete for road construction and expand the collaborative research with IIT Bombay.",
      q10: "Would like exposure to international research partnerships and technology commercialisation to scale AMPRI's industrial outreach.",
    };
    await p.reportSection.upsert({
      where: { reportId_sectionKey: { reportId, sectionKey: "questionnaire" } },
      create: { reportId, sectionKey: "questionnaire", data },
      update: { data },
    });
    const saved = await p.reportSection.findUniqueOrThrow({
      where: { reportId_sectionKey: { reportId, sectionKey: "questionnaire" } },
    });
    const d = saved.data;
    if (!d.q1 || !d.q10) throw new Error("Questionnaire answers not saved");
    const answeredCount = Object.keys(d).filter(k => k.startsWith("q") && d[k]).length;
    if (answeredCount < 10) throw new Error(`Only ${answeredCount}/10 answers saved`);
    console.log(`       All 10 questionnaire answers saved.`);
  });

  // ── Step 5: Save Appendix A (education, employment, leave) ────────────────
  await step("5. Save Appendix A (education, employment, leave record)", async () => {
    const data = {
      education: [
        { degree: "Ph.D.", subject: "Materials Science", institution: "IIT Delhi", year: 1995, division: "First" },
        { degree: "M.Tech", subject: "Civil Engineering", institution: "NIT Bhopal", year: 1990, division: "First" },
      ],
      employment: [
        { post: "Scientist-G", organisation: "CSIR-AMPRI", from: "2015-01-01", to: "Present", nature: "Research & Administration" },
        { post: "Scientist-F", organisation: "CSIR-AMPRI", from: "2008-01-01", to: "2014-12-31", nature: "Research" },
      ],
      leaveRecord: [
        { type: "Casual Leave", from: "2024-07-10", to: "2024-07-12", days: 3, purpose: "Personal" },
        { type: "Earned Leave", from: "2024-12-23", to: "2025-01-03", days: 10, purpose: "Vacation" },
      ],
    };
    await p.reportSection.upsert({
      where: { reportId_sectionKey: { reportId, sectionKey: "appendixA" } },
      create: { reportId, sectionKey: "appendixA", data },
      update: { data },
    });
    const saved = await p.reportSection.findUniqueOrThrow({
      where: { reportId_sectionKey: { reportId, sectionKey: "appendixA" } },
    });
    const d = saved.data;
    if (!d.education || d.education.length < 1) throw new Error("education missing");
    if (!d.employment || d.employment.length < 1) throw new Error("employment missing");
    if (!d.leaveRecord || d.leaveRecord.length < 1) throw new Error("leaveRecord missing");
    console.log(`       Education: ${d.education.length} entries, Employment: ${d.employment.length} entries, Leave: ${d.leaveRecord.length} entries`);
  });

  // ── Step 6: Save R&D + Publications sections ──────────────────────────────
  await step("6. Save R&D and Publications sections", async () => {
    for (const key of ["sectionI1","sectionI2","sectionI3","sectionI4","sectionI5"]) {
      const data = { projects: [{ title: `Scientist G project ${key}`, role: "Lead Investigator" }] };
      await p.reportSection.upsert({
        where: { reportId_sectionKey: { reportId, sectionKey: key } },
        create: { reportId, sectionKey: key, data },
        update: { data },
      });
    }
    const pubData = {
      journalPapers: [
        { category: "Peer Reviewed/SCI", authors: "Asokan P.", title: "Fly Ash Geopolymer Study", year: "2024", journal: "Construction & Building Materials", impactFactor: "7.4" }
      ],
      conferencePapers: [{ authors: "Asokan P.", title: "Sustainable Concrete", conference: "ICCE 2024" }],
      bookContributions: [],
      institutionalPublications: [{ title: "AMPRI Annual Report 2024", nature: "Institutional" }],
    };
    await p.reportSection.upsert({
      where: { reportId_sectionKey: { reportId, sectionKey: "sectionII1" } },
      create: { reportId, sectionKey: "sectionII1", data: pubData },
      update: { data: pubData },
    });
  });

  // ── Step 7: Submit report → UNDER_DIRECTOR_REVIEW ─────────────────────────
  const submitted = await step("7. Submit Scientist G report → UNDER_DIRECTOR_REVIEW", async () => {
    const r = await p.report.update({
      where: { id: reportId },
      data: { status: "UNDER_DIRECTOR_REVIEW", submittedAt: new Date() },
    });
    if (r.status !== "UNDER_DIRECTOR_REVIEW")
      throw new Error(`Expected UNDER_DIRECTOR_REVIEW, got ${r.status}`);
    // Verify reportType is still SCIENTIST_G
    if (r.reportType !== "SCIENTIST_G")
      throw new Error(`reportType changed to ${r.reportType}`);
    return r;
  });
  if (!submitted) return null;

  // ── Step 8: Verify no collegium evaluation is possible for this report ─────
  await step("8. Verify no collegium evaluation exists (should stay 0)", async () => {
    const evals = await p.evaluation.findMany({ where: { reportId } });
    if (evals.length > 0)
      throw new Error(`Found ${evals.length} evaluations on Scientist G report — should be 0`);
    // Also verify no chairmanReview
    const cr = await p.chairmanReview.findUnique({ where: { reportId } });
    if (cr) throw new Error("chairmanReview should not exist for Scientist G");
  });

  // ── Step 9: Director submits review → FINALIZED ───────────────────────────
  await step("9. Director submits review comments → FINALIZED", async () => {
    await p.$transaction([
      p.directorReview.upsert({
        where: { reportId },
        create: {
          reportId,
          directorId: DIRECTOR_ID,
          comments: "Dr. Asokan has demonstrated exemplary leadership and research output during the assessment period. The technology transfer to MSME and mentoring of junior scientists are commendable. The focus on CSIR missions and national programmes is well aligned. Recommend to continue in the current grade with recognition.",
          reviewedAt: new Date(),
        },
        update: {
          directorId: DIRECTOR_ID,
          comments: "Dr. Asokan has demonstrated exemplary leadership and research output during the assessment period.",
          reviewedAt: new Date(),
        },
      }),
      p.report.update({
        where: { id: reportId },
        data: { status: "FINALIZED" },
      }),
    ]);
    const r = await p.report.findUniqueOrThrow({ where: { id: reportId } });
    if (r.status !== "FINALIZED")
      throw new Error(`Expected FINALIZED, got ${r.status}`);
  });

  // ── Step 10: Verify final state ───────────────────────────────────────────
  await step("10. Verify Scientist G complete final state", async () => {
    const r = await p.report.findUniqueOrThrow({
      where: { id: reportId },
      include: {
        sections: true,
        evaluations: true,
        directorReview: true,
      },
    });
    if (r.status !== "FINALIZED") throw new Error(`status=${r.status}`);
    if (r.reportType !== "SCIENTIST_G") throw new Error(`reportType=${r.reportType}`);
    if (r.evaluations.length !== 0) throw new Error(`evaluations should be 0, got ${r.evaluations.length}`);
    if (!r.directorReview) throw new Error("directorReview missing");
    if (!r.directorReview.comments) throw new Error("directorReview.comments empty");

    const sectionKeys = r.sections.map(s => s.sectionKey);
    if (!sectionKeys.includes("questionnaire")) throw new Error("questionnaire section missing");
    if (!sectionKeys.includes("appendixA")) throw new Error("appendixA section missing");
    if (!sectionKeys.includes("summary")) throw new Error("summary section missing");

    const summaryData = r.sections.find(s => s.sectionKey === "summary")?.data;
    if (summaryData?.selfScore) throw new Error(`summary should NOT have selfScore for Scientist G, got: ${summaryData.selfScore}`);

    console.log(`       reportId=${reportId}`);
    console.log(`       sections=${sectionKeys.join(", ")}`);
    console.log(`       directorReview.comments (first 60 chars): "${r.directorReview.comments.slice(0, 60)}..."`);
    console.log(`       evaluations=0 ✔  chairmanReview=absent ✔`);
  });

  return reportId;
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* ADDITIONAL VALIDATION CHECKS                                                 */
/* ─────────────────────────────────────────────────────────────────────────── */

async function testValidations(scientistGReportId) {
  console.log("\n══════════════════════════════════════════════════════════");
  console.log(" VALIDATION CHECKS  ·  Business Rules");
  console.log("══════════════════════════════════════════════════════════");

  // Check 1: Scientist G report must not have committee decision
  await step("V1. Scientist G finalized report has no committeeDecision", async () => {
    if (!scientistGReportId) throw new Error("Scientist G reportId unavailable (prior step failed)");
    const r = await p.report.findUniqueOrThrow({
      where: { id: scientistGReportId },
      include: { committeeDecision: true, directorReview: true },
    });
    if (r.committeeDecision) throw new Error("committeeDecision should not exist for Scientist G");
    if (!r.directorReview) throw new Error("directorReview must exist for Scientist G");
  });

  // Check 2: isScientistG helper logic
  await step("V2. isScientistG() correctly identifies all Scientist G designations", async () => {
    const designations = [
      { d: "Scientist-G", expected: true },
      { d: "scientist g", expected: true },
      { d: "Chief Scientist", expected: true },
      { d: "Outstanding Scientist", expected: true },
      { d: "Distinguished Scientist", expected: true },
      { d: "OS", expected: true },
      { d: "DS", expected: true },
      { d: "Scientist-C", expected: false },
      { d: "Scientist-F", expected: false },
      { d: "Director", expected: false },
      { d: "", expected: false },
      { d: null, expected: false },
    ];
    function isScientistG(designation) {
      if (!designation) return false;
      const d = designation.toLowerCase().trim();
      return d.includes("scientist-g") || d.includes("scientist g") ||
        d.includes("chief scientist") || d.includes("outstanding scientist") ||
        d.includes("distinguished scientist") || d === "os" || d === "ds";
    }
    for (const { d, expected } of designations) {
      const result = isScientistG(d);
      if (result !== expected)
        throw new Error(`isScientistG("${d}") → ${result}, expected ${expected}`);
    }
    console.log(`       All ${designations.length} designation checks passed.`);
  });

  // Check 3: All existing Scientist-G users have correct reportType on their reports
  await step("V3. All SCIENTIST_G reports belong to Scientist-G designation users", async () => {
    const reports = await p.report.findMany({
      where: { reportType: "SCIENTIST_G" },
      include: { scientist: { select: { designation: true, name: true } } },
    });
    for (const r of reports) {
      const d = (r.scientist.designation ?? "").toLowerCase();
      const isG = d.includes("scientist-g") || d.includes("chief") || d.includes("outstanding") || d.includes("distinguished") || d === "os" || d === "ds";
      if (!isG)
        throw new Error(`Report ${r.id} for ${r.scientist.name} (${r.scientist.designation}) has reportType=SCIENTIST_G but is not a Scientist G`);
    }
    console.log(`       Checked ${reports.length} SCIENTIST_G report(s). All valid.`);
  });

  // Check 4: All STANDARD reports have no directorReview
  await step("V4. No STANDARD report has a directorReview", async () => {
    const count = await p.directorReview.count({
      where: { report: { reportType: "STANDARD" } },
    });
    if (count > 0)
      throw new Error(`Found ${count} directorReview(s) on STANDARD reports`);
  });

  // Check 5: Section data integrity – questionnaire on Scientist G
  await step("V5. Scientist G questionnaire data is intact", async () => {
    if (!scientistGReportId) throw new Error("Scientist G reportId unavailable");
    const section = await p.reportSection.findUnique({
      where: { reportId_sectionKey: { reportId: scientistGReportId, sectionKey: "questionnaire" } },
    });
    if (!section) throw new Error("questionnaire section not found");
    const d = section.data;
    const answeredCount = [1,2,3,4,5,6,7,8,9,10].filter(i => d[`q${i}`]?.trim()).length;
    if (answeredCount < 10) throw new Error(`Only ${answeredCount}/10 questions answered`);
    console.log(`       All 10 questions present with non-empty answers.`);
  });

  // Check 6: Scientist C report sections present
  await step("V6. Scientist C report has all required sections", async () => {
    const scientistCReport = await p.report.findFirst({
      where: { scientistId: SCIENTIST_C_ID, cycleId: SCIENTIST_C_CYCLE },
      include: { sections: true },
    });
    if (!scientistCReport) throw new Error("Scientist C test report not found");
    const keys = scientistCReport.sections.map(s => s.sectionKey);
    const required = ["summary", "sectionI1", "sectionII1"];
    for (const req of required) {
      if (!keys.includes(req)) throw new Error(`Missing section: ${req}`);
    }
    console.log(`       Sections found: ${keys.join(", ")}`);
  });
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* MAIN                                                                         */
/* ─────────────────────────────────────────────────────────────────────────── */

async function main() {
  console.log("\n🧪  PMS  Full Cycle End-to-End Test");
  console.log("    " + new Date().toISOString());

  try {
    await testScientistC();
    const scientistGReportId = await testScientistG();
    await testValidations(scientistGReportId);
  } finally {
    await p.$disconnect();
  }

  console.log("\n══════════════════════════════════════════════════════════");
  console.log(` RESULTS  ·  ${passed + failed} checks  ·  ✅ ${passed} passed  ·  ❌ ${failed} failed`);
  if (errors.length > 0) {
    console.log("\n  Failed checks:");
    errors.forEach(({ label, err }) => console.log(`    ❌ ${label}\n       ${err}`));
  }
  console.log("══════════════════════════════════════════════════════════\n");

  process.exit(failed > 0 ? 1 : 0);
}

main();
