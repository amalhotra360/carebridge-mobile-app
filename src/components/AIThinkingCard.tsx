import { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { colors, radius, shadows, spacing, typography } from "../design/tokens";
import { LineIcon } from "./LineIcon";

type AIThinkingCardProps = {
  message: string;
};

export function AIThinkingCard({ message }: AIThinkingCardProps) {
  const dots = useRef([
    new Animated.Value(0.28),
    new Animated.Value(0.28),
    new Animated.Value(0.28)
  ]).current;

  useEffect(() => {
    const animations = dots.map((dot, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 180),
          Animated.timing(dot, {
            toValue: 1,
            duration: 420,
            useNativeDriver: true
          }),
          Animated.timing(dot, {
            toValue: 0.28,
            duration: 420,
            useNativeDriver: true
          })
        ])
      )
    );
    animations.forEach((animation) => animation.start());
    return () => animations.forEach((animation) => animation.stop());
  }, [dots]);

  return (
    <View style={styles.card} accessibilityLiveRegion="polite">
      <View style={styles.iconWrap}>
        <LineIcon name="sparkle" color={colors.accentRose} size={22} />
      </View>
      <Text style={styles.message}>{message}</Text>
      <View style={styles.dots} accessibilityElementsHidden>
        {dots.map((dot, index) => (
          <Animated.View key={index} style={[styles.dot, { opacity: dot }]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 78,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.divider,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    ...shadows.soft
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.roseWash,
    alignItems: "center",
    justifyContent: "center"
  },
  message: {
    ...typography.bodyStrong,
    color: colors.textPrimary,
    flex: 1
  },
  dots: {
    flexDirection: "row",
    gap: 5
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.accentPink
  }
});
