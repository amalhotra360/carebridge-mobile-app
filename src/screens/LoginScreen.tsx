import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View
} from "react-native";
import { AnimatedPressable } from "../components/AnimatedPressable";
import { FormField } from "../components/FormField";
import { LineIcon } from "../components/LineIcon";
import { PremiumButton } from "../components/PremiumButton";
import { ScreenShell } from "../components/ScreenShell";
import { SoftCard } from "../components/SoftCard";
import { colors, radius, shadows, spacing, typography } from "../design/tokens";
import type { AuthProvider, SignUpInput } from "../types/appData";

type LoginScreenProps = {
  authError?: string | null;
  hasAccount: boolean;
  isWorking?: boolean;
  savedEmail?: string;
  onLogin: (email: string, password: string) => Promise<void>;
  onSignUp: (input: SignUpInput) => Promise<void>;
  onProviderAuth: (
    provider: Exclude<AuthProvider, "email" | "microsoft">,
    input: { mode: "signup" | "login"; firstName?: string; lastName?: string; email?: string }
  ) => Promise<void>;
  onForgotPassword: (email: string) => void;
};

type AuthMode = "welcome" | "signup" | "login";

type ProviderButtonProps = {
  label: string;
  mark: string;
  onPress: () => void;
  disabled?: boolean;
};

function ProviderButton({ label, mark, onPress, disabled }: ProviderButtonProps) {
  return (
    <AnimatedPressable
      disabled={disabled}
      onPress={onPress}
      style={styles.providerButton}
      accessibilityLabel={label}
    >
      <View style={styles.providerMark}>
        <Text style={styles.providerMarkText}>{mark}</Text>
      </View>
      <Text style={styles.providerLabel}>{label}</Text>
    </AnimatedPressable>
  );
}

