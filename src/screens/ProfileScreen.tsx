import { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { AnimatedPressable } from "../components/AnimatedPressable";
import { BackButton } from "../components/BackButton";
import { FormField } from "../components/FormField";
import { IconBubble } from "../components/IconBubble";
import { PremiumButton } from "../components/PremiumButton";
import { ScreenShell } from "../components/ScreenShell";
import { SoftCard } from "../components/SoftCard";
import { colors, radius, spacing, typography } from "../design/tokens";
import type { UserProfile } from "../types/appData";
import type { ScreenKey } from "../types/navigation";

type ProfileScreenProps = {
  profile: UserProfile;
  goTo: (screen: ScreenKey) => void;
  onLogout: () => void;
  onSave: (profile: UserProfile) => void;
};

type TextFieldConfig = {
  key: keyof UserProfile;
  label: string;
  multiline?: boolean;
  keyboardType?: "default" | "phone-pad" | "number-pad";
};

const sections: Array<{ title: string; fields: TextFieldConfig[] }> = [
  {
    title: "Personal Information",
    fields: [
      { key: "firstName", label: "First Name" },
      { key: "lastName", label: "Last Name" },
      { key: "preferredName", label: "Preferred Name" },
      { key: "dateOfBirth", label: "Date of Birth" },
      { key: "biologicalSex", label: "Biological Sex" },
      { key: "pronouns", label: "Preferred Pronouns" },
      { key: "preferredLanguage", label: "Preferred Language" }
    ]
  },
  {
    title: "Contact Information",
    fields: [
      { key: "phoneNumber", label: "Phone Number", keyboardType: "phone-pad" },
      { key: "countryRegion", label: "Country/Region" },
      { key: "timeZone", label: "Time Zone" }
    ]
  },
  {
    title: "Emergency Contact",
    fields: [
      { key: "emergencyContactFullName", label: "Full Name" },
      { key: "emergencyContactRelationship", label: "Relationship" },
      { key: "emergencyContactPhone", label: "Phone Number", keyboardType: "phone-pad" }
    ]
  },
  {
    title: "Medical Background",
    fields: [
      { key: "height", label: "Height" },
      { key: "weight", label: "Weight" },
      { key: "bloodType", label: "Blood Type" },
      { key: "allergies", label: "Known Allergies", multiline: true },
      { key: "medications", label: "Current Medications", multiline: true },
      { key: "chronicMedicalConditions", label: "Chronic Medical Conditions", multiline: true },
      { key: "previousSurgeries", label: "Previous Surgeries", multiline: true },
      { key: "significantPastIllnesses", label: "Significant Past Illnesses", multiline: true },
      { key: "familyMedicalHistory", label: "Family Medical History", multiline: true }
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
      { key: "healthInsuranceProvider", label: "Health Insurance Provider" }
    ]
  },
];

function cleanProfile(profile: UserProfile): UserProfile {
  const firstName = profile.firstName.trim() || profile.name.trim();
  const lastName = profile.lastName.trim();
  const preferredName = profile.preferredName.trim();
  const name = preferredName || firstName;

  return {
    ...profile,
    name,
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
    emergencyContactFullName: profile.emergencyContactFullName.trim(),
    emergencyContactRelationship: profile.emergencyContactRelationship.trim(),
    emergencyContactPhone: profile.emergencyContactPhone.trim(),
    emergencyContact: [
      profile.emergencyContactFullName.trim(),
      profile.emergencyContactPhone.trim()
    ]
      .filter(Boolean)
      .join(" | "),
    caregiverAccessPreference: profile.caregiverAccessPreference.trim(),
    height: profile.height.trim(),
    weight: profile.weight.trim(),
    bloodType: profile.bloodType.trim(),
    allergies: profile.allergies.trim(),
    medications: profile.medications.trim(),
    chronicMedicalConditions: profile.chronicMedicalConditions.trim(),
    existingMedicalConditions:
      profile.existingMedicalConditions.trim() || profile.chronicMedicalConditions.trim(),
    previousSurgeries: profile.previousSurgeries.trim(),
    significantPastIllnesses: profile.significantPastIllnesses.trim(),
    familyMedicalHistory: profile.familyMedicalHistory.trim(),
    smokingStatus: profile.smokingStatus.trim(),
    alcoholUse: profile.alcoholUse.trim(),
    physicalActivityLevel: profile.physicalActivityLevel.trim(),
    primaryCarePhysician: profile.primaryCarePhysician.trim(),
    preferredPharmacy: profile.preferredPharmacy.trim(),
    healthInsuranceProvider: profile.healthInsuranceProvider.trim(),
    priorMedicalConcerns: profile.priorMedicalConcerns.trim(),
    ongoingMedicalConcerns: profile.ongoingMedicalConcerns.trim()
  };
}

function ToggleRow({
  label,
  value,
  onChange
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.toggleRow}>
      <Text style={styles.toggleLabel}>{label}</Text>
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

export function ProfileScreen({ profile, goTo, onLogout, onSave }: ProfileScreenProps) {
  const [draft, setDraft] = useState(profile);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const cleanedDraft = useMemo(() => cleanProfile(draft), [draft]);

  const updateDraft = (key: keyof UserProfile, value: string | boolean) => {
    setSaved(false);
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const saveProfile = () => {
    onSave(cleanedDraft);
    setSaved(true);
  };

  return (
    <ScreenShell>
      <BackButton onPress={() => goTo("settings")} accessibilityLabel="Back to settings" />
      <View style={styles.header}>
        <IconBubble icon="heart" tone="rose" size={56} />
        <Text style={styles.eyebrow}>Personal Info</Text>
        <Text style={styles.title}>Edit personal info</Text>
        <Text style={styles.subtitle}>{profile.email}</Text>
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
              <ToggleRow
                label="Share information with caregiver"
                value={draft.canShareWithCaregiver}
                onChange={(value) => updateDraft("canShareWithCaregiver", value)}
              />
            </>
          ) : null}
        </SoftCard>
      ))}

      <View style={styles.buttonStack}>
        <PremiumButton label="Save profile" icon="check" onPress={saveProfile} />
        <PremiumButton label="Log out" variant="ghost" onPress={onLogout} />
        {saved ? <Text style={styles.savedText}>Saved securely.</Text> : null}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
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
  toggleLabel: {
    ...typography.bodyStrong,
    color: colors.textPrimary,
    flex: 1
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
  buttonStack: {
    gap: spacing.md,
    marginBottom: spacing.xxl
  },
  savedText: {
    ...typography.caption,
    color: colors.success,
    textAlign: "center"
  }
});
