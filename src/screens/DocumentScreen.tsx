import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { FormField } from "../components/FormField";
import { BackButton } from "../components/BackButton";
import { IconBubble } from "../components/IconBubble";
import { PremiumButton } from "../components/PremiumButton";
import { ScreenShell } from "../components/ScreenShell";
import { SoftCard } from "../components/SoftCard";
import { colors, spacing, typography } from "../design/tokens";
import type { DocumentWorkspace } from "../types/appData";
import type { ScreenKey } from "../types/navigation";

type DocumentScreenProps = {
  data: DocumentWorkspace;
  goTo: (screen: ScreenKey) => void;
  onAddActions: (titles: string[], source: string) => void;
  onSave: (data: DocumentWorkspace) => void;
};

function linesToList(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function DocumentScreen({
  data,
  goTo,
  onAddActions,
  onSave
}: DocumentScreenProps) {
  const [title, setTitle] = useState(data.title);
  const [type, setType] = useState(data.type);
  const [documentText, setDocumentText] = useState(data.documentText);
  const [summary, setSummary] = useState(data.summary);
  const [importantText, setImportantText] = useState(data.importantItems.join("\n"));
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setTitle(data.title);
    setType(data.type);
    setDocumentText(data.documentText);
    setSummary(data.summary);
    setImportantText(data.importantItems.join("\n"));
  }, [data]);

  const buildDraft = (): DocumentWorkspace => ({
    title: title.trim(),
    type: type.trim(),
    documentText: documentText.trim(),
    summary: summary.trim(),
    importantItems: linesToList(importantText)
  });

  const saveDraft = () => {
    onSave(buildDraft());
    setSaved(true);
  };

  const addItemsToPlan = () => {
    const draft = buildDraft();
    onSave(draft);
    const items = draft.importantItems;
    if (items.length) {
      onAddActions(items, "Medical document");
      goTo("plan");
    }
  };

  return (
    <ScreenShell>
      <BackButton onPress={() => goTo("home")} accessibilityLabel="Back to home" />
      <View style={styles.header}>
        <IconBubble icon="file" tone="rose" size={56} />
        <Text style={styles.eyebrow}>Medical Document</Text>
        <Text style={styles.title}>Edit document notes</Text>
      </View>

      <SoftCard style={styles.formCard}>
        <FormField label="Document title" value={title} onChangeText={setTitle} />
        <FormField label="Document type" value={type} onChangeText={setType} />
        <FormField
          label="Document text"
          value={documentText}
          onChangeText={setDocumentText}
          multiline
        />
        <FormField label="Summary" value={summary} onChangeText={setSummary} multiline />
        <FormField
          label="Important items"
          value={importantText}
          onChangeText={setImportantText}
          multiline
        />

        <PremiumButton label="Save document" icon="check" onPress={saveDraft} />
        <PremiumButton
          label="Add items to plan"
          icon="plan"
          variant="pink"
          onPress={addItemsToPlan}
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
