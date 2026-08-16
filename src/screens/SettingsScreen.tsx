import { StyleSheet, Text, View } from "react-native";
import { AnimatedPressable } from "../components/AnimatedPressable";
import { BackButton } from "../components/BackButton";
import { IconBubble } from "../components/IconBubble";
import { LineIcon } from "../components/LineIcon";
import { PremiumButton } from "../components/PremiumButton";
import { ScreenShell } from "../components/ScreenShell";
import { SoftCard } from "../components/SoftCard";
import { colors, radius, spacing, typography } from "../design/tokens";
import type { AppSettings, UserProfile } from "../types/appData";
import type { ScreenKey } from "../types/navigation";

type SettingsScreenProps = {
  profile: UserProfile;
  settings: AppSettings;
  goTo: (screen: ScreenKey) => void;
  onLogout: () => void;
  onSaveSettings: (settings: AppSettings) => void;
};

type SettingToggleProps = {
  label: string;
  detail: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
};

function SettingToggle({ label, detail, value, onValueChange }: SettingToggleProps) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingCopy}>
        <Text style={styles.settingLabel}>{label}</Text>
        <Text style={styles.settingDetail}>{detail}</Text>
      </View>
      <AnimatedPressable
        onPress={() => onValueChange(!value)}
        style={[styles.switchTrack, value ? styles.switchTrackOn : null]}
        accessibilityLabel={`${label} ${value ? "on" : "off"}`}
      >
        <View style={[styles.switchThumb, value ? styles.switchThumbOn : null]} />
      </AnimatedPressable>
    </View>
  );
}

export function SettingsScreen({
  profile,
  settings,
  goTo,
  onLogout,
  onSaveSettings
}: SettingsScreenProps) {
  const displayName = profile.preferredName || profile.name || profile.firstName || "CareBridge user";

  const updateSetting = (key: keyof AppSettings, value: boolean) => {
    onSaveSettings({
      ...settings,
      [key]: value
    });
  };

  return (
    <ScreenShell>
      <BackButton onPress={() => goTo("home")} accessibilityLabel="Back to home" />
      <View style={styles.header}>
        <IconBubble icon="settings" tone="blue" size={56} />
        <Text style={styles.eyebrow}>Settings</Text>
        <Text style={styles.title}>Manage your app</Text>
      </View>

      <SoftCard style={styles.card}>
        <View style={styles.accountRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{displayName.charAt(0).toUpperCase() || "C"}</Text>
          </View>
          <View style={styles.accountCopy}>
            <Text style={styles.accountName}>{displayName}</Text>
            <Text style={styles.accountEmail}>{profile.email}</Text>
          </View>
        </View>
        <PremiumButton
          label="Edit personal info"
          icon="heart"
          variant="pink"
          onPress={() => goTo("profile")}
        />
      </SoftCard>

      <SoftCard style={styles.card}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <SettingToggle
          label="Appointment reminders"
          detail="Reminders for upcoming visits."
          value={settings.appointmentReminders}
          onValueChange={(value) => updateSetting("appointmentReminders", value)}
        />
        <SettingToggle
          label="Medication reminders"
          detail="Reminders for medication-related tasks."
          value={settings.medicationReminders}
          onValueChange={(value) => updateSetting("medicationReminders", value)}
        />
        <SettingToggle
          label="Follow-up reminders"
          detail="Reminders for post-visit tasks."
          value={settings.followUpReminders}
          onValueChange={(value) => updateSetting("followUpReminders", value)}
        />
        <SettingToggle
          label="Recording consent reminder"
          detail="Show recording consent guidance."
          value={settings.recordingConsentReminder}
          onValueChange={(value) => updateSetting("recordingConsentReminder", value)}
        />
      </SoftCard>

      <SoftCard style={styles.card}>
        <Text style={styles.sectionTitle}>Privacy & Security</Text>
        <SettingToggle
          label="Privacy lock"
          detail="Require login before opening saved data."
          value={settings.privacyLock}
          onValueChange={(value) => updateSetting("privacyLock", value)}
        />
        <SettingToggle
          label="Store medical documents"
          detail="Keep uploaded documents in the encrypted vault."
          value={settings.storeMedicalDocumentsSecurely}
          onValueChange={(value) => updateSetting("storeMedicalDocumentsSecurely", value)}
        />
        <SettingToggle
          label="Share analytics"
          detail="Keep off to avoid sharing usage data."
          value={settings.analyticsSharing}
          onValueChange={(value) => updateSetting("analyticsSharing", value)}
        />
        <View style={styles.infoRow}>
          <LineIcon name="lock" color={colors.actionBlue} size={20} />
          <Text style={styles.infoText}>Health data is saved in an encrypted local vault.</Text>
        </View>
        <AnimatedPressable
          onPress={() => goTo("provider")}
          style={styles.providerAccessRow}
          accessibilityLabel="Manage provider access"
        >
          <View style={styles.providerAccessIcon}>
            <LineIcon name="share" color={colors.actionBlue} size={20} />
          </View>
          <View style={styles.providerAccessCopy}>
            <Text style={styles.settingLabel}>Provider access</Text>
            <Text style={styles.settingDetail}>Share selected information for a limited time.</Text>
          </View>
          <LineIcon name="arrow" color={colors.textSecondary} size={18} />
        </AnimatedPressable>
      </SoftCard>

      <SoftCard style={styles.card}>
        <Text style={styles.sectionTitle}>Data</Text>
        <View style={styles.infoRow}>
          <LineIcon name="file" color={colors.accentRose} size={20} />
          <Text style={styles.infoText}>Export and cloud sync can be added when a backend is connected.</Text>
        </View>
      </SoftCard>

      <SoftCard style={styles.card}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.infoRow}>
          <LineIcon name="heart" color={colors.accentRose} size={20} />
          <Text style={styles.infoText}>CareBridge 0.1.0</Text>
        </View>
        <PremiumButton label="Log out" variant="ghost" onPress={onLogout} />
      </SoftCard>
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
  card: {
    gap: spacing.md,
    marginBottom: spacing.lg
  },
  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: colors.roseWash,
    alignItems: "center",
    justifyContent: "center"
  },
  avatarText: {
    ...typography.sectionTitle,
    color: colors.accentRose
  },
  accountCopy: {
    flex: 1
  },
  accountName: {
    ...typography.cardTitle,
    color: colors.textPrimary
  },
  accountEmail: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.textPrimary
  },
  settingRow: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  },
  settingCopy: {
    flex: 1
  },
  settingLabel: {
    ...typography.bodyStrong,
    color: colors.textPrimary
  },
  settingDetail: {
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
  infoRow: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  infoText: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1
  },
  providerAccessRow: {
    minHeight: 66,
    borderRadius: radius.md,
    backgroundColor: colors.blueWash,
    borderWidth: 1,
    borderColor: "rgba(56, 103, 243, 0.16)",
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  providerAccessIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card
  },
  providerAccessCopy: {
    flex: 1
  }
});
