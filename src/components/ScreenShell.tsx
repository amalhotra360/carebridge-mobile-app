import type { ReactNode } from "react";
import { SafeAreaView, ScrollView, StyleSheet, View } from "react-native";
import { colors, screen } from "../design/tokens";

type ScreenShellProps = {
  children: ReactNode;
  footer?: ReactNode;
};

export function ScreenShell({ children, footer }: ScreenShellProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.root}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          bounces
        >
          {children}
        </ScrollView>
        {footer}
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
    backgroundColor: colors.background
  },
  content: {
    width: "100%",
    maxWidth: screen.maxContentWidth,
    alignSelf: "center",
    paddingHorizontal: screen.horizontalPadding,
    paddingTop: 12,
    paddingBottom: 118
  }
});
