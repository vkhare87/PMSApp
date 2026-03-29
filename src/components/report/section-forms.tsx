"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DynamicTable } from "./dynamic-table";
import { WordCountTextarea } from "./word-count-textarea";

interface SectionFormProps {
  data: any;
  onChange: (data: any) => void;
}

// ─── Summary ────────────────────────────────────────────────────────────────────

export function SummaryForm({
  data,
  onChange,
  isScientistG,
}: SectionFormProps & { isScientistG?: boolean }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Report Summary</h3>
      {isScientistG && (
        <div className="rounded-md border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800">
          <strong>Scientist G / Chief Scientist / OS / DS Format</strong> — This
          report will be reviewed directly by the Director. No numerical score is
          assigned.
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="periodFrom">Period From</Label>
          <Input
            id="periodFrom"
            type="date"
            value={data.periodFrom || ""}
            onChange={(e) =>
              onChange({ ...data, periodFrom: e.target.value })
            }
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="periodTo">Period To</Label>
          <Input
            id="periodTo"
            type="date"
            value={data.periodTo || ""}
            onChange={(e) =>
              onChange({ ...data, periodTo: e.target.value })
            }
          />
        </div>
      </div>
      {!isScientistG && (
        <div className="space-y-2 max-w-xs">
          <Label htmlFor="selfScore">Self Assessment Score (0.5 - 1.1)</Label>
          <Input
            id="selfScore"
            type="number"
            min={0.5}
            max={1.1}
            step={0.01}
            value={data.selfScore ?? ""}
            onChange={(e) =>
              onChange({ ...data, selfScore: e.target.value })
            }
          />
        </div>
      )}
    </div>
  );
}

// ─── Section I.1 - Research Projects ────────────────────────────────────────────

export function SectionI1Form({ data, onChange }: SectionFormProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">
        I.1 Research Projects (Ongoing &amp; Completed)
      </h3>
      <DynamicTable
        columns={[
          { key: "title", label: "Title of Project", type: "text" },
          { key: "category", label: "Project Category", type: "text" },
          { key: "agencies", label: "Participating Agencies", type: "text" },
          { key: "role", label: "Your Role", type: "text" },
        ]}
        value={data.projects || []}
        onChange={(rows) => onChange({ ...data, projects: rows })}
      />
    </div>
  );
}

// ─── Section I.2 - Collaborative Projects ───────────────────────────────────────

export function SectionI2Form({ data, onChange }: SectionFormProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">
        I.2 Collaborative / Sponsored Projects
      </h3>
      <DynamicTable
        columns={[
          { key: "title", label: "Title of Project", type: "text" },
          { key: "agency", label: "Coordinating Agency", type: "text" },
          { key: "contribution", label: "Your Contribution", type: "textarea" },
        ]}
        value={data.projects || []}
        onChange={(rows) => onChange({ ...data, projects: rows })}
      />
    </div>
  );
}

// ─── Section I.3 - Facilities Created ───────────────────────────────────────────

export function SectionI3Form({ data, onChange }: SectionFormProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">I.3 Facilities Created</h3>
      <DynamicTable
        columns={[
          { key: "title", label: "Title of Facility", type: "text" },
          { key: "role", label: "Your Role", type: "text" },
          { key: "beneficiaries", label: "Beneficiaries", type: "text" },
        ]}
        value={data.facilities || []}
        onChange={(rows) => onChange({ ...data, facilities: rows })}
      />
    </div>
  );
}

// ─── Section I.4 - Notable Contributions ────────────────────────────────────────

export function SectionI4Form({ data, onChange }: SectionFormProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">I.4 Notable Contributions</h3>
      <WordCountTextarea
        value={data.contributions || ""}
        onChange={(value) => onChange({ ...data, contributions: value })}
        maxWords={150}
        label="Notable Contributions (up to 10, max 150 words)"
        placeholder="List up to 10 notable R&D contributions during the assessment period..."
      />
    </div>
  );
}

// ─── Section I.5 - Significance / Impact ────────────────────────────────────────

export function SectionI5Form({ data, onChange }: SectionFormProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">I.5 Significance / Impact</h3>
      <WordCountTextarea
        value={data.impact || ""}
        onChange={(value) => onChange({ ...data, impact: value })}
        maxWords={100}
        label="Significance/Impact of your work"
        placeholder="Describe the significance and impact of your R&D work..."
      />
    </div>
  );
}

// ─── Section II.1 - Publications ────────────────────────────────────────────────

