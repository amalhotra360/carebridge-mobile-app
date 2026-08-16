import { useEffect, useRef } from "react";
import { Animated, SafeAreaView, StatusBar, StyleSheet, Text, View } from "react-native";
import { LineIcon } from "../components/LineIcon";
import { colors, radius, shadows, spacing, typography } from "../design/tokens";

const loadingSteps = [
  "Securing your workspace",
  "Preparing your private care timeline",
  "Checking your action plan"
];

export function LoadingScreen() {
  const pulse = useRef(new Animated.Value(0)).current;
  const dots = useRef([
    new Animated.Value(0.35),
    new Animated.Value(0.35),
    new Animated.Value(0.35)
  ]).current;

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 900,
          useNativeDriver: true
        })
      ])
    );

    const dotLoops = dots.map((dot, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 150),
          Animated.timing(dot, {
            toValue: 1,
            duration: 360,
            useNativeDriver: true
          }),
          Animated.timing(dot, {
            toValue: 0.35,
            duration: 360,
            useNativeDriver: true
          })
        ])
      )
    );

    pulseLoop.start();
    dotLoops.forEach((animation) => animation.start());

    return () => {
      pulseLoop.stop();
      dotLoops.forEach((animation) => animation.stop());
    };
  }, [dots, pulse]);

  const haloOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.18, 0.34]
  });
  const haloScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.96, 1.06]
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <View style={styles.root}>
        <View style={styles.brandStack}>
          <Animated.View
            style={[
              styles.halo,
              {
                opacity: haloOpacity,
                transform: [{ scale: haloScale }]
              }
            ]}
          />
          <View style={styles.brandMark}>
            <LineIcon name="shield" color={colors.actionBlue} size={29} />
          </View>
        </View>

        <Text style={styles.title}>CareBridge</Text>
        <Text style={styles.subtitle}>Preparing a secure care workspace.</Text>

        <View style={styles.card}>
          {loadingSteps.map((step) => (
            <View key={step} style={styles.stepRow}>
              <View style={styles.checkWrap}>
                <LineIcon name="check" color={colors.success} size={16} strokeWidth={2.2} />
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}

          <View style={styles.dots} accessibilityElementsHidden>
            {dots.map((dot, index) => (
              <Animated.View key={index} style={[styles.dot, { opacity: dot }]} />
            ))}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background
  },
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xxl
  },
  brandStack: {
    width: 108,
    height: 108,
    alignItems: "center",
    justifyContent: "center"
  },
  halo: {
    position: "absolute",
    width: 108,
    height: 108,
    borderRadius: radius.pill,
    backgroundColor: colors.blueWash
  },
  brandMark: {
    width: 72,
    height: 72,
    borderRadius: radius.xl,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.divider,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.card
  },
  title: {
    ...typography.screenTitle,
    color: colors.textPrimary,
    marginTop: spacing.xl
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textAlign: "center"
  },
  card: {
    width: "100%",
    maxWidth: 342,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.xl,
    gap: spacing.md,
    marginTop: spacing.xxl,
    ...shadows.soft
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  checkWrap: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    backgroundColor: colors.successWash,
    alignItems: "center",
    justifyContent: "center"
  },
  stepText: {
    ...typography.bodyStrong,
    color: colors.textPrimary,
    flex: 1
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: spacing.sm
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.accentPink
  }
});
