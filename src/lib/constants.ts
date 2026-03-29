export const ROLES = {
  SCIENTIST: "SCIENTIST",
  COLLEGIUM_MEMBER: "COLLEGIUM_MEMBER",
  COLLEGIUM_CHAIRMAN: "COLLEGIUM_CHAIRMAN",
  EMPOWERED_COMMITTEE: "EMPOWERED_COMMITTEE",
  ADMINISTRATOR: "ADMINISTRATOR",
  SUPER_ADMIN: "SUPER_ADMIN",
} as const;

export type RoleName = (typeof ROLES)[keyof typeof ROLES];

export const REPORT_STATUS = {
  DRAFT: "DRAFT",
  SUBMITTED: "SUBMITTED",
  UNDER_COLLEGIUM_REVIEW: "UNDER_COLLEGIUM_REVIEW",
  CHAIRMAN_REVIEW: "CHAIRMAN_REVIEW",
  EMPOWERED_COMMITTEE_REVIEW: "EMPOWERED_COMMITTEE_REVIEW",
  UNDER_DIRECTOR_REVIEW: "UNDER_DIRECTOR_REVIEW",
  FINALIZED: "FINALIZED",
} as const;

export const REPORT_TYPE = {
  STANDARD: "STANDARD",
  SCIENTIST_G: "SCIENTIST_G",
} as const;

export type ReportStatus = (typeof REPORT_STATUS)[keyof typeof REPORT_STATUS];

export const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  UNDER_COLLEGIUM_REVIEW: "Under Collegium Review",
  CHAIRMAN_REVIEW: "Chairman Review",
  EMPOWERED_COMMITTEE_REVIEW: "Empowered Committee Review",
  UNDER_DIRECTOR_REVIEW: "Under Director Review",
  FINALIZED: "Finalized",
};

export const STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-gray-100 text-gray-700",
  SUBMITTED: "bg-blue-100 text-blue-700",
  UNDER_COLLEGIUM_REVIEW: "bg-yellow-100 text-yellow-700",
  CHAIRMAN_REVIEW: "bg-orange-100 text-orange-700",
  EMPOWERED_COMMITTEE_REVIEW: "bg-purple-100 text-purple-700",
  UNDER_DIRECTOR_REVIEW: "bg-teal-100 text-teal-700",
  FINALIZED: "bg-green-100 text-green-700",
};

export const DECISION_TYPES = {
  CONCUR: "CONCUR",
  UPGRADE: "UPGRADE",
  DOWNGRADE: "DOWNGRADE",
} as const;

export const SCORE_MIN = 0.5;
export const SCORE_MAX = 1.1;
export const SCORE_STEP = 0.05;
export const BELOW_EXPECTATION = 0.7;
export const EXCEPTIONAL = 1.1;

export const WORK_REPORT_SECTIONS = [
  { key: "summary", label: "Summary & Personal Information", step: 0 },
  { key: "I.1", label: "Section I.1 - R&D / Managerial Activities", step: 1 },
  { key: "I.2", label: "Section I.2 - National Level Programmes", step: 1 },
  { key: "I.3", label: "Section I.3 - Major Facilities", step: 1 },
  { key: "I.4", label: "Section I.4 - Notable Contributions", step: 1 },
  { key: "I.5", label: "Section I.5 - Significance / Impact", step: 1 },
  { key: "II.1", label: "Section II.1 - Publications", step: 2 },
  { key: "II.2", label: "Section II.2 - Patents", step: 2 },
  { key: "II.3", label: "Section II.3 - Financial Contribution", step: 2 },
  { key: "II.4", label: "Section II.4 - Technology / Product Development", step: 2 },
  { key: "III", label: "Section III - Field Work & Contributions", step: 3 },
  { key: "IV", label: "Section IV - Policy & Leadership", step: 4 },
  { key: "V", label: "Section V - AcSIR / HRD", step: 5 },
  { key: "VI", label: "Section VI - Awards & Recognition", step: 6 },
] as const;

export const WIZARD_STEPS = [
  { index: 0, label: "Summary", description: "Personal information & assessment period" },
  { index: 1, label: "R&D Activities", description: "Section I - Research & development" },
  { index: 2, label: "Publications & Finance", description: "Section II - Publications, patents, financial" },
  { index: 3, label: "Field Work", description: "Section III - Field contributions" },
  { index: 4, label: "Policy & Leadership", description: "Section IV - Policy formulation" },
  { index: 5, label: "HRD", description: "Section V - AcSIR & human resource" },
  { index: 6, label: "Awards", description: "Section VI - Awards & recognition" },
  { index: 7, label: "Annexures", description: "Upload supporting documents" },
  { index: 8, label: "Review & Submit", description: "Review and submit your report" },
] as const;

export const BEHAVIORAL_ATTRIBUTES = [
  { key: "personalityScore", label: "Personality" },
  { key: "logicalThinkingScore", label: "Logical Thinking" },
  { key: "leadershipScore", label: "Leadership" },
  { key: "communicationScore", label: "Communication" },
  { key: "crisisHandlingScore", label: "Crisis Handling" },
] as const;

// Navigation items per role
export const NAV_ITEMS: Record<string, Array<{ href: string; label: string; icon: string }>> = {
  SCIENTIST: [
    { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
    { href: "/reports", label: "My Reports", icon: "FileText" },
  ],
  COLLEGIUM_MEMBER: [
    { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
    { href: "/evaluate", label: "Evaluations", icon: "ClipboardCheck" },
  ],
  COLLEGIUM_CHAIRMAN: [
    { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
    { href: "/evaluate", label: "Evaluations", icon: "ClipboardCheck" },
    { href: "/chairman", label: "Chairman Review", icon: "Crown" },
  ],
  EMPOWERED_COMMITTEE: [
    { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
    { href: "/committee", label: "Committee Review", icon: "Scale" },
    { href: "/director", label: "Director Review", icon: "Building2" },
  ],
  ADMINISTRATOR: [
    { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
    { href: "/admin", label: "Administration", icon: "Settings" },
    { href: "/admin/users", label: "Users", icon: "Users" },
    { href: "/admin/cycles", label: "Cycles", icon: "Calendar" },
    { href: "/admin/assignments", label: "Assignments", icon: "UserPlus" },
    { href: "/admin/reports", label: "Report Tracker", icon: "FileSearch" },
  ],
  SUPER_ADMIN: [
    { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
    { href: "/admin", label: "Administration", icon: "Settings" },
    { href: "/admin/users", label: "Users", icon: "Users" },
    { href: "/admin/cycles", label: "Cycles", icon: "Calendar" },
    { href: "/admin/assignments", label: "Assignments", icon: "UserPlus" },
    { href: "/admin/reports", label: "Report Tracker", icon: "FileSearch" },
    { href: "/admin/reminders", label: "Reminders", icon: "Bell" },
    { href: "/admin/audit-logs", label: "Audit Logs", icon: "ScrollText" },
    { href: "/admin/scores", label: "Score Overview", icon: "BarChart3" },
  ],
};
