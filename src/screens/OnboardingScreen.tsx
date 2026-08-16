import { useEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from "react-native";
import { AnimatedPressable } from "../components/AnimatedPressable";
import { FormField } from "../components/FormField";
import { IconBubble } from "../components/IconBubble";
import { PremiumButton } from "../components/PremiumButton";
import { ScreenShell } from "../components/ScreenShell";
import { SoftCard } from "../components/SoftCard";
import { colors, radius, spacing, typography } from "../design/tokens";
import type { AppSettings, UserProfile } from "../types/appData";

type OnboardingScreenProps = {
  profile: UserProfile;
  settings: AppSettings;
  onComplete: (profile: UserProfile, settings: AppSettings) => void;
};

type TextFieldConfig = {
  key: keyof UserProfile;
  label: string;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: "default" | "email-address" | "phone-pad" | "number-pad";
};

type SectionConfig = {
  title: string;
  fields: TextFieldConfig[];
};

const sections: SectionConfig[] = [
  {
    title: "Personal Information",
    fields: [
      { key: "firstName", label: "First Name" },
      { key: "lastName", label: "Last Name" },
      { key: "preferredName", label: "Preferred Name", placeholder: "Optional" },
      { key: "dateOfBirth", label: "Date of Birth", placeholder: "MM/DD/YYYY" },
      { key: "biologicalSex", label: "Biological Sex", placeholder: "Optional" },
      { key: "pronouns", label: "Preferred Pronouns", placeholder: "Optional" },
      { key: "preferredLanguage", label: "Preferred Language" }
    ]
  },
  {
    title: "Contact Information",
    fields: [
      { key: "phoneNumber", label: "Phone Number", placeholder: "Optional", keyboardType: "phone-pad" },
      { key: "countryRegion", label: "Country/Region" },
      { key: "timeZone", label: "Time Zone" }
    ]
  },
  {
    title: "Emergency Contact",
    fields: [
      { key: "emergencyContactFullName", label: "Full Name", placeholder: "Optional" },
      { key: "emergencyContactRelationship", label: "Relationship", placeholder: "Optional" },
      { key: "emergencyContactPhone", label: "Phone Number", placeholder: "Optional", keyboardType: "phone-pad" }
    ]
  },
  {
    title: "Medical Background",
    fields: [
      { key: "height", label: "Height" },
      { key: "weight", label: "Weight" },
      { key: "bloodType", label: "Blood Type", placeholder: "Optional" },
      { key: "allergies", label: "Known Allergies", multiline: true },
      { key: "medications", label: "Current Medications", multiline: true },
      { key: "chronicMedicalConditions", label: "Chronic Medical Conditions", multiline: true },
      { key: "previousSurgeries", label: "Previous Surgeries", multiline: true },
      { key: "significantPastIllnesses", label: "Significant Past Illnesses", multiline: true },
      { key: "familyMedicalHistory", label: "Family Medical History", placeholder: "Optional", multiline: true }
    ]
  },
  {
    title: "Lifestyle Information",
    fields: [
      { key: "smokingStatus", label: "Smoking Status" },
      { key: "alcoholUse", label: "Alcohol Use" },
      { key: "physicalActivityLevel", label: "Physical Activity Level" }
    ]
  },
  {
    title: "Healthcare Information",
    fields: [
      { key: "primaryCarePhysician", label: "Primary Care Physician" },
      { key: "preferredPharmacy", label: "Preferred Pharmacy" },
      { key: "healthInsuranceProvider", label: "Health Insurance Provider", placeholder: "Optional" }
    ]
  },
];

function trimProfile(profile: UserProfile): UserProfile {
  const firstName = profile.firstName.trim() || profile.name.trim();
  const lastName = profile.lastName.trim();
  const preferredName = profile.preferredName.trim();
  const displayName = preferredName || firstName;
  const emergencyContact =
    profile.emergencyContact.trim() ||
    [profile.emergencyContactFullName.trim(), profile.emergencyContactPhone.trim()]
      .filter(Boolean)
      .join(" | ");

  return {
    ...profile,
    name: displayName,
    firstName,
    lastName,
    preferredName,
    dateOfBirth: profile.dateOfBirth.trim(),
    biologicalSex: profile.biologicalSex.trim(),
    pronouns: profile.pronouns.trim(),
    preferredLanguage: profile.preferredLanguage.trim() || "English",
    phoneNumber: profile.phoneNumber.trim(),
    countryRegion: profile.countryRegion.trim() || "United States",
    timeZone: profile.timeZone.trim() || "America/Los_Angeles",
    emergencyContact,
    emergencyContactFullName: profile.emergencyContactFullName.trim(),
    emergencyContactRelationship: profile.emergencyContactRelationship.trim(),
    emergencyContactPhone: profile.emergencyContactPhone.trim(),
    caregiverAccessPreference: profile.caregiverAccessPreference.trim(),
    height: profile.height.trim(),
    bloodType: profile.bloodType.trim(),
    existingMedicalConditions:
      profile.existingMedicalConditions.trim() || profile.chronicMedicalConditions.trim(),
    chronicMedicalConditions: profile.chronicMedicalConditions.trim(),
    previousSurgeries: profile.previousSurgeries.trim(),
    significantPastIllnesses: profile.significantPastIllnesses.trim(),
    familyMedicalHistory: profile.familyMedicalHistory.trim(),
    smokingStatus: profile.smokingStatus.trim(),
    alcoholUse: profile.alcoholUse.trim(),
    physicalActivityLevel: profile.physicalActivityLevel.trim(),
    primaryCarePhysician: profile.primaryCarePhysician.trim(),
    preferredPharmacy: profile.preferredPharmacy.trim(),
    healthInsuranceProvider: profile.healthInsuranceProvider.trim(),
    age: profile.age.trim(),
    weight: profile.weight.trim(),
    medications: profile.medications.trim(),
    allergies: profile.allergies.trim(),
    priorMedicalConcerns: profile.priorMedicalConcerns.trim(),
    ongoingMedicalConcerns: profile.ongoingMedicalConcerns.trim()
  };
}

function ToggleRow({
  label,
  detail,
  value,
  onChange
}: {
  label: string;
  detail?: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleCopy}>
        <Text style={styles.toggleLabel}>{label}</Text>
        {detail ? <Text style={styles.toggleDetail}>{detail}</Text> : null}
      </View>
      <AnimatedPressable
        onPress={() => onChange(!value)}
        style={[styles.switchTrack, value ? styles.switchTrackOn : null]}
        accessibilityLabel={`${label} ${value ? "on" : "off"}`}
      >
        <View style={[styles.switchThumb, value ? styles.switchThumbOn : null]} />
      </AnimatedPressable>
    </View>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  if (!value.trim()) return null;
  return (
    <View style={styles.summaryItem}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

export function OnboardingScreen({ profile, settings, onComplete }: OnboardingScreenProps) {
  const [draft, setDraft] = useState(profile);
  const [settingsDraft, setSettingsDraft] = useState(settings);
  const [mode, setMode] = useState<"form" | "summary">("form");

  useEffect(() => {
    setDraft(profile);
    setSettingsDraft(settings);
  }, [profile, settings]);

  const normalizedDraft = useMemo(() => trimProfile(draft), [draft]);

  const updateDraft = (key: keyof UserProfile, value: string | boolean) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const updateSetting = (key: keyof AppSettings, value: boolean) => {
    setSettingsDraft((current) => ({ ...current, [key]: value }));
  };

  const completeOnboarding = () => {
    onComplete(normalizedDraft, settingsDraft);
  };

  if (mode === "summary") {
    return (
      <ScreenShell>
        <View style={styles.header}>
          <IconBubble icon="check" tone="blue" size={56} />
          <Text style={styles.eyebrow}>Review</Text>
          <Text style={styles.title}>Welcome, {normalizedDraft.name || "there"}!</Text>
          <Text style={styles.subtitle}>
            Your health profile is ready. Let's make healthcare easier to understand.
          </Text>
        </View>

        <SoftCard style={styles.formCard}>
          <Text style={styles.sectionTitle}>Account</Text>
          <SummaryItem label="First name" value={normalizedDraft.firstName} />
          <SummaryItem label="Last name" value={normalizedDraft.lastName} />
          <SummaryItem label="Preferred name" value={normalizedDraft.preferredName} />
          <SummaryItem label="Email" value={normalizedDraft.email} />
          <SummaryItem label="Date of birth" value={normalizedDraft.dateOfBirth} />
        </SoftCard>

        <SoftCard style={styles.formCard}>
          <Text style={styles.sectionTitle}>Health Summary</Text>
          <SummaryItem label="Allergies" value={normalizedDraft.allergies} />
          <SummaryItem label="Medications" value={normalizedDraft.medications} />
          <SummaryItem
            label="Chronic conditions"
            value={normalizedDraft.chronicMedicalConditions}
          />
          <SummaryItem label="Previous surgeries" value={normalizedDraft.previousSurgeries} />
          <SummaryItem label="Primary care physician" value={normalizedDraft.primaryCarePhysician} />
          {!normalizedDraft.allergies &&
          !normalizedDraft.medications &&
          !normalizedDraft.chronicMedicalConditions &&
          !normalizedDraft.previousSurgeries &&
          !normalizedDraft.primaryCarePhysician ? (
            <Text style={styles.emptySummary}>No optional medical details added yet.</Text>
          ) : null}
        </SoftCard>

        <SoftCard style={styles.formCard}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <Text style={styles.summaryValue}>
            {settingsDraft.appointmentReminders ? "Appointment reminders on" : "Appointment reminders off"}
          </Text>
          <Text style={styles.summaryValue}>
            {settingsDraft.medicationReminders ? "Medication reminders on" : "Medication reminders off"}
          </Text>
          <Text style={styles.summaryValue}>
            {settingsDraft.followUpReminders ? "Follow-up reminders on" : "Follow-up reminders off"}
          </Text>
        </SoftCard>

        <View style={styles.buttonStack}>
          <PremiumButton label="Continue to Home" icon="check" onPress={completeOnboarding} />
          <PremiumButton label="Edit information" variant="ghost" onPress={() => setMode("form")} />
        </View>
      </ScreenShell>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.keyboard}
    >
      <ScreenShell>
        <View style={styles.header}>
          <IconBubble icon="shield" tone="blue" size={56} />
          <Text style={styles.eyebrow}>Step 2: Tell Us About Yourself</Text>
          <Text style={styles.title}>Let's personalize your healthcare experience.</Text>
          <Text style={styles.subtitle}>
            This information helps us provide more relevant appointment preparation and organize
            your health history. You can update or skip most of these at any time.
          </Text>
        </View>

        {sections.map((section) => (
          <SoftCard key={section.title} style={styles.formCard}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.fields.map((field) => (
              <FormField
                key={field.key}
                keyboardType={field.keyboardType}
                label={field.label}
                multiline={field.multiline}
                onChangeText={(value) => updateDraft(field.key, value)}
                placeholder={field.placeholder}
                value={String(draft[field.key] ?? "")}
              />
            ))}
            {section.title === "Accessibility Preferences" ? (
              <>
                <ToggleRow
                  label="Larger Text"
                  value={draft.largerText}
                  onChange={(value) => updateDraft("largerText", value)}
                />
                <ToggleRow
                  label="Voice Guidance"
                  value={draft.voiceGuidance}
                  onChange={(value) => updateDraft("voiceGuidance", value)}
                />
                <ToggleRow
                  label="High Contrast Mode"
                  value={draft.highContrastMode}
                  onChange={(value) => updateDraft("highContrastMode", value)}
                />
              </>
            ) : null}
          </SoftCard>
        ))}

        <SoftCard style={styles.formCard}>
          <Text style={styles.sectionTitle}>Privacy & Permissions</Text>
          <ToggleRow
            label="Receive appointment reminders"
            value={settingsDraft.appointmentReminders}
            onChange={(value) => updateSetting("appointmentReminders", value)}
          />
          <ToggleRow
            label="Receive medication reminders"
            value={settingsDraft.medicationReminders}
            onChange={(value) => updateSetting("medicationReminders", value)}
          />
          <ToggleRow
            label="Receive follow-up reminders"
            value={settingsDraft.followUpReminders}
            onChange={(value) => updateSetting("followUpReminders", value)}
          />
          <ToggleRow
            label="Store medical documents securely"
            detail="Encrypted local vault storage is enabled by default."
            value={settingsDraft.storeMedicalDocumentsSecurely}
            onChange={(value) => updateSetting("storeMedicalDocumentsSecurely", value)}
          />
          <ToggleRow
            label="Share information with a caregiver"
            detail="Optional. You stay in control of what is shared."
            value={draft.canShareWithCaregiver}
            onChange={(value) => updateDraft("canShareWithCaregiver", value)}
          />
        </SoftCard>

        <View style={styles.buttonStack}>
          <PremiumButton label="Review information" icon="check" onPress={() => setMode("summary")} />
          <PremiumButton label="Skip optional details" variant="ghost" onPress={() => setMode("summary")} />
        </View>
      </ScreenShell>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
    backgroundColor: colors.background
  },
  header: {
    gap: spacing.sm,
    marginTop: spacing.md,
    marginBottom: spacing.lg
  },
  eyebrow: {
    ...typography.bodyStrong,
    color: colors.accentRose
  },
  title: {
    ...typography.screenTitle,
    color: colors.textPrimary
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary
  },
  formCard: {
    gap: spacing.md,
    marginBottom: spacing.lg
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.textPrimary
  },
  toggleRow: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  },
  toggleCopy: {
    flex: 1
  },
  toggleLabel: {
    ...typography.bodyStrong,
    color: colors.textPrimary
  },
  toggleDetail: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 3
  },
  switchTrack: {
    width: 52,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: 3,
    justifyContent: "center"
  },
  switchTrackOn: {
    backgroundColor: colors.blueWash,
    borderColor: "rgba(56, 103, 243, 0.2)"
  },
  switchThumb: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.textTertiary
  },
  switchThumbOn: {
    marginLeft: 20,
    backgroundColor: colors.actionBlue
  },
  summaryItem: {
    gap: 3
  },
  summaryLabel: {
    ...typography.label,
    color: colors.textTertiary,
    textTransform: "uppercase"
  },
  summaryValue: {
    ...typography.body,
    color: colors.textPrimary
  },
  emptySummary: {
    ...typography.body,
    color: colors.textSecondary
  },
  buttonStack: {
    gap: spacing.md,
    marginBottom: spacing.xxl
  }
});
