import { StyleSheet, Text, View } from "react-native";
import { colors, radius, shadows, spacing } from "../design/tokens";
import { AnimatedPressable } from "./AnimatedPressable";
import { LineIcon } from "./LineIcon";

type BackButtonProps = {
  onPress: () => void;
  accessibilityLabel?: string;
};

export function BackButton({ onPress, accessibilityLabel = "Go back" }: BackButtonProps) {
  return (
    <View style={styles.wrap}>
      <AnimatedPressable
        onPress={onPress}
        style={styles.button}
        accessibilityLabel={accessibilityLabel}
      >
        <LineIcon name="arrowBack" color={colors.actionBlue} size={20} />
        <Text style={styles.label}>Back</Text>
      </AnimatedPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: "flex-start",
    marginTop: spacing.xs,
    marginBottom: spacing.md
  },
  button: {
    minWidth: 86,
    minHeight: 44,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.blueWash,
    borderWidth: 1,
    borderColor: "rgba(56, 103, 243, 0.24)",
    ...shadows.soft
  },
  label: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "700",
    letterSpacing: 0,
    color: colors.actionBlue
  }
});
