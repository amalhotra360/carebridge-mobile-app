import { StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing, typography } from "../design/tokens";
import { LineIcon } from "./LineIcon";

type ListItemProps = {
  title: string;
  detail?: string;
  tone?: "pink" | "blue" | "success" | "warning";
};

const toneColor = {
  pink: colors.accentRose,
  blue: colors.actionBlue,
  success: colors.success,
  warning: colors.warning
};

export function ListItem({ title, detail, tone = "pink" }: ListItemProps) {
  return (
    <View style={styles.row}>
      <View style={[styles.check, { borderColor: toneColor[tone] }]}>
        <LineIcon name="check" color={toneColor[tone]} size={18} strokeWidth={1.9} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        {detail ? <Text style={styles.detail}>{detail}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "flex-start",
    paddingVertical: spacing.sm
  },
  check: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white
  },
  copy: {
    flex: 1
  },
  title: {
    ...typography.bodyStrong,
    color: colors.textPrimary
  },
  detail: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 3
  }
});
