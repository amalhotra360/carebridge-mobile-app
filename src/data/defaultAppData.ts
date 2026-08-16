import type { AppSettings, CareBridgeData, UserProfile } from "../types/appData";
import type { MedicalTimelineCategory, TimelineItem } from "../types/health";

export const defaultSettings: AppSettings = {
  appointmentReminders: true,
  medicationReminders: false,
  followUpReminders: true,
  recordingConsentReminder: true,
  privacyLock: true,
  storeMedicalDocumentsSecurely: true,
  analyticsSharing: false
};

export function createEmptyProfile(email = ""): UserProfile {
  return {
    name: "",
    firstName: "",
    lastName: "",
    preferredName: "",
    email,
    dateOfBirth: "",
    biologicalSex: "",
    pronouns: "",
    preferredLanguage: "English",
    phoneNumber: "",
    countryRegion: "United States",
    timeZone: "America/Los_Angeles",
    emergencyContact: "",
    emergencyContactFullName: "",
    emergencyContactRelationship: "",
    emergencyContactPhone: "",
    caregiverAccessPreference: "",
    height: "",
    bloodType: "",
    existingMedicalConditions: "",
    chronicMedicalConditions: "",
    previousSurgeries: "",
    significantPastIllnesses: "",
    familyMedicalHistory: "",
    smokingStatus: "",
    alcoholUse: "",
    physicalActivityLevel: "",
    primaryCarePhysician: "",
    preferredPharmacy: "",
    healthInsuranceProvider: "",
    largerText: false,
    voiceGuidance: false,
    highContrastMode: false,
    canShareWithCaregiver: false,
    age: "",
    weight: "",
    medications: "",
    allergies: "",
    priorMedicalConcerns: "",
    ongoingMedicalConcerns: ""
  };
}

function makeTimelineEvent(
  title: string,
  notes: string,
  category: MedicalTimelineCategory
): TimelineItem {
  const createdAt = new Date().toISOString();
  return {
    id: `timeline-${Date.now()}-${Math.round(Math.random() * 10000)}`,
    title,
    date: "Not sure",
    category,
    notes,
    sortDate: createdAt,
    createdAt
  };
}

export function createInitialCareBridgeData(profile: UserProfile): CareBridgeData {
  const normalizedProfile = {
    ...createEmptyProfile(profile.email),
    ...profile
  };
  const ongoingConcerns = normalizedProfile.ongoingMedicalConcerns.trim();
  const priorConcerns = normalizedProfile.priorMedicalConcerns.trim();
  const existingConditions = normalizedProfile.existingMedicalConditions.trim();
  const chronicConditions = normalizedProfile.chronicMedicalConditions.trim();
  const previousSurgeries = normalizedProfile.previousSurgeries.trim();
  const pastIllnesses = normalizedProfile.significantPastIllnesses.trim();
  const familyHistory = normalizedProfile.familyMedicalHistory.trim();
  const allergies = normalizedProfile.allergies.trim();
  const medications = normalizedProfile.medications.trim();
  const timeline: TimelineItem[] = [];

  if (ongoingConcerns) {
    timeline.push(makeTimelineEvent("Ongoing medical concern", ongoingConcerns, "symptom"));
  }

  if (existingConditions) {
    timeline.push(makeTimelineEvent("Existing medical conditions", existingConditions, "diagnosis"));
  }

  if (chronicConditions) {
    timeline.push(makeTimelineEvent("Chronic medical conditions", chronicConditions, "diagnosis"));
  }

  if (previousSurgeries) {
    timeline.push(makeTimelineEvent("Previous surgeries", previousSurgeries, "surgery"));
  }

  if (pastIllnesses) {
    timeline.push(makeTimelineEvent("Significant past illnesses", pastIllnesses, "other"));
  }

  if (familyHistory) {
    timeline.push(makeTimelineEvent("Family medical history", familyHistory, "family"));
  }

  if (medications) {
    timeline.push(makeTimelineEvent("Current medications", medications, "medication"));
  }

  if (allergies) {
    timeline.push(makeTimelineEvent("Allergies", allergies, "allergy"));
  }

  if (priorConcerns) {
    timeline.push(makeTimelineEvent("Prior medical history", priorConcerns, "other"));
  }

  return {
    version: 1,
    onboardingComplete: false,
    profile: normalizedProfile,
    prepare: {
      currentConcern: ongoingConcerns || existingConditions || chronicConditions,
      timeline,
      questions: [
        "What should I focus on during this appointment?",
        "What symptoms or changes should I watch for?",
        "What are the next steps after today?"
      ],
      notes: ""
    },
    document: {
      title: "",
      type: "",
      documentText: "",
      summary: "",
      importantItems: []
    },
    appointment: {
      appointmentNotes: "",
      simpleExplanation: "",
      decisions: [],
      checklist: []
    },
    actionItems: [],
    recordingNotes: [],
    providerAccess: {
      grants: [],
      logs: [],
      notes: []
    },
    settings: defaultSettings,
    updatedAt: new Date().toISOString()
  };
}