export function LoginScreen({
  authError,
  hasAccount,
  isWorking,
  savedEmail,
  onLogin,
  onSignUp,
  onProviderAuth,
  onForgotPassword
}: LoginScreenProps) {
  const [mode, setMode] = useState<AuthMode>("welcome");
  const [loginEmail, setLoginEmail] = useState(savedEmail ?? "");
  const [loginPassword, setLoginPassword] = useState("");
  const [signUpFirstName, setSignUpFirstName] = useState("");
  const [signUpLastName, setSignUpLastName] = useState("");
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    setLoginEmail(savedEmail ?? "");
  }, [savedEmail]);

  const submitLogin = () => {
    setLocalError(null);
    if (!isWorking) void onLogin(loginEmail, loginPassword);
  };

  const submitProviderSignUp = (provider: Exclude<AuthProvider, "email" | "microsoft">) => {
    setLocalError(null);
    if (!signUpFirstName.trim() || !signUpLastName.trim() || !signUpEmail.trim()) {
      setLocalError("Enter first name, last name, and email before continuing.");
      return;
    }
    if (!isWorking) {
      void onProviderAuth(provider, {
        mode: "signup",
        firstName: signUpFirstName,
        lastName: signUpLastName,
        email: signUpEmail
      });
    }
  };

  const submitProviderLogin = (provider: Exclude<AuthProvider, "email" | "microsoft">) => {
    setLocalError(null);
    if (!isWorking) void onProviderAuth(provider, { mode: "login" });
  };

  const submitSignUp = () => {
    setLocalError(null);
    if (!signUpFirstName.trim()) {
      setLocalError("Enter your first name.");
      return;
    }
    if (!signUpLastName.trim()) {
      setLocalError("Enter your last name.");
      return;
    }
    if (!signUpEmail.trim()) {
      setLocalError("Enter your email address.");
      return;
    }
    if (signUpPassword.length < 8) {
      setLocalError("Use a password with at least 8 characters.");
      return;
    }
    if (signUpPassword !== confirmPassword) {
      setLocalError("Passwords do not match.");
      return;
    }
    if (!isWorking) {
      void onSignUp({
        firstName: signUpFirstName,
        lastName: signUpLastName,
        email: signUpEmail,
        password: signUpPassword
      });
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.keyboard}
    >
      <ScreenShell>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Text style={styles.brandName}>CareBridge</Text>
            <View style={styles.brandMark}>
              <LineIcon name="heart" color={colors.accentRose} size={20} strokeWidth={2.1} />
            </View>
          </View>
          <Text style={styles.tagline}>Your AI Healthcare Advocate</Text>
          <Text style={styles.introText}>
            Helping you prepare for appointments, understand medical information, and stay on top
            of your health.
          </Text>
        </View>

        {mode === "welcome" ? (
          <SoftCard floating style={styles.welcomeCard}>
            <PremiumButton
              label="Create Account"
              icon="lock"
              disabled={isWorking}
              onPress={() => {
                setLocalError(null);
                setMode("signup");
              }}
            />
            <PremiumButton
              label="Log In"
              icon="lock"
              disabled={isWorking}
              variant="ghost"
              onPress={() => {
                setLocalError(null);
                setMode("login");
              }}
            />
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.dividerLine} />
            </View>
            <ProviderButton
              label="Continue with Google"
              mark="G"
              disabled={isWorking}
              onPress={() => {
                if (hasAccount) {
                  submitProviderLogin("google");
                  return;
                }
                setMode("signup");
                setLocalError("Enter first name, last name, and email before continuing with Google.");
              }}
            />
            <ProviderButton
              label="Continue with Apple"
              mark="A"
              disabled={isWorking}
              onPress={() => {
                if (hasAccount) {
                  submitProviderLogin("apple");
                  return;
                }
                setMode("signup");
                setLocalError("Enter first name, last name, and email before continuing with Apple.");
              }}
            />
            {isWorking ? <ProgressMessage message="Opening your secure account..." /> : null}
            <Text style={styles.privacyText}>
              Your health information is encrypted and securely stored.
            </Text>
            {authError ? <Text style={styles.errorText}>{authError}</Text> : null}
          </SoftCard>
        ) : (
          <SoftCard floating style={styles.formCard}>
            <View style={styles.formHeader}>
              <Text style={styles.formTitle}>
                {mode === "signup" ? "Step 1: Create Your Account" : "Log In"}
              </Text>
              <AnimatedPressable
                onPress={() => {
                  setLocalError(null);
                  setMode("welcome");
                }}
                style={styles.backButton}
                accessibilityLabel="Back to welcome"
              >
                <LineIcon name="arrowBack" color={colors.actionBlue} size={18} />
                <Text style={styles.backText}>Back</Text>
              </AnimatedPressable>
            </View>

            {mode === "signup" ? (
              <>
                <ProviderButton
                  label="Continue with Google"
                  mark="G"
                  disabled={isWorking}
                  onPress={() => submitProviderSignUp("google")}
                />
                <ProviderButton
                  label="Continue with Apple"
                  mark="A"
                  disabled={isWorking}
                  onPress={() => submitProviderSignUp("apple")}
                />
                <View style={styles.dividerRow}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>EMAIL & PASSWORD</Text>
                  <View style={styles.dividerLine} />
                </View>
                <View style={styles.twoColumn}>
                  <View style={styles.column}>
                    <FormField
                      label="First Name"
                      value={signUpFirstName}
                      onChangeText={setSignUpFirstName}
                    />
                  </View>
                  <View style={styles.column}>
                    <FormField
                      label="Last Name"
                      value={signUpLastName}
                      onChangeText={setSignUpLastName}
                    />
                  </View>
                </View>
                <FormField
                  autoCapitalize="none"
                  keyboardType="email-address"
                  label="Email Address"
                  value={signUpEmail}
                  onChangeText={setSignUpEmail}
                  placeholder="you@example.com"
                />
                <FormField
                  label="Password"
                  value={signUpPassword}
                  onChangeText={setSignUpPassword}
                  secureTextEntry
                />
                <FormField
                  label="Confirm Password"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                />
                <PremiumButton
                  label={isWorking ? "Creating..." : "Create Account"}
                  icon="lock"
                  onPress={submitSignUp}
                  disabled={isWorking}
                />
                {isWorking ? <ProgressMessage message="Creating your account..." /> : null}
              </>
            ) : (
              <>
                <ProviderButton
                  label="Continue with Google"
                  mark="G"
                  disabled={isWorking}
                  onPress={() => submitProviderLogin("google")}
                />
                <ProviderButton
                  label="Continue with Apple"
                  mark="A"
                  disabled={isWorking}
                  onPress={() => submitProviderLogin("apple")}
                />
                <View style={styles.dividerRow}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>EMAIL & PASSWORD</Text>
                  <View style={styles.dividerLine} />
                </View>
                <FormField
                  autoCapitalize="none"
                  keyboardType="email-address"
                  label="Email"
                  value={loginEmail}
                  onChangeText={setLoginEmail}
                  placeholder="you@example.com"
                />
                <FormField
                  label="Password"
                  value={loginPassword}
                  onChangeText={setLoginPassword}
                  secureTextEntry
                />
                <PremiumButton
                  label={isWorking ? "Opening..." : "Log In"}
                  icon="lock"
                  onPress={submitLogin}
                  disabled={isWorking}
                />
                {isWorking ? <ProgressMessage message="Signing you in..." /> : null}
                <AnimatedPressable
                  onPress={() => onForgotPassword(loginEmail)}
                  style={styles.forgotButton}
                  accessibilityLabel="Forgot password"
                >
                  <Text style={styles.forgotText}>Forgot Password</Text>
                </AnimatedPressable>
              </>
            )}

            {localError ? <Text style={styles.errorText}>{localError}</Text> : null}
            {authError ? <Text style={styles.errorText}>{authError}</Text> : null}
          </SoftCard>
        )}
      </ScreenShell>
    </KeyboardAvoidingView>
  );
}

