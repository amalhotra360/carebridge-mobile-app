import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans/700Bold";
import { useFonts } from "expo-font";
import { ActivityIndicator, StatusBar, StyleSheet, Text, View } from "react-native";
import { BottomNav } from "./src/components/BottomNav";
import { createInitialCareBridgeData } from "./src/data/defaultAppData";
import { colors } from "./src/design/tokens";
import { AppointmentScreen } from "./src/screens/AppointmentScreen";
import { AppointmentJourneyScreen } from "./src/screens/AppointmentJourneyScreen";
import { DocumentScreen } from "./src/screens/DocumentScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { LoginScreen } from "./src/screens/LoginScreen";
import { LoadingScreen } from "./src/screens/LoadingScreen";
import { OnboardingScreen } from "./src/screens/OnboardingScreen";
import { PlanScreen } from "./src/screens/PlanScreen";
import { PrepareScreen } from "./src/screens/PrepareScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { ProviderAccessScreen } from "./src/screens/ProviderAccessScreen";
import { RecordingScreen } from "./src/screens/RecordingScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import {
  clearStoredSession,
  createLocalAccount,
  createProviderLocalAccount,
  getStoredAccount,
  hydrateStoredSessionData,
  loginToLocalAccount,
  loginToProviderAccount,
  restoreStoredSessionPreview,
  saveCareBridgeData,
  saveStoredSessionPreview,
  type StoredAccount
} from "./src/services/secureVault";
import type {
  AppointmentWorkspace,
  AppSettings,
  AuthProvider,
  CareBridgeData,
  DocumentWorkspace,
  PrepareWorkspace,
  ProviderSignInInput,
  ProviderAccessState,
  SignUpInput,
  UserProfile
} from "./src/types/appData";
import type { ActionItem } from "./src/types/health";
import type { ScreenKey } from "./src/types/navigation";
import type { RecordingNote } from "./src/types/recording";

