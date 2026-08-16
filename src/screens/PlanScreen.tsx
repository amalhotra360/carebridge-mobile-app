import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { AnimatedPressable } from "../components/AnimatedPressable";
import { BackButton } from "../components/BackButton";
import { FormField } from "../components/FormField";
import { IconBubble } from "../components/IconBubble";
import { LineIcon } from "../components/LineIcon";
import { PremiumButton } from "../components/PremiumButton";
import { ProgressBar } from "../components/ProgressBar";
import { ScreenShell } from "../components/ScreenShell";
import { SoftCard } from "../components/SoftCard";
import { colors, radius, spacing, typography } from "../design/tokens";
import type { ActionItem } from "../types/health";
import type { ScreenKey } from "../types/navigation";

type PlanScreenProps = {
  goTo: (screen: ScreenKey) => void;
  actionItems: ActionItem[];
  completedCount: number;
  onDeleteActionItem: (id: string) => void;
  onSaveActionItem: (item: ActionItem) => void;
  onToggleAction: (id: string) => void;
};

const groups: ActionItem["timeframe"][] = ["Today", "This week", "Next month"];

function makeActionId() {
  return `action-${Date.now()}-${Math.round(Math.random() * 10000)}`;
}

export function PlanScreen({
  goTo,
  actionItems,
  completedCount,
  onDeleteActionItem,
  onSaveActionItem,
  onToggleAction
}: PlanScreenProps) {
  const progress = actionItems.length ? completedCount / actionItems.length : 0;
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [source, setSource] = useState("");
  const [timeframe, setTimeframe] = useState<ActionItem["timeframe"]>("Today");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (editingId && !actionItems.some((item) => item.id === editingId)) {
      clearDraft();
    }
  }, [actionItems, editingId]);

  const clearDraft = () => {
    setEditingId(null);
    setTitle("");
    setSource("");
    setTimeframe("Today");
  };

  const startEditing = (item: ActionItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setSource(item.source);
    setTimeframe(item.timeframe);
    setSaved(false);
  };

  const saveDraft = () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;
    const existing = actionItems.find((item) => item.id === editingId);
    onSaveActionItem({
      id: editingId ?? makeActionId(),
      title: trimmedTitle,
      source: source.trim() || "CareBridge",
      timeframe,
      status: existing?.status ?? "open"
    });
    clearDraft();
    setSaved(true);
  };

  return (
    <ScreenShell>
      <BackButton onPress={() => goTo("home")} accessibilityLabel="Back to home" />
      <View style={styles.header}>
        <IconBubble icon="plan" tone="rose" size={56} />
        <Text style={styles.eyebrow}>Health Action Plan</Text>
        <Text style={styles.title}>Edit your next steps</Text>
      </View>

      <SoftCard style={styles.progressCard}>
        <Text style={styles.progressTitle}>
          {completedCount} of {actionItems.length} complete
        </Text>
        <ProgressBar progress={progress} />
      </SoftCard>

      <SoftCard style={styles.formCard}>
        <FormField label="Action item" value={title} onChangeText={setTitle} />
        <FormField label="Source" value={source} onChangeText={setSource} />

        <View style={styles.timeframeRow}>
          {groups.map((group) => {
            const selected = group === timeframe;
            return (
              <AnimatedPressable
                key={group}
                onPress={() => setTimeframe(group)}
                style={[styles.timeframePill, selected ? styles.timeframePillActive : null]}
                accessibilityLabel={`${group} timeframe`}
              >
                <Text style={[styles.timeframeText, selected ? styles.timeframeTextActive : null]}>
                  {group}
                </Text>
              </AnimatedPressable>
            );
          })}
        </View>

        <PremiumButton
          label={editingId ? "Save changes" : "Add action"}
          icon="check"
          onPress={saveDraft}
        />
        {editingId ? (
          <PremiumButton label="Cancel edit" variant="ghost" onPress={clearDraft} />
        ) : null}
        {saved ? <Text style={styles.savedText}>Saved securely.</Text> : null}
      </SoftCard>

      {groups.map((group) => {
        const items = actionItems.filter((item) => item.timeframe === group);
        if (!items.length) return null;
        return (
          <View key={group} style={styles.group}>
            <Text style={styles.groupTitle}>{group}</Text>
            <View style={styles.itemStack}>
              {items.map((item) => {
                const done = item.status === "done";
                const providerCreated = item.createdBy === "provider";
                return (
                  <View key={item.id} style={[styles.actionRow, done ? styles.actionRowDone : null]}>
                    <AnimatedPressable
                      onPress={() => onToggleAction(item.id)}
                      style={[styles.checkbox, done ? styles.checkboxDone : null]}
                      accessibilityLabel={done ? "Mark action open" : "Mark action done"}
                    >
                      {done ? <LineIcon name="check" color={colors.white} size={19} /> : null}
                    </AnimatedPressable>
                    <View style={styles.actionCopy}>
                      <Text style={[styles.actionTitle, done ? styles.actionTitleDone : null]}>
                        {item.title}
                      </Text>
                      <Text style={styles.actionSource}>{item.source}</Text>
                    </View>
                    {!providerCreated ? (
                      <View style={styles.rowActions}>
                        <AnimatedPressable
                          onPress={() => startEditing(item)}
                          style={styles.textButton}
                          accessibilityLabel={`Edit ${item.title}`}
                        >
                          <Text style={styles.textButtonLabel}>Edit</Text>
                        </AnimatedPressable>
                        <AnimatedPressable
                          onPress={() => onDeleteActionItem(item.id)}
                          style={styles.textButton}
                          accessibilityLabel={`Delete ${item.title}`}
                        >
                          <Text style={styles.deleteText}>Delete</Text>
                        </AnimatedPressable>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </View>
        );
      })}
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
  progressCard: {
    gap: spacing.md,
    marginBottom: spacing.lg
  },
  progressTitle: {
    ...typography.sectionTitle,
    color: colors.textPrimary
  },
  formCard: {
    gap: spacing.md
  },
  timeframeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs
  },
  timeframePill: {
    minHeight: 40,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md
  },
  timeframePillActive: {
    borderColor: "rgba(56, 103, 243, 0.22)",
    backgroundColor: colors.blueWash
  },
  timeframeText: {
    ...typography.caption,
    color: colors.textSecondary
  },
  timeframeTextActive: {
    color: colors.actionBlue
  },
  savedText: {
    ...typography.caption,
    color: colors.success,
    textAlign: "center"
  },
  group: {
    marginTop: spacing.xl
  },
  groupTitle: {
    ...typography.sectionTitle,
    color: colors.textPrimary,
    marginBottom: spacing.sm
  },
  itemStack: {
    gap: spacing.sm
  },
  actionRow: {
    minHeight: 86,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  actionRowDone: {
    opacity: 0.72
  },
  checkbox: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.accentPink,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center"
  },
  checkboxDone: {
    backgroundColor: colors.success,
    borderColor: colors.success
  },
  actionCopy: {
    flex: 1,
    minWidth: 0
  },
  actionTitle: {
    ...typography.bodyStrong,
    color: colors.textPrimary
  },
  actionTitleDone: {
    textDecorationLine: "line-through"
  },
  actionSource: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 3
  },
  rowActions: {
    alignItems: "flex-end",
    gap: spacing.xs
  },
  textButton: {
    minHeight: 28,
    minWidth: 58,
    alignItems: "flex-end",
    justifyContent: "center"
  },
  textButtonLabel: {
    ...typography.caption,
    color: colors.actionBlue
  },
  deleteText: {
    ...typography.caption,
    color: colors.error
  }
});