function ProgressMessage({ message }: { message: string }) {
  return (
    <View style={styles.progressRow} accessibilityLiveRegion="polite">
      <ActivityIndicator color={colors.actionBlue} />
      <Text style={styles.progressText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
    backgroundColor: colors.background
  },
  header: {
    marginTop: spacing.xxxl,
    marginBottom: spacing.xxxl,
    alignItems: "center"
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.sm
  },
  brandMark: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.roseWash,
    alignItems: "center",
    justifyContent: "center"
  },
  brandName: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 34,
    lineHeight: 42,
    fontWeight: "700",
    letterSpacing: 0,
    color: colors.textPrimary
  },
  tagline: {
    fontFamily: "Inter_400Regular",
    fontSize: 18,
    lineHeight: 27,
    fontWeight: "400",
    letterSpacing: 0,
    color: colors.textSecondary,
    textAlign: "center"
  },
  introText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.sm,
    maxWidth: 340
  },
  welcomeCard: {
    gap: spacing.md,
    padding: spacing.xl,
    ...shadows.floating
  },
  formCard: {
    gap: spacing.md,
    padding: spacing.xl,
    ...shadows.floating
  },
  formHeader: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.xs
  },
  formTitle: {
    ...typography.sectionTitle,
    color: colors.textPrimary,
    flex: 1,
    paddingRight: spacing.md
  },
  backButton: {
    minWidth: 76,
    minHeight: 44,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.divider,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    gap: spacing.xs,
    alignItems: "center",
    justifyContent: "center"
  },
  backText: {
    ...typography.bodyStrong,
    color: colors.actionBlue
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginVertical: spacing.xs
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.divider
  },
  dividerText: {
    ...typography.label,
    color: colors.textTertiary
  },
  providerButton: {
    minHeight: 56,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.card,
    paddingHorizontal: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm
  },
  providerMark: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center"
  },
  providerMarkText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: "700"
  },
  providerLabel: {
    ...typography.bodyStrong,
    color: colors.textPrimary
  },
  twoColumn: {
    flexDirection: "row",
    gap: spacing.md
  },
  column: {
    flex: 1
  },
  privacyText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.xs
  },
  forgotButton: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center"
  },
  forgotText: {
    ...typography.bodyStrong,
    color: colors.actionBlue
  },
  progressRow: {
    minHeight: 44,
    borderRadius: radius.lg,
    backgroundColor: colors.blueWash,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md
  },
  progressText: {
    ...typography.bodyStrong,
    color: colors.actionBlue
  },
  errorText: {
    ...typography.bodyStrong,
    color: colors.error,
    textAlign: "center"
  }
});
