import { StyleSheet, Text, View } from "react-native";
import { AnimatedPressable } from "../components/AnimatedPressable";
import { BackButton } from "../components/BackButton";
import { IconBubble } from "../components/IconBubble";
import { LineIcon, type LineIconName } from "../components/LineIcon";
import { PremiumButton } from "../components/PremiumButton";
import { ScreenShell } from "../components/ScreenShell";
import { SoftCard } from "../components/SoftCard";
import { colors, radius, shadows, spacing, typography } from "../design/tokens";
import type { CareBridgeData } from "../types/appData";
import type { ScreenKey } from "../types/navigation";

type AppointmentJourneyScreenProps = {
  data: CareBridgeData;
  goTo: (screen: ScreenKey) => void;
};

type JourneyStep = {
  number: string;
  phase: string;
  title: string;
  detail: string;
  screen: ScreenKey;
  icon: LineIconName;
  done: boolean;
};

function pluralize(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function AppointmentJourneyScreen({ data, goTo }: AppointmentJourneyScreenProps) {
  const prepared = Boolean(data.prepare.currentConcern.trim() || data.prepare.questions.length);
  const recorded = data.recordingNotes.length > 0;
  const understood = Boolean(
    data.appointment.appointmentNotes.trim() || data.appointment.simpleExplanation.trim()
  );
  const openActions = data.actionItems.filter((item) => item.status === "open").length;
  const providerNotes = data.providerAccess.notes.length;

  const steps: JourneyStep[] = [
    {
      number: "01",
      phase: "Before",
      title: "Prepare your visit",
      detail: prepared
        ? `${pluralize(data.prepare.questions.length, "question", "questions")} saved for your care team.`
        : "Add what you want to discuss and build a focused visit brief.",
      screen: "prepare",
      icon: "clipboard",
      done: prepared
    },
    {
      number: "02",
      phase: "During",
      title: "Capture what matters",
      detail: recorded
        ? `${pluralize(data.recordingNotes.length, "encrypted recording", "encrypted recordings")} saved on this device.`
        : "With consent, securely capture the conversation in your own words.",
      screen: "recording",
      icon: "mic",
      done: recorded
    },
    {
      number: "03",
      phase: "After",
      title: "Leave with a clear plan",
      detail: understood
        ? `${pluralize(openActions, "follow-up task", "follow-up tasks")} still open.`
        : "Turn decisions and next steps into a plan you can actually follow.",
      screen: understood ? "plan" : "appointment",
      icon: "plan",
      done: understood
    }
  ];

  return (
    <ScreenShell>
      <BackButton onPress={() => goTo("home")} accessibilityLabel="Back to home" />
      <View style={styles.header}>
        <IconBubble icon="sparkle" tone="rose" size={56} />
        <Text style={styles.eyebrow}>Appointment Journey</Text>
        <Text style={styles.title}>One visit. One clear plan.</Text>
        <Text style={styles.subtitle}>
          CareBridge carries your context from the moment you prepare to the follow-up that comes next.
        </Text>
      </View>

      <SoftCard style={styles.sourceCard} tinted>
        <Text style={styles.sourceTitle}>Your story stays clear</Text>
        <View style={styles.sourceRow}>
          <View style={[styles.sourceMark, styles.sourceMarkPatient]} />
          <View style={styles.sourceCopy}>
            <Text style={styles.sourceLabel}>Patient notes</Text>
            <Text style={styles.sourceDetail}>Your concerns, timeline, and questions.</Text>
          </View>
        </View>
        <View style={styles.sourceRow}>
          <View style={[styles.sourceMark, styles.sourceMarkProvider]} />
          <View style={styles.sourceCopy}>
            <Text style={styles.sourceLabel}>Provider notes</Text>
            <Text style={styles.sourceDetail}>
              {providerNotes ? `${pluralize(providerNotes, "note", "notes")} kept separate from your record.` : "Only added when you choose to share."}
            </Text>
          </View>
        </View>
        <View style={styles.sourceRow}>
          <View style={[styles.sourceMark, styles.sourceMarkAi]} />
          <View style={styles.sourceCopy}>
            <Text style={styles.sourceLabel}>CareBridge insights</Text>
            <Text style={styles.sourceDetail}>Record-based observations, never a diagnosis.</Text>
          </View>
        </View>
      </SoftCard>

      <View style={styles.stepStack}>
        {steps.map((step) => (
          <AnimatedPressable
            key={step.number}
            onPress={() => goTo(step.screen)}
            style={styles.stepCard}
            pressedStyle={styles.stepCardPressed}
            accessibilityLabel={step.title}
          >
            <View style={styles.stepNumberWrap}>
              <Text style={styles.stepNumber}>{step.number}</Text>
              <View style={[styles.stepLine, step.number === "03" ? styles.stepLineHidden : null]} />
            </View>
            <IconBubble icon={step.icon} tone={step.done ? "success" : "blue"} size={46} />
            <View style={styles.stepCopy}>
              <Text style={styles.stepPhase}>{step.phase}</Text>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.stepDetail}>{step.detail}</Text>
            </View>
            <View style={[styles.stepStatus, step.done ? styles.stepStatusDone : null]}>
              <LineIcon name={step.done ? "check" : "arrow"} color={step.done ? colors.success : colors.actionBlue} size={18} />
            </View>
          </AnimatedPressable>
        ))}
      </View>

      <SoftCard style={styles.shareCard}>
        <View style={styles.shareIcon}>
          <LineIcon name="share" color={colors.actionBlue} size={21} />
        </View>
        <View style={styles.shareCopy}>
          <Text style={styles.shareTitle}>Share only what helps</Text>
          <Text style={styles.shareText}>Choose the context a provider can see, for the time you decide.</Text>
        </View>
        <AnimatedPressable
          onPress={() => goTo("provider")}
          style={styles.shareButton}
          accessibilityLabel="Open provider access"
        >
          <LineIcon name="arrow" color={colors.actionBlue} size={18} />
        </AnimatedPressable>
      </SoftCard>

      <PremiumButton label="Open visit brief" icon="clipboard" onPress={() => goTo("prepare")} />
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
  sourceCard: {
    gap: spacing.md,
    marginBottom: spacing.xl
  },
  sourceTitle: {
    ...typography.sectionTitle,
    color: colors.textPrimary
  },
  sourceRow: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  sourceMark: {
    width: 10,
    height: 10,
    borderRadius: radius.pill
  },
  sourceMarkPatient: {
    backgroundColor: colors.accentRose
  },
  sourceMarkProvider: {
    backgroundColor: colors.actionBlue
  },
  sourceMarkAi: {
    backgroundColor: colors.success
  },
  sourceCopy: {
    flex: 1
  },
  sourceLabel: {
    ...typography.bodyStrong,
    color: colors.textPrimary
  },
  sourceDetail: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2
  },
  stepStack: {
    gap: spacing.sm,
    marginBottom: spacing.xl
  },
  stepCard: {
    minHeight: 112,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    ...shadows.soft
  },
  stepCardPressed: {
    borderColor: "rgba(56, 103, 243, 0.28)"
  },
  stepNumberWrap: {
    width: 18,
    alignItems: "center",
    alignSelf: "stretch"
  },
  stepNumber: {
    ...typography.label,
    color: colors.textTertiary
  },
  stepLine: {
    flex: 1,
    width: 1,
    minHeight: 42,
    backgroundColor: colors.divider,
    marginTop: spacing.xs
  },
  stepLineHidden: {
    backgroundColor: "transparent"
  },
  stepCopy: {
    flex: 1,
    paddingTop: 1
  },
  stepPhase: {
    ...typography.caption,
    color: colors.accentRose
  },
  stepTitle: {
    ...typography.bodyStrong,
    color: colors.textPrimary,
    marginTop: 1
  },
  stepDetail: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 3
  },
  stepStatus: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.blueWash,
    alignItems: "center",
    justifyContent: "center"
  },
  stepStatusDone: {
    backgroundColor: colors.successWash
  },
  shareCard: {
    minHeight: 88,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.lg
  },
  shareIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.blueWash,
    alignItems: "center",
    justifyContent: "center"
  },
  shareCopy: {
    flex: 1
  },
  shareTitle: {
    ...typography.bodyStrong,
    color: colors.textPrimary
  },
  shareText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2
  },
  shareButton: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.blueWash,
    alignItems: "center",
    justifyContent: "center"
  }
});
