import { StyleSheet, Text, View } from "react-native";
import { AnimatedPressable } from "../components/AnimatedPressable";
import { IconBubble } from "../components/IconBubble";
import { LineIcon } from "../components/LineIcon";
import { ScreenShell } from "../components/ScreenShell";
import { colors, radius, shadows, spacing, typography } from "../design/tokens";
import { homeCards } from "../data/appContent";
import type { ScreenKey } from "../types/navigation";

type HomeScreenProps = {
  goTo: (screen: ScreenKey) => void;
  openActionCount: number;
  userName: string;
  preparedQuestionCount: number;
  recordingCount: number;
  hasAppointmentSummary: boolean;
};

export function HomeScreen({
  goTo,
  userName,
  openActionCount,
  preparedQuestionCount,
  recordingCount,
  hasAppointmentSummary
}: HomeScreenProps) {
  const firstName = userName.trim().split(" ")[0];

  return (
    <ScreenShell>
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <Text style={styles.brandName}>CareBridge</Text>
          <View style={styles.brandMark}>
            <LineIcon name="heart" color={colors.accentRose} size={20} strokeWidth={2.1} />
          </View>
        </View>

        <Text style={styles.title}>
          {firstName ? `Good morning, ${firstName}` : "How can we help you today?"}
        </Text>
        <Text style={styles.subtitle}>
          {firstName
            ? "Your next appointment, made clear."
            : "Prepare, remember, and follow through - all in one place."}
        </Text>
      </View>

      <AnimatedPressable
        onPress={() => goTo("journey")}
        style={styles.journeyCard}
        pressedStyle={styles.journeyCardPressed}
        accessibilityLabel="Open appointment journey"
      >
        <View style={styles.journeyTopRow}>
          <View>
            <Text style={styles.journeyEyebrow}>YOUR APPOINTMENT JOURNEY</Text>
            <Text style={styles.journeyTitle}>Before. During. After.</Text>
          </View>
          <View style={styles.journeyArrow}>
            <LineIcon name="arrow" color={colors.actionBlue} size={18} />
          </View>
        </View>
        <View style={styles.journeySteps}>
          <View style={styles.journeyStep}>
            <Text style={styles.journeyStepLabel}>Prepare</Text>
            <Text style={styles.journeyStepValue}>
              {preparedQuestionCount ? `${preparedQuestionCount} questions` : "Start here"}
            </Text>
          </View>
          <View style={styles.journeyDivider} />
          <View style={styles.journeyStep}>
            <Text style={styles.journeyStepLabel}>Capture</Text>
            <Text style={styles.journeyStepValue}>
              {recordingCount ? `${recordingCount} saved` : "With consent"}
            </Text>
          </View>
          <View style={styles.journeyDivider} />
          <View style={styles.journeyStep}>
            <Text style={styles.journeyStepLabel}>Follow up</Text>
            <Text style={styles.journeyStepValue}>
              {hasAppointmentSummary ? `${openActionCount} open` : "Build a plan"}
            </Text>
          </View>
        </View>
      </AnimatedPressable>

      <View style={styles.actionStack}>
        {homeCards.map((card, index) => (
          <AnimatedPressable
            key={card.id}
            onPress={() => goTo(card.screen)}
            style={[
              styles.actionCard,
              card.id === "recording" ? styles.actionCardPrimary : null
            ]}
            pressedStyle={styles.actionCardPressed}
            accessibilityLabel={card.title}
          >
            <View
              style={[
                styles.toolAccent,
                card.id === "recording" || index === 2 ? styles.toolAccentBlue : null
              ]}
            />
            <IconBubble
              icon={card.icon}
              tone={card.id === "recording" || index === 2 ? "blue" : "rose"}
              size={48}
            />
            <View style={styles.actionCopy}>
              <Text style={styles.cardTitle}>{card.title}</Text>
              <Text style={styles.cardSubtitle}>{card.subtitle}</Text>
            </View>
            <View style={styles.cardArrow}>
              <LineIcon name="arrow" color={colors.accentRose} size={18} />
            </View>
          </AnimatedPressable>
        ))}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  header: {
    marginTop: spacing.xxl,
    marginBottom: spacing.xxl
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.xxl
  },
  brandMark: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.roseWash,
    alignItems: "center",
    justifyContent: "center"
  },
  brandName: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "700",
    letterSpacing: 0,
    color: colors.textPrimary
  },
  title: {
    ...typography.title,
    fontFamily: "PlusJakartaSans_700Bold",
    color: colors.textPrimary,
    maxWidth: 360,
    marginBottom: spacing.md
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 17,
    lineHeight: 27,
    fontWeight: "400",
    letterSpacing: 0,
    color: colors.textSecondary
  },
  actionStack: {
    gap: spacing.md,
    marginTop: spacing.lg
  },
  journeyCard: {
    borderRadius: radius.lg,
    backgroundColor: colors.blueWash,
    borderWidth: 1,
    borderColor: "rgba(56, 103, 243, 0.2)",
    padding: spacing.lg,
    ...shadows.soft
  },
  journeyCardPressed: {
    borderColor: "rgba(56, 103, 243, 0.42)"
  },
  journeyTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.md
  },
  journeyEyebrow: {
    ...typography.label,
    color: colors.actionBlue
  },
  journeyTitle: {
    ...typography.sectionTitle,
    color: colors.textPrimary,
    marginTop: 3
  },
  journeyArrow: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center"
  },
  journeySteps: {
    marginTop: spacing.lg,
    flexDirection: "row",
    alignItems: "stretch"
  },
  journeyStep: {
    flex: 1,
    minWidth: 0
  },
  journeyStepLabel: {
    ...typography.caption,
    color: colors.textSecondary
  },
  journeyStepValue: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: "700",
    marginTop: 2
  },
  journeyDivider: {
    width: 1,
    backgroundColor: "rgba(56, 103, 243, 0.2)",
    marginHorizontal: spacing.sm
  },
  actionCard: {
    width: "100%",
    minHeight: 82,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    overflow: "hidden",
    ...shadows.soft
  },
  actionCardPrimary: {
    borderColor: "rgba(56, 103, 243, 0.18)"
  },
  actionCardPressed: {
    borderColor: "rgba(168, 95, 115, 0.3)"
  },
  toolAccent: {
    position: "absolute",
    left: 0,
    top: 18,
    bottom: 18,
    width: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.accentPink
  },
  toolAccentBlue: {
    backgroundColor: colors.actionBlue
  },
  actionCopy: {
    flex: 1
  },
  cardTitle: {
    ...typography.cardTitle,
    color: colors.textPrimary
  },
  cardSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2
  },
  cardArrow: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.roseWash,
    alignItems: "center",
    justifyContent: "center"
  }
});
