"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DynamicTable } from "./dynamic-table";
import { WordCountTextarea } from "./word-count-textarea";

interface SectionFormProps {
  data: any;
  onChange: (data: any) => void;
}

// ─── Summary ────────────────────────────────────────────────────────────────────

export function SummaryForm({ data, onChange }: SectionFormProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Report Summary</h3>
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
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">II.1 Publications</h3>
      <DynamicTable
        columns={[
          { key: "authors", label: "Authors", type: "text" },
          { key: "title", label: "Title", type: "text" },
          { key: "year", label: "Year", type: "number" },
          { key: "journal", label: "Journal Name", type: "text" },
          { key: "volumePages", label: "Volume/Pages", type: "text" },
          { key: "doi", label: "DOI", type: "text" },
          { key: "impactFactor", label: "Impact Factor", type: "number" },
        ]}
        value={data.publications || []}
        onChange={(rows) => onChange({ ...data, publications: rows })}
      />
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
