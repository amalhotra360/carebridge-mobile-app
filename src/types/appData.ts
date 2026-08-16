import type { ActionItem, TimelineItem } from "./health";
import type { RecordingNote } from "./recording";

export type UserProfile = {
  name: string;
  firstName: string;
  lastName: string;
  preferredName: string;
  email: string;
  dateOfBirth: string;
  biologicalSex: string;
  pronouns: string;
  preferredLanguage: string;
  phoneNumber: string;
  countryRegion: string;
  timeZone: string;
  emergencyContact: string;
  emergencyContactFullName: string;
  emergencyContactRelationship: string;
  emergencyContactPhone: string;
  caregiverAccessPreference: string;
  height: string;
  bloodType: string;
  existingMedicalConditions: string;
  chronicMedicalConditions: string;
  previousSurgeries: string;
  significantPastIllnesses: string;
  familyMedicalHistory: string;
  smokingStatus: string;
  alcoholUse: string;
  physicalActivityLevel: string;
  primaryCarePhysician: string;
  preferredPharmacy: string;
  healthInsuranceProvider: string;
  largerText: boolean;
  voiceGuidance: boolean;
  highContrastMode: boolean;
  canShareWithCaregiver: boolean;
  age: string;
  weight: string;
  medications: string;
  allergies: string;
  priorMedicalConcerns: string;
  ongoingMedicalConcerns: string;
};

export type PrepareWorkspace = {
  currentConcern: string;
  timeline: TimelineItem[];
  questions: string[];
  notes: string;
};

export type DocumentWorkspace = {
  title: string;
  type: string;
  documentText: string;
  summary: string;
  importantItems: string[];
};

export type AppointmentWorkspace = {
  appointmentNotes: string;
  simpleExplanation: string;
  decisions: string[];
  checklist: string[];
};

export type AppSettings = {
  appointmentReminders: boolean;
  medicationReminders: boolean;
  followUpReminders: boolean;
  recordingConsentReminder: boolean;
  privacyLock: boolean;
  storeMedicalDocumentsSecurely: boolean;
  analyticsSharing: boolean;
};

export type ProviderShareSection =
  | "timeline"
  | "concerns"
  | "medications"
  | "allergies"
  | "diagnoses"
  | "documents"
  | "appointments"
  | "plan";

export type ProviderAccessDuration = "1h" | "24h" | "7d" | "ongoing";

export type ProviderAccessGrant = {
  id: string;
  providerLabel: string;
  specialty: string;
  accessCode: string;
  createdAt: string;
  expiresAt: string;
  duration: ProviderAccessDuration;
  selectedSections: ProviderShareSection[];
  allowProviderNotes: boolean;
  status: "active" | "revoked";
};

export type ProviderAccessLog = {
  id: string;
  grantId: string;
  action: "created" | "viewed" | "note_added" | "timeline_added" | "follow_up_added" | "revoked";
  createdAt: string;
  detail: string;
};

export type ProviderNote = {
  id: string;
  grantId: string;
  author: string;
  specialty: string;
  appointmentType: string;
  createdAt: string;
  text: string;
};

export type ProviderAccessState = {
  grants: ProviderAccessGrant[];
  logs: ProviderAccessLog[];
  notes: ProviderNote[];
};

export type CareBridgeData = {
  version: 1;
  onboardingComplete: boolean;
  profile: UserProfile;
  prepare: PrepareWorkspace;
  document: DocumentWorkspace;
  appointment: AppointmentWorkspace;
  actionItems: ActionItem[];
  recordingNotes: RecordingNote[];
  providerAccess: ProviderAccessState;
  settings: AppSettings;
  updatedAt: string;
};

export type AuthProvider = "email" | "google" | "apple" | "microsoft";

export type SignUpInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  provider?: AuthProvider;
};

export type ProviderSignInInput = {
  provider: Exclude<AuthProvider, "email" | "microsoft">;
  firstName?: string;
  lastName?: string;
  email?: string;
};