export function SectionII1Form({ data, onChange }: SectionFormProps) {
  return (
    <div className="space-y-8">
      <h3 className="text-lg font-semibold">II.1 Publications</h3>

      {/* II.1.1 Journal Papers */}
      <div className="space-y-3">
        <div>
          <h4 className="font-medium">II.1.1 Papers Published in Journals (during the year)</h4>
          <p className="text-sm text-muted-foreground mt-1">
            (i) In peer reviewed/SCI Journal — indicate total Impact Factor and citations &nbsp;
            (ii) In non peer reviewed Journal &nbsp;
            (iii) Review papers (non SCI Journal)
          </p>
          <p className="text-xs text-muted-foreground mt-2 italic border-l-2 pl-3 border-muted">
            Note: Scientist is fully responsible for the accuracy of their references. All references must include:
            Author/editor last name plus initials (for six or fewer authors; if more than six use &ldquo;et al.&rdquo;
            after the sixth); Year of publication; Full title of article or chapter; Title of journal (abbreviated
            according to standard engineering journal) or book/proceedings; City/state/country of publication and
            name of publisher; Volume and inclusive page numbers; DOI number, if available.
          </p>
        </div>
        <DynamicTable
          columns={[
            {
              key: "category",
              label: "Category",
              type: "select",
              options: [
                "Peer Reviewed / SCI Journal",
                "Non Peer Reviewed Journal",
                "Review Paper (Non SCI Journal)",
              ],
            },
            { key: "authors", label: "Authors", type: "text" },
            { key: "title", label: "Title of the Article", type: "text" },
            { key: "year", label: "Year of Pubn", type: "number" },
            { key: "journal", label: "Name of Journal", type: "text" },
            { key: "country", label: "Country", type: "text" },
            { key: "volumePages", label: "Vol No., Issue, Pages", type: "text" },
            { key: "doi", label: "DOI", type: "text" },
            { key: "impactFactor", label: "Impact Factor", type: "number" },
            { key: "citations", label: "Citations", type: "number" },
          ]}
          value={data.journalPapers || []}
          onChange={(rows) => onChange({ ...data, journalPapers: rows })}
        />
      </div>

      {/* II.1.2 Conference Proceedings */}
      <div className="space-y-3">
        <h4 className="font-medium">II.1.2 Papers Published in Conference Proceedings</h4>
        <DynamicTable
          columns={[
            { key: "authors", label: "Authors", type: "text" },
            { key: "title", label: "Title of the Article", type: "text" },
            { key: "dateYear", label: "Date / Year", type: "text" },
            { key: "conference", label: "Name of Conference", type: "text" },
            { key: "venue", label: "Venue", type: "text" },
            { key: "volumePages", label: "Vol No., Pages", type: "text" },
            { key: "publisher", label: "Publisher", type: "text" },
          ]}
          value={data.conferencePapers || []}
          onChange={(rows) => onChange({ ...data, conferencePapers: rows })}
        />
      </div>

      {/* II.1.3 Contribution to Books */}
      <div className="space-y-3">
        <div>
          <h4 className="font-medium">II.1.3 Contribution to Books</h4>
          <p className="text-sm text-muted-foreground">(Indicate total number of chapters and pages)</p>
        </div>
        <DynamicTable
          columns={[
            { key: "editors", label: "Editors", type: "text" },
            { key: "chapter", label: "Title of the Chapter", type: "text" },
            { key: "year", label: "Year of Pubn", type: "number" },
            { key: "book", label: "Title of Book", type: "text" },
            { key: "country", label: "Country", type: "text" },
            { key: "edition", label: "Edition No.", type: "text" },
            { key: "publisher", label: "Publisher", type: "text" },
          ]}
          value={data.bookContributions || []}
          onChange={(rows) => onChange({ ...data, bookContributions: rows })}
        />
      </div>

      {/* II.1.4 Institutional Publications */}
      <div className="space-y-3">
        <div>
          <h4 className="font-medium">II.1.4 Institutional Publications</h4>
          <p className="text-sm text-muted-foreground">
            (Specify the nature: Technical brochures, Feasibility reports, Training manuals, Publicity brochures,
            Organizational plans, Annual reports, Performance reports, Protocols, Brochures, IPR documents, etc.)
          </p>
        </div>
        <DynamicTable
          columns={[
            { key: "title", label: "Title", type: "text" },
            { key: "nature", label: "Nature of Publication", type: "text" },
          ]}
          value={data.institutionalPublications || []}
          onChange={(rows) => onChange({ ...data, institutionalPublications: rows })}
        />
      </div>
    </div>
  );
}

