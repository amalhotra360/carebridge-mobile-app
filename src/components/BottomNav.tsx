import { StyleSheet, Text, View } from "react-native";
import { colors, radius, shadows, spacing, typography } from "../design/tokens";
import type { ScreenKey } from "../types/navigation";
import { AnimatedPressable } from "./AnimatedPressable";
import { LineIcon, type LineIconName } from "./LineIcon";

type NavItem = {
  key: ScreenKey;
  label: string;
  icon: LineIconName;
};

const navItems: NavItem[] = [
  { key: "home", label: "Home", icon: "home" },
  { key: "prepare", label: "Prep", icon: "clipboard" },
  { key: "recording", label: "Record", icon: "mic" },
  { key: "document", label: "Docs", icon: "file" },
  { key: "plan", label: "Plan", icon: "plan" },
  { key: "settings", label: "Settings", icon: "settings" }
];

type BottomNavProps = {
  active: ScreenKey;
  goTo: (screen: ScreenKey) => void;
};

export function BottomNav({ active, goTo }: BottomNavProps) {
  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      <View style={styles.nav}>
        {navItems.map((item) => {
          const selected = item.key === active;
          return (
            <AnimatedPressable
              key={item.key}
              onPress={() => goTo(item.key)}
              style={[styles.item, selected ? styles.itemActive : null]}
              accessibilityLabel={`${item.label} tab`}
            >
              <LineIcon
                name={item.icon}
                size={21}
                color={selected ? colors.accentRose : colors.textSecondary}
              />
              <Text style={[styles.label, selected ? styles.labelActive : null]}>
                {item.label}
              </Text>
            </AnimatedPressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg
  },
  nav: {
    width: "100%",
    maxWidth: 430,
    minHeight: 78,
    borderRadius: radius.xl,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.divider,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.sm,
    ...shadows.floating
  },
  item: {
    minWidth: 50,
    minHeight: 58,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    gap: 4
  },
  itemActive: {
    backgroundColor: colors.roseWash
  },
  label: {
    ...typography.caption,
    fontSize: 10,
    lineHeight: 14,
    color: colors.textSecondary
  },
  labelActive: {
    color: colors.textPrimary,
    fontWeight: "700"
  }
});
