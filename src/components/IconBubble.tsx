import { StyleSheet, View } from "react-native";
import { colors, radius } from "../design/tokens";
import { LineIcon, type LineIconName } from "./LineIcon";

type IconBubbleProps = {
  icon: LineIconName;
  tone?: "pink" | "blue" | "success" | "warning" | "rose";
  size?: number;
};

const toneMap = {
  pink: { background: colors.pinkWash, color: colors.accentRose },
  rose: { background: colors.roseWash, color: colors.accentRose },
  blue: { background: colors.blueWash, color: colors.actionBlue },
  success: { background: colors.successWash, color: colors.success },
  warning: { background: colors.warningWash, color: colors.warning }
};

export function IconBubble({ icon, tone = "pink", size = 54 }: IconBubbleProps) {
  const toneStyle = toneMap[tone];
  return (
    <View
      style={[
        styles.root,
        {
          width: size,
          height: size,
          borderRadius: Math.min(radius.lg, size / 2.4),
          backgroundColor: toneStyle.background
        }
      ]}
    >
      <LineIcon name={icon} color={toneStyle.color} size={Math.round(size * 0.48)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    justifyContent: "center"
  }
});
