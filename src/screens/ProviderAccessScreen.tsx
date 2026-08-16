import * as Crypto from "expo-crypto";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { AnimatedPressable } from "../components/AnimatedPressable";
import { BackButton } from "../components/BackButton";
import { FormField } from "../components/FormField";
import { IconBubble } from "../components/IconBubble";
import { LineIcon, type LineIconName } from "../components/LineIcon";
import { PremiumButton } from "../components/PremiumButton";
import { ScreenShell } from "../components/ScreenShell";
import { SoftCard } from "../components/SoftCard";
import { colors, radius, spacing, typography } from "../design/tokens";
import type {
  CareBridgeData,
  ProviderAccessDuration,
  ProviderAccessGrant,
  ProviderAccessState,
  ProviderNote,
  ProviderShareSection
} from "../types/appData";
import type { ActionItem, MedicalTimelineCategory, TimelineItem } from "../types/health";
import type { ScreenKey } from "../types/navigation";

type ProviderAccessScreenProps = {
  data: CareBridgeData;
  goTo: (screen: ScreenKey) => void;
  onSave: (providerAccess: ProviderAccessState) => void;
  onSavePrepare: (prepare: CareBridgeData["prepare"]) => void;
  onSaveActionItem: (item: ActionItem) => void;
};

type ShareSectionMeta = {
  key: ProviderShareSection;
  label: string;
  icon: LineIconName;
};

const shareSections: ShareSectionMeta[] = [
  { key: "timeline", label: "Medical timeline", icon: "clipboard" },
  { key: "concerns", label: "Current concerns", icon: "chat" },
  { key: "medications", label: "Medications", icon: "pill" },
  { key: "allergies", label: "Allergies", icon: "heart" },
  { key: "diagnoses", label: "Diagnoses & history", icon: "shield" },
  { key: "documents", label: "Medical documents", icon: "file" },
  { key: "appointments", label: "Appointment summaries", icon: "chat" },
  { key: "plan", label: "Follow-up tasks", icon: "plan" }
];

const durations: Array<{ key: ProviderAccessDuration; label: string; milliseconds: number }> = [
  { key: "1h", label: "1 hour", milliseconds: 60 * 60 * 1000 },
  { key: "24h", label: "24 hours", milliseconds: 24 * 60 * 60 * 1000 },
  { key: "7d", label: "7 days", milliseconds: 7 * 24 * 60 * 60 * 1000 },
  { key: "ongoing", label: "Until removed", milliseconds: 0 }
];

