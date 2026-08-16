import { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { AnimatedPressable } from "../components/AnimatedPressable";
import { BackButton } from "../components/BackButton";
import { FormField } from "../components/FormField";
import { IconBubble } from "../components/IconBubble";
import { LineIcon, type LineIconName } from "../components/LineIcon";
import { PremiumButton } from "../components/PremiumButton";
import { ScreenShell } from "../components/ScreenShell";
import { SoftCard } from "../components/SoftCard";
import { colors, radius, shadows, spacing, typography } from "../design/tokens";
import type { PrepareWorkspace, ProviderNote, UserProfile } from "../types/appData";
import type { ActionItem, MedicalTimelineCategory, TimelineItem } from "../types/health";
import type { ScreenKey } from "../types/navigation";

type PrepareScreenProps = {
  data: PrepareWorkspace;
  profile: UserProfile;
  providerNotes: ProviderNote[];
  actionItems: ActionItem[];
  goTo: (screen: ScreenKey) => void;
  onAddActions: (titles: string[], source: string) => void;
  onSave: (data: PrepareWorkspace) => void;
};

type HealthInsight = {
  source: "Timeline" | "Provider note" | "Follow-up";
  text: string;
};

type CategoryMeta = {
  label: string;
  icon: LineIconName;
  tone: "rose" | "blue" | "success" | "warning";
};

const categoryOrder: MedicalTimelineCategory[] = [
  "symptom",
  "diagnosis",
  "surgery",
  "hospitalization",
  "injury",
  "medication",
  "allergy",
  "family",
  "other"
];

const categoryMeta: Record<MedicalTimelineCategory, CategoryMeta> = {
  symptom: { label: "Symptom", icon: "chat", tone: "rose" },
  diagnosis: { label: "Diagnosis", icon: "shield", tone: "blue" },
  surgery: { label: "Surgery", icon: "clipboard", tone: "blue" },
  hospitalization: { label: "Hospital", icon: "file", tone: "warning" },
  injury: { label: "Injury", icon: "shield", tone: "warning" },
  medication: { label: "Medication", icon: "pill", tone: "success" },
  allergy: { label: "Allergy", icon: "heart", tone: "rose" },
  family: { label: "Family history", icon: "share", tone: "blue" },
  other: { label: "Other", icon: "plan", tone: "rose" }
};

function linesToList(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function makeTimelineId() {
  return `timeline-${Date.now()}-${Math.round(Math.random() * 10000)}`;
}

function subtractFromDate(amount: number, unit: string) {
  const date = new Date();
  if (unit.startsWith("day")) date.setDate(date.getDate() - amount);
  if (unit.startsWith("week")) date.setDate(date.getDate() - amount * 7);
  if (unit.startsWith("month")) date.setMonth(date.getMonth() - amount);
  if (unit.startsWith("year")) date.setFullYear(date.getFullYear() - amount);
  return date;
}

function numberFromDateWord(value: string) {
  const wordMap: Record<string, number> = {
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
    ten: 10,
    eleven: 11,
    twelve: 12
  };
  return Number(value) || wordMap[value] || 0;
}

function parseTimelineDate(dateText: string) {
  const trimmed = dateText.trim();
  if (!trimmed) return new Date().toISOString();

  const lower = trimmed.toLowerCase();
  if (lower === "today") return new Date().toISOString();
  if (lower === "yesterday") {
    const date = new Date();
    date.setDate(date.getDate() - 1);
    return date.toISOString();
  }

  const agoMatch = lower.match(
    /(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s*(day|days|week|weeks|month|months|year|years)\s+ago/
  );
  if (agoMatch) {
    return subtractFromDate(numberFromDateWord(agoMatch[1]), agoMatch[2]).toISOString();
  }

  const yearOnly = trimmed.match(/^(19|20)\d{2}$/);
  if (yearOnly) return new Date(Number(trimmed), 0, 1).toISOString();

  const monthYear = trimmed.match(
    /^(jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|sept|september|oct|october|nov|november|dec|december)\s+(19|20)\d{2}$/i
  );
  if (monthYear) {
    const parsed = Date.parse(`1 ${trimmed}`);
    if (!Number.isNaN(parsed)) return new Date(parsed).toISOString();
  }

  const parsed = Date.parse(trimmed);
  return Number.isNaN(parsed) ? new Date().toISOString() : new Date(parsed).toISOString();
}

function sortTimeline(timeline: TimelineItem[]) {
  return [...timeline].sort((left, right) => {
    const rightTime = new Date(right.sortDate || right.createdAt).getTime();
    const leftTime = new Date(left.sortDate || left.createdAt).getTime();
    return rightTime - leftTime;
  });
}

function buildTimelineEvent(
  title: string,
  date: string,
  category: MedicalTimelineCategory,
  notes: string,
  existing?: TimelineItem
): TimelineItem {
  const createdAt = existing?.createdAt ?? new Date().toISOString();
  return {
    id: existing?.id ?? makeTimelineId(),
    title: title.trim(),
    date: date.trim() || "Not sure",
    category,
    notes: notes.trim(),
    authoredBy: existing?.authoredBy ?? "patient",
    providerName: existing?.providerName ?? "",
    patientNote: existing?.patientNote ?? "",
    sortDate: parseTimelineDate(date),
    createdAt
  };
}

function generateTimelineQuestions(currentConcern: string, timeline: TimelineItem[]) {
  const concern = currentConcern.toLowerCase();
  const questions: string[] = [];

  const hasDizziness = /dizz|lightheaded|fatigue|tired|weak/.test(concern);
  const ironEvent = timeline.find((event) =>
    `${event.title} ${event.notes}`.toLowerCase().match(/iron deficiency|anemia|ferritin/)
  );
  if (hasDizziness && ironEvent) {
    questions.push("Could my current dizziness or fatigue be related to my previous iron deficiency?");
    questions.push("Should I have my iron levels checked again?");
  }

  const relevantDiagnosis = timeline.find((event) => event.category === "diagnosis");
  if (currentConcern.trim() && relevantDiagnosis && relevantDiagnosis !== ironEvent) {
    questions.push(`Should we consider my history of ${relevantDiagnosis.title} when reviewing this concern?`);
  }

  const relevantInjury = timeline.find((event) =>
    event.category === "injury" || event.category === "surgery"
  );
  if (/pain|swelling|stiff|numb|tingling/.test(concern) && relevantInjury) {
    questions.push(`Could my past ${relevantInjury.title} change what we should check today?`);
  }

  if (currentConcern.trim() && timeline.length) {
    questions.push("Which timeline events should I make sure to mention first?");
  }

  return Array.from(new Set(questions));
}

function searchTerms(value: string) {
  const ignored = new Set([
    "about",
    "after",
    "again",
    "been",
    "before",
    "could",
    "during",
    "feeling",
    "from",
    "have",
    "like",
    "medical",
    "should",
    "that",
    "this",
    "with",
    "your"
  ]);
  return value
    .toLowerCase()
    .match(/[a-z][a-z-]{3,}/g)
    ?.filter((term) => !ignored.has(term)) ?? [];
}

function generateHealthInsights(
  currentConcern: string,
  timeline: TimelineItem[],
  providerNotes: ProviderNote[],
  actionItems: ActionItem[]
) {
  const insights: HealthInsight[] = [];
  const termCounts = new Map<string, number>();

  timeline.forEach((event) => {
    new Set(searchTerms(`${event.title} ${event.notes}`)).forEach((term) => {
      termCounts.set(term, (termCounts.get(term) ?? 0) + 1);
    });
  });

  const repeatedTerm = [...termCounts.entries()]
    .filter(([, count]) => count > 1)
    .sort((left, right) => right[1] - left[1])[0];
  if (repeatedTerm) {
    insights.push({
      source: "Timeline",
      text: `“${repeatedTerm[0]}” appears in ${repeatedTerm[1]} saved timeline entries.`
    });
  }

  const concernTerms = searchTerms(currentConcern);
  const relatedTerms = concernTerms.filter((term) =>
    timeline.some((event) => `${event.title} ${event.notes}`.toLowerCase().includes(term))
  );
  if (relatedTerms.length) {
    insights.push({
      source: "Timeline",
      text: `Your current concern overlaps with earlier saved history: ${Array.from(new Set(relatedTerms)).slice(0, 3).join(", ")}.`
    });
  }

  const latestProviderNote = providerNotes[0];
  if (latestProviderNote) {
    insights.push({
      source: "Provider note",
      text: `A provider note from ${latestProviderNote.author} on ${new Date(latestProviderNote.createdAt).toLocaleDateString()} is available for your next appointment.`
    });
  }

  const openActions = actionItems.filter((item) => item.status === "open");
  if (openActions.length) {
    insights.push({
      source: "Follow-up",
      text: `You have ${openActions.length} incomplete follow-up ${openActions.length === 1 ? "task" : "tasks"} in your health plan.`
    });
  }

  if (!insights.length && timeline.length) {
    insights.push({
      source: "Timeline",
      text: `Your health timeline has ${timeline.length} saved ${timeline.length === 1 ? "event" : "events"} ready to reference during appointment preparation.`
    });
  }

  return insights.slice(0, 4);
}

function answerHealthMemoryQuestion(
  question: string,
  timeline: TimelineItem[],
  profile: UserProfile,
  providerNotes: ProviderNote[],
  actionItems: ActionItem[]
) {
  const query = question.trim().toLowerCase();
  if (!query) return "Ask a question about information you have saved in CareBridge.";

  if (/medication|medicine|prescription/.test(query)) {
    return profile.medications.trim()
      ? `Your saved medication list: ${profile.medications.trim()}`
      : "I could not find a saved medication list.";
  }
  if (/allerg/.test(query)) {
    return profile.allergies.trim()
      ? `Your saved allergies: ${profile.allergies.trim()}`
      : "I could not find saved allergies.";
  }
  if (/follow.?up|task|next step/.test(query)) {
    const openItems = actionItems.filter((item) => item.status === "open");
    return openItems.length
      ? `Open follow-up tasks: ${openItems.map((item) => item.title).join("; ")}`
      : "I could not find any open follow-up tasks.";
  }
  if (/provider note|doctor note|clinician note/.test(query)) {
    const latestNote = providerNotes[0];
    return latestNote
      ? `${latestNote.author} recorded: ${latestNote.text}`
      : "I could not find any provider notes.";
  }

  const matchingEvents = timeline.filter((event) => {
    const content = `${event.title} ${event.notes}`.toLowerCase();
    const terms = searchTerms(query);
    return terms.some((term) => content.includes(term));
  });
  if (matchingEvents.length) {
    return matchingEvents
      .slice(0, 3)
      .map((event) => `${event.date}: ${event.title}${event.notes ? ` — ${event.notes}` : ""}`)
      .join("\n");
  }

  return "I could not find that in your saved health information.";
}

export function PrepareScreen({
  data,
  profile,
  providerNotes,
  actionItems,
  goTo,
  onAddActions,
  onSave
}: PrepareScreenProps) {
  const [currentConcern, setCurrentConcern] = useState(data.currentConcern);
  const [timeline, setTimeline] = useState(sortTimeline(data.timeline));
  const [questionsText, setQuestionsText] = useState(data.questions.join("\n"));
  const [notes, setNotes] = useState(data.notes);
  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventCategory, setEventCategory] = useState<MedicalTimelineCategory>("symptom");
  const [eventNotes, setEventNotes] = useState("");
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [personalNoteEventId, setPersonalNoteEventId] = useState<string | null>(null);
  const [personalNoteText, setPersonalNoteText] = useState("");
  const [saved, setSaved] = useState(false);
  const [healthQuestion, setHealthQuestion] = useState("");
  const [healthAnswer, setHealthAnswer] = useState<string | null>(null);

  useEffect(() => {
    setCurrentConcern(data.currentConcern);
    setTimeline(sortTimeline(data.timeline));
    setQuestionsText(data.questions.join("\n"));
    setNotes(data.notes);
  }, [data]);

  const timelineQuestions = useMemo(
    () => generateTimelineQuestions(currentConcern, timeline),
    [currentConcern, timeline]
  );
  const healthInsights = useMemo(
    () => generateHealthInsights(currentConcern, timeline, providerNotes, actionItems),
    [actionItems, currentConcern, providerNotes, timeline]
  );

  const clearEventDraft = () => {
    setEventTitle("");
    setEventDate("");
    setEventCategory("symptom");
    setEventNotes("");
    setEditingEventId(null);
  };

  const buildDraft = (nextTimeline = timeline): PrepareWorkspace => ({
    currentConcern: currentConcern.trim(),
    timeline: sortTimeline(nextTimeline),
    questions: linesToList(questionsText),
    notes: notes.trim()
  });

  const saveDraft = () => {
    onSave(buildDraft());
    setSaved(true);
  };

  const saveEvent = () => {
    if (!eventTitle.trim()) return;

    const existing = timeline.find((event) => event.id === editingEventId);
    const nextEvent = buildTimelineEvent(
      eventTitle,
      eventDate,
      eventCategory,
      eventNotes,
      existing
    );
    const nextTimeline = sortTimeline(
      existing
        ? timeline.map((event) => (event.id === existing.id ? nextEvent : event))
        : [nextEvent, ...timeline]
    );
    const nextConcern =
      !currentConcern.trim() && eventCategory === "symptom" ? nextEvent.title : currentConcern;

    setTimeline(nextTimeline);
    setExpandedId(nextEvent.id);
    setCurrentConcern(nextConcern);
    onSave({
      ...buildDraft(nextTimeline),
      currentConcern: nextConcern.trim()
    });
    clearEventDraft();
    setSaved(true);
  };

  const editEvent = (event: TimelineItem) => {
    setEditingEventId(event.id);
    setEventTitle(event.title);
    setEventDate(event.date);
    setEventCategory(event.category);
    setEventNotes(event.notes);
    setExpandedId(event.id);
    setSaved(false);
  };

  const deleteEvent = (eventId: string) => {
    const nextTimeline = timeline.filter((event) => event.id !== eventId);
    setTimeline(nextTimeline);
    if (expandedId === eventId) setExpandedId(null);
    if (editingEventId === eventId) clearEventDraft();
    onSave(buildDraft(nextTimeline));
    setSaved(true);
  };

  const startPersonalNote = (event: TimelineItem) => {
    setPersonalNoteEventId(event.id);
    setPersonalNoteText(event.patientNote ?? "");
  };

  const savePersonalNote = () => {
    if (!personalNoteEventId) return;
    const nextTimeline = timeline.map((event) =>
      event.id === personalNoteEventId ? { ...event, patientNote: personalNoteText.trim() } : event
    );
    setTimeline(nextTimeline);
    onSave(buildDraft(nextTimeline));
    setPersonalNoteEventId(null);
    setPersonalNoteText("");
    setSaved(true);
  };

  const addSuggestionsToQuestions = () => {
    const existingQuestions = linesToList(questionsText);
    const mergedQuestions = Array.from(new Set([...existingQuestions, ...timelineQuestions]));
    setQuestionsText(mergedQuestions.join("\n"));
    onSave({
      ...buildDraft(),
      questions: mergedQuestions
    });
    setSaved(true);
  };

  const addQuestionsToPlan = () => {
    const draft = buildDraft();
    onSave(draft);
    if (draft.questions.length) {
      onAddActions(draft.questions, "Visit questions");
      goTo("plan");
    }
  };

  const searchHealthMemory = () => {
    setHealthAnswer(
      answerHealthMemoryQuestion(healthQuestion, timeline, profile, providerNotes, actionItems)
    );
  };

  return (
    <ScreenShell>
      <BackButton onPress={() => goTo("home")} accessibilityLabel="Back to home" />
      <View style={styles.header}>
        <IconBubble icon="clipboard" tone="rose" size={56} />
        <Text style={styles.eyebrow}>Prepare for Appointment</Text>
        <Text style={styles.title}>Build your medical timeline</Text>
      </View>

      <SoftCard style={styles.formCard}>
        <FormField
          label="Main concern for this visit"
          value={currentConcern}
          onChangeText={setCurrentConcern}
          multiline
        />
        <FormField
          label="New concern or medical event"
          value={eventTitle}
          onChangeText={setEventTitle}
          placeholder="Fatigue and dizziness began"
        />
        <FormField
          label="When did it begin or occur?"
          value={eventDate}
          onChangeText={setEventDate}
          placeholder="July 2026, 03/14/2025, two weeks ago"
        />

        <View style={styles.categoryGrid}>
          {categoryOrder.map((category) => {
            const selected = category === eventCategory;
            return (
              <AnimatedPressable
                key={category}
                onPress={() => setEventCategory(category)}
                style={[styles.categoryPill, selected ? styles.categoryPillActive : null]}
                accessibilityLabel={`${categoryMeta[category].label} category`}
              >
                <Text style={[styles.categoryText, selected ? styles.categoryTextActive : null]}>
                  {categoryMeta[category].label}
                </Text>
              </AnimatedPressable>
            );
          })}
        </View>

        <FormField label="Notes" value={eventNotes} onChangeText={setEventNotes} multiline />

        <PremiumButton
          label={editingEventId ? "Save timeline event" : "Add to timeline"}
          icon="check"
          onPress={saveEvent}
        />
        {editingEventId ? (
          <PremiumButton label="Cancel edit" variant="ghost" onPress={clearEventDraft} />
        ) : null}
      </SoftCard>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Medical Timeline</Text>
        {timeline.length ? (
          <View style={styles.timelineStack}>
            {timeline.map((event, index) => {
              const meta = categoryMeta[event.category];
              const expanded = expandedId === event.id;
              return (
                <View key={event.id} style={styles.timelineRow}>
                  <View style={styles.timelineRail}>
                    <View style={styles.timelineDot}>
                      <LineIcon name={meta.icon} color={colors.accentRose} size={16} />
                    </View>
                    {index < timeline.length - 1 ? <View style={styles.timelineLine} /> : null}
                  </View>
                  <AnimatedPressable
                    onPress={() => setExpandedId(expanded ? null : event.id)}
                    style={styles.timelineCard}
                    pressedStyle={styles.timelineCardPressed}
                    accessibilityLabel={`${event.title} timeline event`}
                  >
                    <View style={styles.timelineHeader}>
                      <View style={styles.timelineCopy}>
                        <Text style={styles.timelineDate}>{event.date}</Text>
                        <Text style={styles.timelineTitle}>{event.title}</Text>
                      </View>
                      <Text style={styles.categoryBadge}>{meta.label}</Text>
                    </View>

                    {expanded ? (
                      <View style={styles.expandedContent}>
                        {event.authoredBy === "provider" ? (
                          <>
                            <Text style={styles.providerAddedText}>
                              Provider added{event.providerName ? ` by ${event.providerName}` : ""}
                            </Text>
                            {event.patientNote ? (
                              <Text style={styles.patientNoteText}>Your note: {event.patientNote}</Text>
                            ) : null}
                            <AnimatedPressable
                              onPress={() => startPersonalNote(event)}
                              style={styles.textButton}
                              accessibilityLabel={`Add a personal note to ${event.title}`}
                            >
                              <Text style={styles.textButtonLabel}>Add personal note</Text>
                            </AnimatedPressable>
                          </>
                        ) : null}
                        {event.notes ? <Text style={styles.timelineNotes}>{event.notes}</Text> : null}
                        {event.authoredBy !== "provider" ? (
                          <View style={styles.rowActions}>
                            <AnimatedPressable
                              onPress={() => editEvent(event)}
                              style={styles.textButton}
                              accessibilityLabel={`Edit ${event.title}`}
                            >
                              <Text style={styles.textButtonLabel}>Edit</Text>
                            </AnimatedPressable>
                            <AnimatedPressable
                              onPress={() => deleteEvent(event.id)}
                              style={styles.textButton}
                              accessibilityLabel={`Delete ${event.title}`}
                            >
                              <Text style={styles.deleteText}>Delete</Text>
                            </AnimatedPressable>
                          </View>
                        ) : null}
                      </View>
                    ) : null}
                  </AnimatedPressable>
                </View>
              );
            })}
          </View>
        ) : (
          <SoftCard>
            <Text style={styles.emptyText}>Add your first concern, diagnosis, surgery, injury, or other medical event.</Text>
          </SoftCard>
        )}
      </View>

      {personalNoteEventId ? (
        <SoftCard style={styles.formCard}>
          <Text style={styles.sectionTitle}>Your note</Text>
          <FormField label="Personal note" value={personalNoteText} onChangeText={setPersonalNoteText} multiline />
          <PremiumButton label="Save personal note" icon="check" onPress={savePersonalNote} />
          <PremiumButton label="Cancel" variant="ghost" onPress={() => setPersonalNoteEventId(null)} />
        </SoftCard>
      ) : null}

      {healthInsights.length ? (
        <SoftCard style={styles.insightCard} tinted>
          <Text style={styles.sectionTitle}>Health insights</Text>
          {healthInsights.map((insight) => (
            <View key={`${insight.source}-${insight.text}`} style={styles.insightRow}>
              <LineIcon name="sparkle" color={colors.accentRose} size={18} />
              <View style={styles.insightCopy}>
                <Text style={styles.insightSource}>{insight.source}</Text>
                <Text style={styles.insightText}>{insight.text}</Text>
              </View>
            </View>
          ))}
          <Text style={styles.safetyText}>
            Based only on your saved records. These observations do not diagnose or replace clinical advice.
          </Text>
        </SoftCard>
      ) : null}

      {timelineQuestions.length ? (
        <SoftCard style={styles.suggestionCard}>
          <Text style={styles.sectionTitle}>Timeline-informed questions</Text>
          {timelineQuestions.map((question) => (
            <View key={question} style={styles.questionRow}>
              <LineIcon name="sparkle" color={colors.accentRose} size={18} />
              <Text style={styles.questionText}>{question}</Text>
            </View>
          ))}
          <Text style={styles.safetyText}>
            These questions use your timeline as context only. CareBridge does not diagnose.
          </Text>
          <PremiumButton
            label="Add suggestions to questions"
            icon="check"
            variant="pink"
            onPress={addSuggestionsToQuestions}
          />
        </SoftCard>
      ) : null}

      <SoftCard style={styles.formCard}>
        <FormField
          label="Questions for the doctor"
          value={questionsText}
          onChangeText={setQuestionsText}
          multiline
        />
        <FormField label="Visit notes" value={notes} onChangeText={setNotes} multiline />

        <PremiumButton label="Save visit brief" icon="check" onPress={saveDraft} />
        <PremiumButton
          label="Add questions to plan"
          icon="plan"
          variant="pink"
          onPress={addQuestionsToPlan}
        />
        {saved ? <Text style={styles.savedText}>Saved securely.</Text> : null}
      </SoftCard>

      <SoftCard style={styles.formCard}>
        <Text style={styles.sectionTitle}>Ask your health memory</Text>
        <FormField
          label="Question"
          value={healthQuestion}
          onChangeText={setHealthQuestion}
          placeholder="When did my fatigue first begin?"
          multiline
        />
        <PremiumButton label="Search saved information" icon="sparkle" variant="pink" onPress={searchHealthMemory} />
        {healthAnswer ? <Text style={styles.memoryAnswer}>{healthAnswer}</Text> : null}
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
    gap: spacing.md,
    marginBottom: spacing.lg
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs
  },
  categoryPill: {
    minHeight: 40,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md
  },
  categoryPillActive: {
    borderColor: "rgba(56, 103, 243, 0.22)",
    backgroundColor: colors.blueWash
  },
  categoryText: {
    ...typography.caption,
    color: colors.textSecondary
  },
  categoryTextActive: {
    color: colors.actionBlue,
    fontWeight: "700"
  },
  section: {
    marginBottom: spacing.lg
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.textPrimary,
    marginBottom: spacing.sm
  },
  timelineStack: {
    gap: 0
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "stretch"
  },
  timelineRail: {
    width: 42,
    alignItems: "center"
  },
  timelineDot: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.roseWash,
    borderWidth: 1,
    borderColor: "rgba(168, 95, 115, 0.18)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2
  },
  timelineLine: {
    flex: 1,
    width: 1,
    minHeight: 76,
    backgroundColor: colors.divider
  },
  timelineCard: {
    flex: 1,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.soft
  },
  timelineCardPressed: {
    borderColor: "rgba(168, 95, 115, 0.3)"
  },
  timelineHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.md
  },
  timelineCopy: {
    flex: 1
  },
  timelineDate: {
    ...typography.caption,
    color: colors.accentRose,
    marginBottom: 3
  },
  timelineTitle: {
    ...typography.bodyStrong,
    color: colors.textPrimary
  },
  categoryBadge: {
    ...typography.caption,
    color: colors.textSecondary,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    overflow: "hidden"
  },
  expandedContent: {
    marginTop: spacing.md,
    gap: spacing.md
  },
  timelineNotes: {
    ...typography.body,
    color: colors.textSecondary
  },
  providerAddedText: {
    ...typography.caption,
    color: colors.actionBlue,
    fontWeight: "700"
  },
  patientNoteText: {
    ...typography.body,
    color: colors.textSecondary
  },
  rowActions: {
    flexDirection: "row",
    gap: spacing.md
  },
  textButton: {
    minHeight: 34,
    justifyContent: "center"
  },
  textButtonLabel: {
    ...typography.caption,
    color: colors.actionBlue
  },
  deleteText: {
    ...typography.caption,
    color: colors.error
  },
  suggestionCard: {
    gap: spacing.md,
    marginBottom: spacing.lg
  },
  insightCard: {
    gap: spacing.md,
    marginBottom: spacing.lg
  },
  insightRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm
  },
  insightCopy: {
    flex: 1,
    gap: 2
  },
  insightSource: {
    ...typography.caption,
    color: colors.accentRose,
    fontWeight: "700"
  },
  insightText: {
    ...typography.body,
    color: colors.textPrimary
  },
  questionRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm
  },
  questionText: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1
  },
  safetyText: {
    ...typography.caption,
    color: colors.textSecondary
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center"
  },
  savedText: {
    ...typography.caption,
    color: colors.success,
    textAlign: "center"
  },
  memoryAnswer: {
    ...typography.body,
    color: colors.textSecondary
  }
});
