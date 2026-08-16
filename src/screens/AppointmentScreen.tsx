import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { FormField } from "../components/FormField";
import { BackButton } from "../components/BackButton";
import { IconBubble } from "../components/IconBubble";
import { PremiumButton } from "../components/PremiumButton";
import { ScreenShell } from "../components/ScreenShell";
import { SoftCard } from "../components/SoftCard";
import { colors, spacing, typography } from "../design/tokens";
import type { AppointmentWorkspace } from "../types/appData";
import type { ScreenKey } from "../types/navigation";

type AppointmentScreenProps = {
  data: AppointmentWorkspace;
  goTo: (screen: ScreenKey) => void;
  onAddActions: (titles: string[], source: string) => void;
  onSave: (data: AppointmentWorkspace) => void;
};

function linesToList(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function AppointmentScreen({
  data,
  goTo,
  onAddActions,
  onSave
}: AppointmentScreenProps) {
  const [appointmentNotes, setAppointmentNotes] = useState(data.appointmentNotes);
  const [simpleExplanation, setSimpleExplanation] = useState(data.simpleExplanation);
  const [decisionsText, setDecisionsText] = useState(data.decisions.join("\n"));
  const [checklistText, setChecklistText] = useState(data.checklist.join("\n"));
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setAppointmentNotes(data.appointmentNotes);
    setSimpleExplanation(data.simpleExplanation);
    setDecisionsText(data.decisions.join("\n"));
    setChecklistText(data.checklist.join("\n"));
  }, [data]);

  const buildDraft = (): AppointmentWorkspace => ({
    appointmentNotes: appointmentNotes.trim(),
    simpleExplanation: simpleExplanation.trim(),
    decisions: linesToList(decisionsText),
    checklist: linesToList(checklistText)
  });

  const saveDraft = () => {
    onSave(buildDraft());
    setSaved(true);
  };

  const addChecklistToPlan = () => {
    const draft = buildDraft();
    onSave(draft);
    const items = draft.checklist;
    if (items.length) {
      onAddActions(items, "Appointment notes");
      goTo("plan");
    }
  };

  return (
    <ScreenShell>
      <BackButton onPress={() => goTo("home")} accessibilityLabel="Back to home" />
      <View style={styles.header}>
        <IconBubble icon="chat" tone="blue" size={56} />
        <Text style={styles.eyebrow}>Understand My Appointment</Text>
        <Text style={styles.title}>Edit appointment notes</Text>
      </View>

      <SoftCard style={styles.formCard}>
        <FormField
          label="Appointment notes"
          value={appointmentNotes}
          onChangeText={setAppointmentNotes}
          multiline
        />
        <FormField
          label="Simple explanation"
          value={simpleExplanation}
          onChangeText={setSimpleExplanation}
          multiline
        />
        <FormField
          label="Important decisions"
          value={decisionsText}
          onChangeText={setDecisionsText}
          multiline
        />
        <FormField
          label="Action checklist"
          value={checklistText}
          onChangeText={setChecklistText}
          multiline
        />

        <PremiumButton label="Save appointment" icon="check" onPress={saveDraft} />
        <PremiumButton
          label="Add checklist to plan"
          icon="plan"
          variant="pink"
          onPress={addChecklistToPlan}
        />
        {saved ? <Text style={styles.savedText}>Saved securely.</Text> : null}
      </SoftCard>

    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.sm,
    marginTop: spacing.md,
    marginBottom: spacing.lg
  },
  eyebrow: {
    ...typography.bodyStrong,
    color: colors.accentRose
  },
  title: {
    ...typography.screenTitle,
    color: colors.textPrimary
  },
  formCard: {
    gap: spacing.md
  },
  savedText: {
    ...typography.caption,
    color: colors.success,
    textAlign: "center"
  }
});