// ─── Section II.2 - Patents ─────────────────────────────────────────────────────

export function SectionII2Form({ data, onChange }: SectionFormProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">II.2 Patents</h3>
      <DynamicTable
        columns={[
          { key: "title", label: "Title", type: "text" },
          { key: "country", label: "Country", type: "text" },
          { key: "filedDate", label: "Filed Date", type: "date" },
          { key: "grantedDate", label: "Granted Date", type: "date" },
          { key: "otherInventors", label: "Other Inventors", type: "text" },
        ]}
        value={data.patents || []}
        onChange={(rows) => onChange({ ...data, patents: rows })}
      />
    </div>
  );
}

// ─── Section II.3 - ECF, Technology Transfer & Revenue ──────────────────────────

export function SectionII3Form({ data, onChange }: SectionFormProps) {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">
        II.3 Externally Funded Projects, Technology Transfer &amp; Revenue
      </h3>

      <div className="space-y-3">
        <h4 className="font-medium">External Commercial Funding (ECF)</h4>
        <DynamicTable
          columns={[
            { key: "title", label: "Title", type: "text" },
            { key: "projectType", label: "Project Type", type: "text" },
            { key: "amountReceived", label: "Amount Received", type: "number" },
            { key: "labReserve", label: "Lab Reserve", type: "number" },
          ]}
          value={data.ecf || []}
          onChange={(rows) => onChange({ ...data, ecf: rows })}
        />
      </div>

      <div className="space-y-3">
        <h4 className="font-medium">Technology Transfer</h4>
        <DynamicTable
          columns={[
            { key: "title", label: "Title", type: "text" },
            { key: "period", label: "Period", type: "text" },
            { key: "dateOfTransfer", label: "Date of Transfer", type: "date" },
            { key: "organization", label: "Organization", type: "text" },
            { key: "feesRealised", label: "Fees Realised", type: "number" },
            { key: "role", label: "Your Role", type: "text" },
          ]}
          value={data.techTransfer || []}
          onChange={(rows) => onChange({ ...data, techTransfer: rows })}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="testingAmount">
            Testing / Calibration Amount
          </Label>
          <Input
            id="testingAmount"
            type="number"
            value={data.testingAmount || ""}
            onChange={(e) =>
              onChange({ ...data, testingAmount: e.target.value })
            }
            placeholder="Amount in INR"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="eiaAmount">EIA Amount</Label>
          <Input
            id="eiaAmount"
            type="number"
            value={data.eiaAmount || ""}
            onChange={(e) =>
              onChange({ ...data, eiaAmount: e.target.value })
            }
            placeholder="Amount in INR"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="softwareAmount">Software Amount</Label>
          <Input
            id="softwareAmount"
            type="number"
            value={data.softwareAmount || ""}
            onChange={(e) =>
              onChange({ ...data, softwareAmount: e.target.value })
            }
            placeholder="Amount in INR"
          />
        </div>
      </div>
    </div>
  );
}

// ─── Section II.4 - Products / Processes Developed ──────────────────────────────

export function SectionII4Form({ data, onChange }: SectionFormProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">
        II.4 Products / Processes Developed
      </h3>
      <DynamicTable
        columns={[
          { key: "title", label: "Title", type: "text" },
          { key: "year", label: "Year of Development", type: "number" },
          { key: "contribution", label: "Your Contribution", type: "textarea" },
        ]}
        value={data.products || []}
        onChange={(rows) => onChange({ ...data, products: rows })}
      />
    </div>
  );
}

// ─── Section III - Field Work ───────────────────────────────────────────────────

export function SectionIIIForm({ data, onChange }: SectionFormProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">
        III. Field Work &amp; Contributions
      </h3>
      <WordCountTextarea
        value={data.fieldWork || ""}
        onChange={(value) => onChange({ ...data, fieldWork: value })}
        maxWords={300}
        label="Field Work & Contributions"
        placeholder={`Describe your field work contributions, including:\n- Field surveys and expeditions conducted\n- Data collection and sampling activities\n- Community engagement and outreach\n- Instrumentation setup and maintenance\n- Collaborative field campaigns\n- Key findings and observations from field work`}
      />
    </div>
  );
}

// ─── Section IV - Policy & Leadership ───────────────────────────────────────────

