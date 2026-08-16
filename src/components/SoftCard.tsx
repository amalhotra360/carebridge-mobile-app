import type { ReactNode } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { colors, radius, shadows, spacing } from "../design/tokens";

type SoftCardProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  tinted?: boolean;
  floating?: boolean;
};

export function SoftCard({ children, style, tinted, floating }: SoftCardProps) {
  return (
    <View
      style={[
        styles.card,
        tinted ? styles.tinted : null,
        floating ? styles.floating : shadows.card,
        style
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.xl
  },
  tinted: {
    backgroundColor: colors.blushSurface,
    borderColor: "rgba(168, 95, 115, 0.14)"
  },
  floating: {
    ...shadows.floating,
    backgroundColor: colors.glass
  }
});