const defaultSections: ProviderShareSection[] = [
  "timeline",
  "concerns",
  "medications",
  "allergies",
  "diagnoses",
  "appointments",
  "plan"
];

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.round(Math.random() * 10000)}`;
}

async function makeAccessCode() {
  const bytes = await Crypto.getRandomBytesAsync(8);
  return Array.from(bytes)
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()
    .match(/.{1,4}/g)
    ?.join("-") ?? "CB-ACCESS";
}

function isGrantActive(grant: ProviderAccessGrant) {
  return (
    grant.status === "active" &&
    (grant.duration === "ongoing" || new Date(grant.expiresAt).getTime() > Date.now())
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unknown time" : date.toLocaleString();
}

function accessExpiryText(grant: ProviderAccessGrant) {
  return grant.duration === "ongoing" ? "Connected until removed" : `Expires ${formatDate(grant.expiresAt)}`;
}

function sectionLabel(section: ProviderShareSection) {
  return shareSections.find((item) => item.key === section)?.label ?? section;
}

function ProviderToggle({
  label,
  value,
  onPress
}: {
  label: string;
  value: boolean;
  onPress: () => void;
}) {
  return (
    <AnimatedPressable
      onPress={onPress}
      style={[styles.toggleRow, value ? styles.toggleRowActive : null]}
      accessibilityLabel={`${label} ${value ? "included" : "not included"}`}
    >
      <Text style={styles.toggleLabel}>{label}</Text>
      <View style={[styles.checkbox, value ? styles.checkboxActive : null]}>
        {value ? <LineIcon name="check" color={colors.white} size={16} /> : null}
      </View>
    </AnimatedPressable>
  );
}

function SharedSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SoftCard style={styles.sharedCard}>
      <Text style={styles.sharedTitle}>{title}</Text>
      {children}
    </SoftCard>
  );
}

export function ProviderAccessScreen({
  data,
  goTo,
  onSave,
  onSavePrepare,
  onSaveActionItem
}: ProviderAccessScreenProps) {
  const [mode, setMode] = useState<"manage" | "preview">("manage");
  const [providerLabel, setProviderLabel] = useState("");
  const [providerSpecialty, setProviderSpecialty] = useState("");
  const [selectedSections, setSelectedSections] = useState<ProviderShareSection[]>(defaultSections);
  const [duration, setDuration] = useState<ProviderAccessDuration>("24h");
  const [allowProviderNotes, setAllowProviderNotes] = useState(false);
  const [providerNote, setProviderNote] = useState("");
  const [appointmentType, setAppointmentType] = useState("");
  const [providerTask, setProviderTask] = useState("");
  const [providerTimelineTitle, setProviderTimelineTitle] = useState("");
  const [providerTimelineDate, setProviderTimelineDate] = useState("");
  const [providerTimelineNotes, setProviderTimelineNotes] = useState("");
  const [providerTimelineCategory, setProviderTimelineCategory] =
    useState<MedicalTimelineCategory>("diagnosis");
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const activeGrants = useMemo(
    () => data.providerAccess.grants.filter(isGrantActive),
    [data.providerAccess.grants]
  );
  const primaryGrant = activeGrants.find((grant) => grant.duration === "ongoing") ?? activeGrants[0] ?? null;
  const activeNotes = primaryGrant
    ? data.providerAccess.notes.filter((note) => note.grantId === primaryGrant.id)
    : [];

  useEffect(() => {
    if (!primaryGrant) return;
    setSelectedSections(primaryGrant.selectedSections);
    setDuration(primaryGrant.duration);
    setAllowProviderNotes(primaryGrant.allowProviderNotes);
    setProviderLabel(primaryGrant.providerLabel);
    setProviderSpecialty(primaryGrant.specialty);
  }, [primaryGrant]);

  const updateAccess = (next: ProviderAccessState) => {
    onSave(next);
  };

  const toggleSection = (section: ProviderShareSection) => {
    setSelectedSections((current) =>
      current.includes(section)
        ? current.filter((item) => item !== section)
        : [...current, section]
    );
  };

  const createGrant = async () => {
    if (!selectedSections.length) {
      setError("Choose at least one type of information to share.");
      return;
    }

    setError(null);
    setIsCreating(true);
    try {
      const selectedDuration = durations.find((item) => item.key === duration) ?? durations[1];
      const now = new Date();
      const grant: ProviderAccessGrant = {
        id: makeId("provider-grant"),
        providerLabel: providerLabel.trim() || "Healthcare provider",
        specialty: providerSpecialty.trim(),
        accessCode: await makeAccessCode(),
        createdAt: now.toISOString(),
        expiresAt:
          duration === "ongoing"
            ? "9999-12-31T23:59:59.999Z"
            : new Date(now.getTime() + selectedDuration.milliseconds).toISOString(),
        duration,
        selectedSections,
        allowProviderNotes,
        status: "active"
      };
      updateAccess({
        grants: [grant, ...data.providerAccess.grants],
        notes: data.providerAccess.notes,
        logs: [
          {
            id: makeId("provider-log"),
            grantId: grant.id,
            action: "created",
            createdAt: now.toISOString(),
            detail:
              grant.duration === "ongoing"
                ? `${grant.providerLabel} was connected to the account.`
                : `Temporary access created for ${grant.providerLabel}.`
          },
          ...data.providerAccess.logs
        ]
      });
    } catch {
      setError("Access could not be created. Please try again.");
    } finally {
      setIsCreating(false);
    }
  };

  const openPreview = () => {
    if (!primaryGrant) return;
    updateAccess({
      ...data.providerAccess,
      logs: [
        {
          id: makeId("provider-log"),
          grantId: primaryGrant.id,
          action: "viewed",
          createdAt: new Date().toISOString(),
          detail: "Provider dashboard opened."
        },
        ...data.providerAccess.logs
      ]
    });
    setMode("preview");
  };

  const revokeGrant = (grant: ProviderAccessGrant) => {
    const now = new Date().toISOString();
    updateAccess({
      ...data.providerAccess,
      grants: data.providerAccess.grants.map((item) =>
        item.id === grant.id ? { ...item, status: "revoked" } : item
      ),
      logs: [
        {
          id: makeId("provider-log"),
          grantId: grant.id,
          action: "revoked",
          createdAt: now,
          detail: `Access for ${grant.providerLabel} was revoked.`
        },
        ...data.providerAccess.logs
      ]
    });
    setMode("manage");
  };

  const addProviderNote = () => {
    if (!primaryGrant || !primaryGrant.allowProviderNotes || !providerNote.trim()) return;
    const note: ProviderNote = {
      id: makeId("provider-note"),
      grantId: primaryGrant.id,
      author: primaryGrant.providerLabel,
      specialty: primaryGrant.specialty,
      appointmentType: appointmentType.trim() || "Appointment",
      createdAt: new Date().toISOString(),
      text: providerNote.trim()
    };
    updateAccess({
      ...data.providerAccess,
      notes: [note, ...data.providerAccess.notes],
      logs: [
        {
          id: makeId("provider-log"),
          grantId: primaryGrant.id,
          action: "note_added",
          createdAt: note.createdAt,
          detail: `${note.author} added a provider note.`
        },
        ...data.providerAccess.logs
      ]
    });
    setProviderNote("");
    setAppointmentType("");
  };

  const addProviderTask = () => {
    if (!primaryGrant || !providerTask.trim()) return;
    const task: ActionItem = {
      id: makeId("provider-action"),
      title: providerTask.trim(),
      source: `${primaryGrant.providerLabel}${primaryGrant.specialty ? ` · ${primaryGrant.specialty}` : ""}`,
      timeframe: "This week",
      status: "open",
      createdBy: "provider",
      providerName: primaryGrant.providerLabel
    };
    onSaveActionItem(task);
    updateAccess({
      ...data.providerAccess,
      logs: [
        {
          id: makeId("provider-log"),
          grantId: primaryGrant.id,
          action: "follow_up_added",
          createdAt: new Date().toISOString(),
          detail: `${primaryGrant.providerLabel} added a follow-up task.`
        },
        ...data.providerAccess.logs
      ]
    });
    setProviderTask("");
  };

  const addProviderTimelineEvent = () => {
    if (!primaryGrant || !providerTimelineTitle.trim()) return;
    const createdAt = new Date().toISOString();
    const parsedDate = Date.parse(providerTimelineDate.trim());
    const event: TimelineItem = {
      id: makeId("provider-timeline"),
      title: providerTimelineTitle.trim(),
      date: providerTimelineDate.trim() || "Not sure",
      category: providerTimelineCategory,
      notes: providerTimelineNotes.trim(),
      authoredBy: "provider",
      providerName: primaryGrant.providerLabel,
      patientNote: "",
      sortDate: Number.isNaN(parsedDate) ? createdAt : new Date(parsedDate).toISOString(),
      createdAt
    };
    onSavePrepare({
      ...data.prepare,
      timeline: [event, ...data.prepare.timeline]
    });
    updateAccess({
      ...data.providerAccess,
      logs: [
        {
          id: makeId("provider-log"),
          grantId: primaryGrant.id,
          action: "timeline_added",
          createdAt,
          detail: `${primaryGrant.providerLabel} added a timeline event.`
        },
        ...data.providerAccess.logs
      ]
    });
    setProviderTimelineTitle("");
    setProviderTimelineDate("");
    setProviderTimelineNotes("");
    setProviderTimelineCategory("diagnosis");
  };

  if (mode === "preview" && primaryGrant) {
    const included = (section: ProviderShareSection) => primaryGrant.selectedSections.includes(section);
    const openActions = data.actionItems.filter((item) => item.status === "open");
    const timeline = data.prepare.timeline.slice(0, 6);

    return (
      <ScreenShell>
        <BackButton
          onPress={() => setMode("manage")}
          accessibilityLabel="Back to provider access"
        />
        <View style={styles.header}>
          <IconBubble icon="shield" tone="blue" size={56} />
          <Text style={styles.eyebrow}>Provider Dashboard</Text>
          <Text style={styles.title}>{data.profile.name || "Patient"}</Text>
          <Text style={styles.subtitle}>{accessExpiryText(primaryGrant)}</Text>
        </View>

        {included("concerns") ? (
          <SharedSection title="Current Concerns">
            <Text style={styles.sharedBody}>
              {data.prepare.currentConcern || "No current concern shared."}
            </Text>
          </SharedSection>
        ) : null}

        {included("timeline") ? (
          <SharedSection title="Medical Timeline">
            {timeline.length ? (
              timeline.map((item) => (
                <View key={item.id} style={styles.timelineItem}>
                  <Text style={styles.timelineDate}>{item.date}</Text>
                  <View style={styles.timelineCopy}>
                    <Text style={styles.timelineTitle}>{item.title}</Text>
                    {item.notes ? <Text style={styles.timelineBody}>{item.notes}</Text> : null}
                  </View>
                </View>
              ))
            ) : (
              <Text style={styles.sharedBody}>No timeline events shared.</Text>
            )}
          </SharedSection>
        ) : null}

        {included("medications") ? (
          <SharedSection title="Current Medications">
            <Text style={styles.sharedBody}>{data.profile.medications || "No medications shared."}</Text>
          </SharedSection>
        ) : null}

        {included("allergies") ? (
          <SharedSection title="Allergies">
            <Text style={styles.sharedBody}>{data.profile.allergies || "No allergies shared."}</Text>
          </SharedSection>
        ) : null}

        {included("diagnoses") ? (
          <SharedSection title="Diagnoses & History">
            <Text style={styles.sharedBody}>
              {[
                data.profile.existingMedicalConditions,
                data.profile.chronicMedicalConditions,
                data.profile.significantPastIllnesses,
                data.profile.previousSurgeries
              ]
                .filter(Boolean)
                .join("\n") || "No diagnoses or history shared."}
            </Text>
          </SharedSection>
        ) : null}

        {included("documents") ? (
          <SharedSection title="Medical Documents">
            <Text style={styles.sharedBody}>
              {data.document.title
                ? `${data.document.title}${data.document.summary ? `\n${data.document.summary}` : ""}`
                : "No documents shared."}
            </Text>
          </SharedSection>
        ) : null}

        {included("appointments") ? (
          <SharedSection title="Appointment Summaries">
            <Text style={styles.sharedBody}>
              {data.appointment.simpleExplanation ||
                data.appointment.appointmentNotes ||
                "No appointment summary shared."}
            </Text>
          </SharedSection>
        ) : null}

        {included("plan") ? (
          <SharedSection title="Outstanding Follow-Up Tasks">
            {openActions.length ? (
              openActions.map((item) => (
                <View key={item.id} style={styles.taskRow}>
                  <LineIcon name="check" color={colors.actionBlue} size={18} />
                  <Text style={styles.sharedBody}>{item.title}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.sharedBody}>No open follow-up tasks shared.</Text>
            )}
          </SharedSection>
        ) : null}

        {included("timeline") || included("plan") ? (
          <SharedSection title="Provider Contributions">
            {included("timeline") ? (
              <View style={styles.noteForm}>
                <Text style={styles.contributionLabel}>Add timeline event</Text>
                <FormField
                  label="Event"
                  value={providerTimelineTitle}
                  onChangeText={setProviderTimelineTitle}
                  placeholder="Blood test ordered"
                />
                <FormField
                  label="Date"
                  value={providerTimelineDate}
                  onChangeText={setProviderTimelineDate}
                  placeholder="August 3, 2026"
                />
                <View style={styles.durationRow}>
                  {(["diagnosis", "medication", "other"] as MedicalTimelineCategory[]).map((category) => {
                    const selected = category === providerTimelineCategory;
                    return (
                      <AnimatedPressable
                        key={category}
                        onPress={() => setProviderTimelineCategory(category)}
                        style={[styles.durationButton, selected ? styles.durationButtonActive : null]}
                        accessibilityLabel={`${category} timeline category`}
                      >
                        <Text style={[styles.durationText, selected ? styles.durationTextActive : null]}>
                          {category}
                        </Text>
                      </AnimatedPressable>
                    );
                  })}
                </View>
                <FormField label="Clinical detail" value={providerTimelineNotes} onChangeText={setProviderTimelineNotes} multiline />
                <PremiumButton label="Add provider timeline event" icon="check" onPress={addProviderTimelineEvent} />
              </View>
            ) : null}
            {included("plan") ? (
              <View style={styles.noteForm}>
                <Text style={styles.contributionLabel}>Add follow-up or recommendation</Text>
                <FormField
                  label="Follow-up"
                  value={providerTask}
                  onChangeText={setProviderTask}
                  placeholder="Schedule repeat blood work"
                />
                <PremiumButton label="Add to health action plan" icon="plan" onPress={addProviderTask} />
              </View>
            ) : null}
          </SharedSection>
        ) : null}

        <SharedSection title="Provider Notes">
          {activeNotes.length ? (
            activeNotes.map((note) => (
              <View key={note.id} style={styles.providerNote}>
                <Text style={styles.noteMeta}>
                  {note.author}{note.specialty ? ` · ${note.specialty}` : ""} · {note.appointmentType || "Appointment"} · {formatDate(note.createdAt)}
                </Text>
                <Text style={styles.sharedBody}>{note.text}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.sharedBody}>No provider notes yet.</Text>
          )}
          {primaryGrant.allowProviderNotes ? (
            <View style={styles.noteForm}>
              <FormField
                label="Appointment type"
                value={appointmentType}
                onChangeText={setAppointmentType}
                placeholder="Follow-up"
              />
              <FormField label="Provider note" value={providerNote} onChangeText={setProviderNote} multiline />
              <PremiumButton label="Add provider note" icon="check" onPress={addProviderNote} />
            </View>
          ) : null}
        </SharedSection>

        <PremiumButton label="Return to patient controls" variant="ghost" onPress={() => setMode("manage")} />
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <BackButton onPress={() => goTo("settings")} accessibilityLabel="Back to settings" />
      <View style={styles.header}>
        <IconBubble icon="share" tone="blue" size={56} />
        <Text style={styles.eyebrow}>Provider Access</Text>
        <Text style={styles.title}>Share on your terms</Text>
        <Text style={styles.subtitle}>Choose what a provider can view and revoke access whenever you need to.</Text>
      </View>

      {primaryGrant ? (
        <SoftCard style={styles.activeCard} tinted>
          <View style={styles.activeHeader}>
            <View>
              <Text style={styles.activeLabel}>
                {primaryGrant.duration === "ongoing" ? "Connected provider" : "Active access"}
              </Text>
              <Text style={styles.activeTitle}>{primaryGrant.providerLabel}</Text>
            </View>
            <IconBubble icon="shield" tone="success" size={40} />
          </View>
          {primaryGrant.specialty ? <Text style={styles.specialtyText}>{primaryGrant.specialty}</Text> : null}
          {primaryGrant.duration !== "ongoing" ? (
            <>
              <Text style={styles.codeLabel}>CAREBRIDGE ACCESS CODE</Text>
              <Text selectable style={styles.accessCode}>{primaryGrant.accessCode}</Text>
            </>
          ) : null}
          <Text style={styles.expiryText}>{accessExpiryText(primaryGrant)}</Text>
          <View style={styles.scopeRow}>
            {primaryGrant.selectedSections.map((section) => (
              <Text key={section} style={styles.scopeBadge}>{sectionLabel(section)}</Text>
            ))}
          </View>
          <PremiumButton label="Preview provider dashboard" icon="shield" onPress={openPreview} />
          <PremiumButton label="Revoke access" variant="ghost" onPress={() => revokeGrant(primaryGrant)} />
        </SoftCard>
      ) : null}

      <SoftCard style={styles.formCard}>
        <Text style={styles.sectionTitle}>
          {duration === "ongoing" ? "Connect a provider" : "Create provider access"}
        </Text>
        <FormField
          label="Provider or clinic"
          value={providerLabel}
          onChangeText={setProviderLabel}
          placeholder="Optional"
        />
        <FormField
          label="Specialty"
          value={providerSpecialty}
          onChangeText={setProviderSpecialty}
          placeholder="Optional"
        />

        <View style={styles.sectionBlock}>
          <Text style={styles.fieldLabel}>Share only</Text>
          <View style={styles.toggleStack}>
            {shareSections.map((section) => (
              <ProviderToggle
                key={section.key}
                label={section.label}
                value={selectedSections.includes(section.key)}
                onPress={() => toggleSection(section.key)}
              />
            ))}
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.fieldLabel}>Connection duration</Text>
          <View style={styles.durationRow}>
            {durations.map((option) => {
              const selected = option.key === duration;
              return (
                <AnimatedPressable
                  key={option.key}
                  onPress={() => setDuration(option.key)}
                  style={[styles.durationButton, selected ? styles.durationButtonActive : null]}
                  accessibilityLabel={`${option.label} access duration`}
                >
                  <Text style={[styles.durationText, selected ? styles.durationTextActive : null]}>
                    {option.label}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </View>
        </View>

        <ProviderToggle
          label="Allow provider notes"
          value={allowProviderNotes}
          onPress={() => setAllowProviderNotes((value) => !value)}
        />
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <PremiumButton
          label={
            isCreating
              ? "Creating access..."
              : duration === "ongoing"
                ? "Connect provider"
                : "Create temporary access"
          }
          icon="lock"
          disabled={isCreating}
          onPress={() => void createGrant()}
        />
      </SoftCard>

      <SoftCard style={styles.logCard}>
        <Text style={styles.sectionTitle}>Access activity</Text>
        {data.providerAccess.logs.length ? (
          data.providerAccess.logs.slice(0, 8).map((log) => (
            <View key={log.id} style={styles.logRow}>
              <LineIcon
                name={log.action === "revoked" ? "lock" : log.action === "note_added" || log.action === "timeline_added" ? "file" : "shield"}
                color={log.action === "revoked" ? colors.error : colors.actionBlue}
                size={18}
              />
              <View style={styles.logCopy}>
                <Text style={styles.logDetail}>{log.detail}</Text>
                <Text style={styles.logTime}>{formatDate(log.createdAt)}</Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.subtitle}>No provider access has been created.</Text>
        )}
      </SoftCard>

      <PremiumButton label="Back to settings" variant="ghost" onPress={() => goTo("settings")} />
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
  subtitle: {
    ...typography.body,
    color: colors.textSecondary
  },
  formCard: {
    gap: spacing.lg,
    marginBottom: spacing.lg
  },
  activeCard: {
    gap: spacing.md,
    marginBottom: spacing.lg
  },
  activeHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  },
  activeLabel: {
    ...typography.caption,
    color: colors.success
  },
  activeTitle: {
    ...typography.sectionTitle,
    color: colors.textPrimary,
    marginTop: 2
  },
  specialtyText: {
    ...typography.caption,
    color: colors.textSecondary
  },
  codeLabel: {
    ...typography.label,
    color: colors.textSecondary
  },
  accessCode: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: colors.textPrimary
  },
  expiryText: {
    ...typography.caption,
    color: colors.textSecondary
  },
  scopeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs
  },
  scopeBadge: {
    ...typography.caption,
    color: colors.actionBlue,
    backgroundColor: colors.blueWash,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    overflow: "hidden"
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.textPrimary
  },
  sectionBlock: {
    gap: spacing.sm
  },
  fieldLabel: {
    ...typography.label,
    color: colors.textSecondary,
    textTransform: "uppercase"
  },
  toggleStack: {
    gap: spacing.xs
  },
  toggleRow: {
    minHeight: 54,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.divider,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.card,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  },
  toggleRowActive: {
    backgroundColor: colors.blueWash,
    borderColor: "rgba(56, 103, 243, 0.24)"
  },
  toggleLabel: {
    ...typography.bodyStrong,
    color: colors.textPrimary,
    flex: 1
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.textTertiary,
    alignItems: "center",
    justifyContent: "center"
  },
  checkboxActive: {
    borderColor: colors.actionBlue,
    backgroundColor: colors.actionBlue
  },
  durationRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs
  },
  durationButton: {
    minHeight: 42,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.divider,
    paddingHorizontal: spacing.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card
  },
  durationButtonActive: {
    borderColor: "rgba(56, 103, 243, 0.24)",
    backgroundColor: colors.blueWash
  },
  durationText: {
    ...typography.caption,
    color: colors.textSecondary
  },
  durationTextActive: {
    color: colors.actionBlue,
    fontWeight: "700"
  },
  errorText: {
    ...typography.caption,
    color: colors.error
  },
  logCard: {
    gap: spacing.md,
    marginBottom: spacing.lg
  },
  logRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm
  },
  logCopy: {
    flex: 1
  },
  logDetail: {
    ...typography.body,
    color: colors.textPrimary
  },
  logTime: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2
  },
  sharedCard: {
    gap: spacing.sm,
    marginBottom: spacing.md
  },
  sharedTitle: {
    ...typography.sectionTitle,
    color: colors.textPrimary
  },
  sharedBody: {
    ...typography.body,
    color: colors.textSecondary
  },
  timelineItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    paddingVertical: spacing.xs
  },
  timelineDate: {
    ...typography.caption,
    color: colors.accentRose,
    width: 82
  },
  timelineCopy: {
    flex: 1,
    gap: 2
  },
  timelineTitle: {
    ...typography.bodyStrong,
    color: colors.textPrimary
  },
  timelineBody: {
    ...typography.caption,
    color: colors.textSecondary
  },
  taskRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm
  },
  providerNote: {
    gap: spacing.xs,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  noteMeta: {
    ...typography.caption,
    color: colors.accentRose
  },
  noteForm: {
    gap: spacing.md,
    marginTop: spacing.sm
  },
  contributionLabel: {
    ...typography.bodyStrong,
    color: colors.textPrimary
  }
});