export function SectionIVForm({ data, onChange }: SectionFormProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">IV. Policy &amp; Leadership</h3>
      <WordCountTextarea
        value={data.policyLeadership || ""}
        onChange={(value) => onChange({ ...data, policyLeadership: value })}
        maxWords={300}
        label="Policy & Leadership"
        placeholder={`Describe your policy and leadership contributions, including:\n- Committee memberships and roles\n- Policy documents authored or contributed to\n- Leadership roles in national/international bodies\n- Organizational responsibilities\n- Mentoring and team management\n- Contributions to institutional development`}
      />
    </div>
  );
}

// ─── Section V - HRD ────────────────────────────────────────────────────────────

export function SectionVForm({ data, onChange }: SectionFormProps) {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">V. Human Resource Development</h3>

      <div className="space-y-3">
        <h4 className="font-medium">Lectures / Courses Delivered</h4>
        <DynamicTable
          columns={[
            { key: "subject", label: "Subject/Course", type: "text" },
            { key: "credits", label: "Credits", type: "number" },
            { key: "students", label: "No. of Students", type: "number" },
            { key: "lectureHours", label: "Lecture Hours", type: "number" },
            {
              key: "practicalSessions",
              label: "Practical Sessions",
              type: "number",
            },
          ]}
          value={data.lectures || []}
          onChange={(rows) => onChange({ ...data, lectures: rows })}
        />
      </div>

      <WordCountTextarea
        value={data.curriculumDesign || ""}
        onChange={(value) => onChange({ ...data, curriculumDesign: value })}
        maxWords={100}
        label="Curriculum Design Contributions"
        placeholder="Describe any curriculum design or course development contributions..."
      />

      <WordCountTextarea
        value={data.otherContributions || ""}
        onChange={(value) => onChange({ ...data, otherContributions: value })}
        maxWords={150}
        label="Other HRD Contributions"
        placeholder="Describe other HRD contributions such as workshops, training programs, etc..."
      />

      <div className="space-y-3">
        <h4 className="font-medium">PhD / MS Students Guided</h4>
        <DynamicTable
          columns={[
            { key: "studentName", label: "Student Name", type: "text" },
            { key: "degree", label: "Degree", type: "text" },
            { key: "status", label: "Status (In Progress/Completed)", type: "text" },
          ]}
          value={data.students || []}
          onChange={(rows) => onChange({ ...data, students: rows })}
        />
      </div>
    </div>
  );
}

// ─── Section VI - Awards & Recognition ──────────────────────────────────────────

export function SectionVIForm({ data, onChange }: SectionFormProps) {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">VI. Awards &amp; Recognition</h3>

      <div className="space-y-3">
        <h4 className="font-medium">Fellowships</h4>
        <DynamicTable
          columns={[
            { key: "organization", label: "Organization", type: "text" },
            { key: "year", label: "Year", type: "number" },
          ]}
          value={data.fellowships || []}
          onChange={(rows) => onChange({ ...data, fellowships: rows })}
        />
      </div>

      <div className="space-y-3">
        <h4 className="font-medium">Awards</h4>
        <DynamicTable
          columns={[
            { key: "awardName", label: "Award Name", type: "text" },
            { key: "organization", label: "Organization", type: "text" },
            { key: "year", label: "Year", type: "number" },
          ]}
          value={data.awards || []}
          onChange={(rows) => onChange({ ...data, awards: rows })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="editorships">
          Editorships (journals, proceedings, etc.)
        </Label>
        <Input
          id="editorships"
          type="text"
          value={data.editorships || ""}
          onChange={(e) =>
            onChange({ ...data, editorships: e.target.value })
          }
          placeholder="List editorships held during the assessment period"
        />
      </div>
    </div>
  );
}

// ─── Scientist G Questionnaire (10 questions) ────────────────────────────────

