
export interface SafetyFileTemplate {
  name: string;
  documents: string[]; // Array of document names
}

// Ensure these names match closely with AUDITOR_PREDEFINED_DOCUMENTS from standard-documents.ts
// for consistency. If a document name here isn't in AUDITOR_PREDEFINED_DOCUMENTS,
// it will be added as a custom entry with no predefined description initially.
export const SAFETY_FILE_TEMPLATES: SafetyFileTemplate[] = [
  {
    name: "Basic Site Entry Compliance",
    documents: [
      "Letter of Good Standing",
      "Medical fitness certificates",
      "AMSA SHERQ Induction",
      "ID / Passport Copy",
      "Task HIRA and register",
    ],
  },
  {
    name: "Standard Construction Project Setup",
    documents: [
      "Agreement",
      "Section 37.2 Agreement (Principal contractor)",
      "Technical and SHE scope as defined in the RFQ (CM02)",
      "Purchase order",
      "Letter of Good Standing",
      "Medical fitness certificates",
      "AMSA SHERQ Induction",
      "Competency Letter",
      "Area and Task HIRA",
      "CR 8(1) Construction manager",
      "CR 8(5) Safety officer",
      "CR 9(1) Risk assessor",
      "Fall Protection Plan Developer", // Matched
      "Contractor`s Health and Safety Plan",
      "Notification of construction work (CR Annexure 2)",
      "Method Statement",
    ],
  },
  {
    name: "Hot Work & Confined Space Entry",
    documents: [
      "Letter of Good Standing",
      "Medical fitness certificates",
      "AMSA SHERQ Induction",
      "Permit to Work Skills (Online Theory)",
      "Permit to Work Skills (Practical)",
      "Gas and Confined Space Skills (Online Theory)",
      "Gas and Confined Space Skills (Practical)",
      "Breathing apparatus",
      "Task HIRA and register",
      "Permit Receiver for Confined Spaces appointment",
      "Permit Receiver for working at a gas hazardous area appointment",
    ],
  },
  {
    name: "Full Project Lifecycle (Comprehensive)",
    documents: [
      "Agreement",
      "Section 37.2 Agreement (Principal contractor)",
      "Technical and SHE scope as defined in the RFQ (CM02)",
      "Purchase order",
      "Letter of Good Standing",
      "Medical fitness certificates",
      "AMSA SHERQ Induction",
      "Area and Task HIRA",
      "CR 8(1) Construction manager",
      "CR 8(5) Safety officer",
      "Fall Protection Plan Developer",
      "Contractor`s Health and Safety Plan",
      "Notification of construction work (CR Annexure 2)",
      "Method Statement",
      "Toolbox talks",
      "Daily task specific HIRA",
      "Tools and equipment inspection registers",
      "30 Days Audit", // Assuming this means a document related to it
    ],
  },
];

