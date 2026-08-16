export type MedicalTimelineCategory =
  | "symptom"
  | "diagnosis"
  | "surgery"
  | "hospitalization"
  | "injury"
  | "medication"
  | "allergy"
  | "family"
  | "other";

export type TimelineItem = {
  id: string;
  title: string;
  date: string;
  category: MedicalTimelineCategory;
  notes: string;
  authoredBy?: "patient" | "provider";
  providerName?: string;
  patientNote?: string;
  sortDate: string;
  createdAt: string;
};

export type ActionItem = {
  id: string;
  title: string;
  source: string;
  timeframe: "Today" | "This week" | "Next month";
  status: "open" | "done";
  createdBy?: "patient" | "provider";
  providerName?: string;
};

export type HomeCard = {
  id: string;
  title: string;
  subtitle: string;
  icon: "clipboard" | "file" | "chat" | "plan" | "mic" | "heart" | "settings";
  screen: "prepare" | "recording" | "document" | "appointment" | "plan" | "profile" | "settings";
};