const SCIENTIST_G_QUESTIONS: { key: string; label: string; question: string }[] = [
  {
    key: "q1",
    label: "1. Sector-wise Achievements",
    question:
      "What do you consider to be your most important achievements sector-wise for the past year? List sector-wise contribution in one or more areas (Public goods / Private goods / Strategic goods / Societal goods). In particular, please elaborate on Outcomes, economic impact, and societal impact.",
  },
  {
    key: "q2",
    label: "2. National Missions & CSIR Missions",
    question:
      "Please describe briefly your contribution to National Missions and CSIR Missions.",
  },
  {
    key: "q3",
    label: "3. Knowledge Portfolio",
    question:
      "Define your major knowledge portfolio – state whether you are involved in Knowledge Generation, Knowledge Development or Knowledge Management. Please elaborate by filling in the appropriate sections of the form provided in Appendix B.",
  },
  {
    key: "q4",
    label: "4. Leadership Role",
    question:
      "Have you played a Leadership role benefitting the Laboratory / CSIR? Please describe the interventions and impact.",
  },
  {
    key: "q5",
    label: "5. Mentoring",
    question:
      "Did you mentor a Scientist or a Group of Scientists? Please elaborate the purpose, strategy, pathway, and outcome.",
  },
  {
    key: "q6",
    label: "6. Capability Building",
    question:
      "Have you Contributed to the Capability Building of the Laboratory / CSIR? Please summarize how it will help the Laboratory / CSIR in its positioning.",
  },
  {
    key: "q7",
    label: "7. Impact Making Activity",
    question:
      "Has your Work led to the Creation of an Impact Making Activity? How has it benefitted the CSIR system?",
  },
  {
    key: "q8",
    label: "8. Prestige & Stakeholder Connect",
    question:
      "How has your contribution enhanced the prestige, positioning, and stakeholder connect of the laboratory / CSIR?",
  },
  {
    key: "q9",
    label: "9. Future Focus Areas (Next 1–2 Years)",
    question:
      "In light of your current capabilities, your performance against past objectives, and your future plans, what activities and tasks would you like to focus on during the next 1–2 years for the laboratory / Institute?",
  },
  {
    key: "q10",
    label: "10. Desired Exposure / Experience",
    question:
      "What sort of exposure / experience would you like to get in the next year and how it will be beneficial for your team in particular and CSIR in general.",
  },
];

export function ScientistGQuestionnaireForm({ data, onChange }: SectionFormProps) {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg font-semibold">Questionnaire (Scientist G)</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Please provide detailed responses below. Where additional information is required,
          attach suitably marked Annexures (as per Appendix-B). Only sections closely relevant
          to you need to be filled in.
        </p>
      </div>

      {SCIENTIST_G_QUESTIONS.map(({ key, label, question }) => (
        <div key={key} className="space-y-2">
          <Label htmlFor={key} className="font-semibold">
            {label}
          </Label>
          <p className="text-sm text-muted-foreground leading-relaxed">{question}</p>
          <Textarea
            id={key}
            value={data[key] || ""}
            onChange={(e) => onChange({ ...data, [key]: e.target.value })}
            placeholder="Enter your response here…"
            rows={6}
          />
        </div>
      ))}
    </div>
  );
}

// ─── Appendix A (Scientist G only) ───────────────────────────────────────────

export function AppendixAForm({ data, onChange }: SectionFormProps) {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg font-semibold">Appendix A – Background Information</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Required for Chief Scientist / Scientist G / OS / DS format reports.
        </p>
      </div>

      <div className="space-y-3">
        <h4 className="font-medium">A.1 Educational Attainment</h4>
        <DynamicTable
          columns={[
            { key: "degree", label: "Degree / Qualification", type: "text" },
            { key: "subject", label: "Subject / Specialisation", type: "text" },
            { key: "institution", label: "Institution / University", type: "text" },
            { key: "year", label: "Year", type: "number" },
            { key: "division", label: "Division / Grade", type: "text" },
          ]}
          value={data.education || []}
          onChange={(rows) => onChange({ ...data, education: rows })}
        />
      </div>

      <div className="space-y-3">
        <h4 className="font-medium">A.2 Employment History</h4>
        <DynamicTable
          columns={[
            { key: "post", label: "Post / Designation", type: "text" },
            { key: "organisation", label: "Organisation", type: "text" },
            { key: "from", label: "From (Date)", type: "text" },
            { key: "to", label: "To (Date)", type: "text" },
            { key: "nature", label: "Nature of Work", type: "text" },
          ]}
          value={data.employment || []}
          onChange={(rows) => onChange({ ...data, employment: rows })}
        />
      </div>

      <div className="space-y-3">
        <h4 className="font-medium">A.3 Leave Record (during assessment period)</h4>
        <DynamicTable
          columns={[
            { key: "type", label: "Type of Leave", type: "text" },
            { key: "from", label: "From", type: "text" },
            { key: "to", label: "To", type: "text" },
            { key: "days", label: "No. of Days", type: "number" },
            { key: "purpose", label: "Purpose / Remarks", type: "text" },
          ]}
          value={data.leaveRecord || []}
          onChange={(rows) => onChange({ ...data, leaveRecord: rows })}
        />
      </div>
    </div>
  );
}