function makeActionId() {
  return `action-${Date.now()}-${Math.round(Math.random() * 10000)}`;
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    PlusJakartaSans_700Bold
  });
  const [storedAccount, setStoredAccount] = useState<StoredAccount | null>(null);
  const [vaultSecret, setVaultSecret] = useState<string | null>(null);
  const [appData, setAppData] = useState<CareBridgeData | null>(null);
  const [activeScreen, setActiveScreen] = useState<ScreenKey>("home");
  const [isBooting, setIsBooting] = useState(true);
  const [isVaultHydrated, setIsVaultHydrated] = useState(false);
  const [isHydratingData, setIsHydratingData] = useState(false);
  const [isAuthWorking, setIsAuthWorking] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSaveRef = useRef<CareBridgeData | null>(null);
  const hydrationInFlightRef = useRef(false);
  const pendingHydrationScreenRef = useRef<ScreenKey | null>(null);

  useEffect(() => {
    let mounted = true;

    async function bootApp() {
      try {
        const restoredSession = await restoreStoredSessionPreview();
        if (!mounted) return;

        if (restoredSession) {
          setStoredAccount(restoredSession.account);
          setVaultSecret(restoredSession.vaultSecret);
          setAppData(restoredSession.data);
          setShowOnboarding(!restoredSession.data.onboardingComplete);
          setIsVaultHydrated(false);
          setActiveScreen("home");
          return;
        }

        setStoredAccount(await getStoredAccount());
      } catch (error) {
        if (!mounted) return;
        setAuthError(error instanceof Error ? error.message : "Account could not be read.");
        try {
          setStoredAccount(await getStoredAccount());
        } catch {
          setStoredAccount(null);
        }
      } finally {
        if (mounted) {
          setIsBooting(false);
        }
      }
    }

    void bootApp();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(
    () => () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    },
    []
  );

  const actionItems = appData?.actionItems ?? [];

  const completedCount = useMemo(
    () => actionItems.filter((item) => item.status === "done").length,
    [actionItems]
  );

  const persistAppData = useCallback((secret: string, data: CareBridgeData, immediate = false) => {
    pendingSaveRef.current = data;

    const runSave = () => {
      const nextData = pendingSaveRef.current;
      pendingSaveRef.current = null;
      saveTimerRef.current = null;
      if (!nextData) return;
      if (storedAccount) {
        void saveStoredSessionPreview(storedAccount, secret, nextData).catch((error) => {
          setAuthError(error instanceof Error ? error.message : "Session could not be updated.");
        });
        void saveCareBridgeData(secret, nextData, storedAccount).catch((error) => {
          setAuthError(error instanceof Error ? error.message : "Changes could not be saved.");
        });
      }
    };

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    if (immediate) {
      runSave();
      return;
    }

    saveTimerRef.current = setTimeout(runSave, 180);
  }, [storedAccount]);

  const updateAppData = useCallback((updater: (current: CareBridgeData) => CareBridgeData, immediate = false) => {
    setAppData((current) => {
      if (!current || !vaultSecret) return current;
      const next = {
        ...updater(current),
        updatedAt: new Date().toISOString()
      };
      persistAppData(vaultSecret, next, immediate);
      return next;
    });
  }, [persistAppData, vaultSecret]);

  const addActionsToPlan = (titles: string[], source: string) => {
    updateAppData((current) => ({
      ...current,
      actionItems: [
        ...titles.map<ActionItem>((title) => ({
          id: makeActionId(),
          title,
          source,
          timeframe: "Today",
          status: "open"
        })),
        ...current.actionItems
      ]
    }));
  };

  const toggleAction = (id: string) => {
    updateAppData((current) => ({
      ...current,
      actionItems: current.actionItems.map((item) =>
        item.id === id ? { ...item, status: item.status === "done" ? "open" : "done" } : item
      )
    }));
  };

  const saveActionItem = (item: ActionItem) => {
    updateAppData((current) => {
      const exists = current.actionItems.some((action) => action.id === item.id);
      return {
        ...current,
        actionItems: exists
          ? current.actionItems.map((action) => (action.id === item.id ? item : action))
          : [item, ...current.actionItems]
      };
    });
  };

  const deleteActionItem = (id: string) => {
    updateAppData((current) => ({
      ...current,
      actionItems: current.actionItems.filter((item) => item.id !== id)
    }));
  };

  const saveRecordingNote = (note: RecordingNote) => {
    updateAppData((current) => ({
      ...current,
      recordingNotes: [note, ...current.recordingNotes]
    }));
  };

  const updateRecordingNote = (note: RecordingNote) => {
    updateAppData((current) => ({
      ...current,
      recordingNotes: current.recordingNotes.map((item) => (item.id === note.id ? note : item))
    }), true);
  };

  const deleteRecordingNote = (id: string) => {
    updateAppData((current) => ({
      ...current,
      recordingNotes: current.recordingNotes.filter((item) => item.id !== id)
    }), true);
  };

  const savePrepare = (prepare: PrepareWorkspace) => {
    updateAppData((current) => ({ ...current, prepare }));
  };

  const saveDocument = (document: DocumentWorkspace) => {
    updateAppData((current) => ({ ...current, document }));
  };

  const saveAppointment = (appointment: AppointmentWorkspace) => {
    updateAppData((current) => ({ ...current, appointment }));
  };

  const saveProfile = (profile: UserProfile) => {
    updateAppData((current) => ({ ...current, profile }));
  };

  const saveSettings = (settings: AppSettings) => {
    updateAppData((current) => ({ ...current, settings }));
  };

  const saveProviderAccess = (providerAccess: ProviderAccessState) => {
    updateAppData((current) => ({ ...current, providerAccess }), true);
  };

  const handleLogout = () => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    pendingSaveRef.current = null;
    void clearStoredSession().catch((error) => {
      setAuthError(error instanceof Error ? error.message : "Session could not be cleared.");
    });
    setVaultSecret(null);
    setAppData(null);
    setIsVaultHydrated(false);
    setIsHydratingData(false);
    hydrationInFlightRef.current = false;
    pendingHydrationScreenRef.current = null;
    setActiveScreen("home");
    setShowOnboarding(false);
    setAuthError(null);
  };

  const handleLogin = async (email: string, password: string) => {
    setIsAuthWorking(true);
    setAuthError(null);
    try {
      const session = await loginToLocalAccount(email, password);
      setStoredAccount(session.account);
      setVaultSecret(session.vaultSecret);
      setAppData(session.data);
      setShowOnboarding(!session.data.onboardingComplete);
      setIsVaultHydrated(false);
      setActiveScreen("home");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Login failed.");
    } finally {
      setIsAuthWorking(false);
    }
  };

  const handleSignUp = async (input: SignUpInput) => {
    setIsAuthWorking(true);
    setAuthError(null);
    try {
      const session = await createLocalAccount(input);
      setStoredAccount(session.account);
      setVaultSecret(session.vaultSecret);
      setAppData(session.data);
      setShowOnboarding(true);
      setIsVaultHydrated(true);
      setActiveScreen("home");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Account could not be created.");
    } finally {
      setIsAuthWorking(false);
    }
  };

  const handleProviderAuth = async (
    provider: Exclude<AuthProvider, "email" | "microsoft">,
    input: Omit<ProviderSignInInput, "provider"> & { mode: "signup" | "login" }
  ) => {
    setIsAuthWorking(true);
    setAuthError(null);
    try {
      const session =
        input.mode === "signup"
          ? await createProviderLocalAccount({
              provider,
              firstName: input.firstName,
              lastName: input.lastName,
              email: input.email
            })
          : await loginToProviderAccount(provider);
      setStoredAccount(session.account);
      setVaultSecret(session.vaultSecret);
      setAppData(session.data);
      setShowOnboarding(!session.data.onboardingComplete);
      setIsVaultHydrated(input.mode === "signup");
      setActiveScreen("home");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Provider sign-in failed.");
    } finally {
      setIsAuthWorking(false);
    }
  };

  const handleForgotPassword = () => {
    setAuthError("Password reset needs a production auth backend. In this local build, create a new account or use the saved password.");
  };

  const completeOnboarding = (profile: UserProfile, settings: AppSettings) => {
    updateAppData((current) => {
      const seededData = createInitialCareBridgeData(profile);
      return {
        ...current,
        onboardingComplete: true,
        profile,
        settings,
        prepare: {
          ...current.prepare,
          currentConcern: current.prepare.currentConcern || seededData.prepare.currentConcern,
          timeline: current.prepare.timeline.length
            ? current.prepare.timeline
            : seededData.prepare.timeline
        }
      };
    }, true);
    setShowOnboarding(false);
    setIsVaultHydrated(true);
    setActiveScreen("home");
  };

  const hydrateVaultData = useCallback(async (targetScreen?: ScreenKey) => {
    if (targetScreen) pendingHydrationScreenRef.current = targetScreen;
    if (hydrationInFlightRef.current) return;
    if (isVaultHydrated || !storedAccount || !vaultSecret) {
      if (targetScreen) setActiveScreen(targetScreen);
      return;
    }

    hydrationInFlightRef.current = true;
    setIsHydratingData(true);
    setAuthError(null);
    let hydrationSucceeded = false;

    try {
      await new Promise((resolve) => setTimeout(resolve, 80));
      const session = await hydrateStoredSessionData(storedAccount, vaultSecret);
      const data = session.data.onboardingComplete
        ? session.data
        : {
            ...session.data,
            onboardingComplete: true
          };
      setStoredAccount(session.account);
      setVaultSecret(session.vaultSecret);
      setAppData(data);
      setShowOnboarding(false);
      setIsVaultHydrated(true);
      if (!session.data.onboardingComplete) {
        persistAppData(session.vaultSecret, data);
      }
      hydrationSucceeded = true;
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Encrypted health data could not be opened.");
    } finally {
      const pendingScreen = pendingHydrationScreenRef.current;
      pendingHydrationScreenRef.current = null;
      hydrationInFlightRef.current = false;
      setIsHydratingData(false);
      if (hydrationSucceeded && pendingScreen) setActiveScreen(pendingScreen);
    }
  }, [isVaultHydrated, persistAppData, storedAccount, vaultSecret]);

  const goToAppScreen = useCallback((screen: ScreenKey) => {
    if (screen === "home" || showOnboarding || isVaultHydrated || !storedAccount || !vaultSecret) {
      setActiveScreen(screen);
      return;
    }

    void hydrateVaultData(screen);
  }, [hydrateVaultData, isVaultHydrated, showOnboarding, storedAccount, vaultSecret]);

  if (!fontsLoaded || isBooting) {
    return <LoadingScreen />;
  }

  return (
    <View style={styles.app}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      {!appData ? (
        <LoginScreen
          authError={authError}
          hasAccount={Boolean(storedAccount)}
          isWorking={isAuthWorking}
          savedEmail={storedAccount?.email}
          onLogin={handleLogin}
          onForgotPassword={handleForgotPassword}
          onProviderAuth={handleProviderAuth}
          onSignUp={handleSignUp}
        />
      ) : null}
      {appData && showOnboarding && !appData.onboardingComplete ? (
        <OnboardingScreen
          profile={appData.profile}
          settings={appData.settings}
          onComplete={completeOnboarding}
        />
      ) : null}
      {appData && (!showOnboarding || appData.onboardingComplete) && activeScreen === "home" ? (
        <HomeScreen
          goTo={goToAppScreen}
          openActionCount={actionItems.length - completedCount}
          userName={appData.profile.name}
          preparedQuestionCount={appData.prepare.questions.length}
          recordingCount={appData.recordingNotes.length}
          hasAppointmentSummary={Boolean(
            appData.appointment.appointmentNotes.trim() || appData.appointment.simpleExplanation.trim()
          )}
        />
      ) : null}
      {appData && (!showOnboarding || appData.onboardingComplete) && activeScreen === "journey" ? (
        <AppointmentJourneyScreen data={appData} goTo={goToAppScreen} />
      ) : null}
      {appData && (!showOnboarding || appData.onboardingComplete) && activeScreen === "prepare" ? (
        <PrepareScreen
          data={appData.prepare}
          profile={appData.profile}
          providerNotes={appData.providerAccess.notes}
          actionItems={appData.actionItems}
          goTo={goToAppScreen}
          onAddActions={addActionsToPlan}
          onSave={savePrepare}
        />
      ) : null}
      {appData && (!showOnboarding || appData.onboardingComplete) && activeScreen === "recording" ? (
        <RecordingScreen
          goTo={goToAppScreen}
          notes={appData.recordingNotes}
          onSaveNote={saveRecordingNote}
          onUpdateNote={updateRecordingNote}
          onDeleteNote={deleteRecordingNote}
        />
      ) : null}
      {appData && (!showOnboarding || appData.onboardingComplete) && activeScreen === "document" ? (
        <DocumentScreen
          data={appData.document}
          goTo={goToAppScreen}
          onAddActions={addActionsToPlan}
          onSave={saveDocument}
        />
      ) : null}
      {appData && (!showOnboarding || appData.onboardingComplete) && activeScreen === "appointment" ? (
        <AppointmentScreen
          data={appData.appointment}
          goTo={goToAppScreen}
          onAddActions={addActionsToPlan}
          onSave={saveAppointment}
        />
      ) : null}
      {appData && (!showOnboarding || appData.onboardingComplete) && activeScreen === "plan" ? (
        <PlanScreen
          goTo={goToAppScreen}
          actionItems={actionItems}
          completedCount={completedCount}
          onDeleteActionItem={deleteActionItem}
          onSaveActionItem={saveActionItem}
          onToggleAction={toggleAction}
        />
      ) : null}
      {appData && (!showOnboarding || appData.onboardingComplete) && activeScreen === "profile" ? (
        <ProfileScreen
          profile={appData.profile}
          goTo={goToAppScreen}
          onLogout={handleLogout}
          onSave={saveProfile}
        />
      ) : null}
      {appData && (!showOnboarding || appData.onboardingComplete) && activeScreen === "provider" ? (
        <ProviderAccessScreen
          data={appData}
          goTo={goToAppScreen}
          onSave={saveProviderAccess}
          onSavePrepare={savePrepare}
          onSaveActionItem={saveActionItem}
        />
      ) : null}
      {appData && (!showOnboarding || appData.onboardingComplete) && activeScreen === "settings" ? (
        <SettingsScreen
          profile={appData.profile}
          settings={appData.settings}
          goTo={goToAppScreen}
          onLogout={handleLogout}
          onSaveSettings={saveSettings}
        />
      ) : null}
      {appData && (!showOnboarding || appData.onboardingComplete) ? (
        <BottomNav active={activeScreen} goTo={goToAppScreen} />
      ) : null}
      {isHydratingData ? (
        <View pointerEvents="none" style={styles.syncBanner}>
          <ActivityIndicator color={colors.actionBlue} size="small" />
          <Text style={styles.syncText}>Restoring encrypted health data...</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    backgroundColor: colors.background
  },
  syncBanner: {
    position: "absolute",
    left: 24,
    right: 24,
    bottom: 112,
    minHeight: 54,
    borderRadius: 24,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.divider,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    shadowColor: colors.black,
    shadowOpacity: 0.08,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8
  },
  syncText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    letterSpacing: 0,
    color: colors.textPrimary
  }
});
