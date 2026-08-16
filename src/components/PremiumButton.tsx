import { Text, StyleSheet, View } from "react-native";
import { colors, radius, spacing, typography } from "../design/tokens";
import { AnimatedPressable } from "./AnimatedPressable";
import { LineIcon, type LineIconName } from "./LineIcon";

type PremiumButtonProps = {
  label: string;
  onPress?: () => void;
  icon?: LineIconName;
  variant?: "primary" | "pink" | "ghost";
  disabled?: boolean;
};

export function PremiumButton({
  label,
  onPress,
  icon,
  variant = "primary",
  disabled
}: PremiumButtonProps) {
  const isPrimary = variant === "primary";
  const isPink = variant === "pink";
  const textColor = isPrimary ? colors.white : isPink ? colors.accentRose : colors.textPrimary;
  const iconColor = isPrimary ? colors.white : isPink ? colors.accentRose : colors.actionBlue;

  return (
    <AnimatedPressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        isPrimary ? styles.primary : null,
        isPink ? styles.pink : null,
        variant === "ghost" ? styles.ghost : null
      ]}
      accessibilityLabel={label}
    >
      <View style={styles.content}>
        {icon ? <LineIcon name={icon} color={iconColor} size={20} /> : null}
        <Text style={[styles.label, { color: textColor }]}>{label}</Text>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs
  },
  label: {
    ...typography.bodyStrong
  },
  primary: {
    backgroundColor: colors.actionBlue
  },
  pink: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: "rgba(168, 95, 115, 0.22)"
  },
  ghost: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.divider
  }
});
