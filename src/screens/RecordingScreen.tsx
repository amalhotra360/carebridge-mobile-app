import { useMemo, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState
} from "expo-audio";
import { AIThinkingCard } from "../components/AIThinkingCard";
import { AnimatedPressable } from "../components/AnimatedPressable";
import { BackButton } from "../components/BackButton";
import { FormField } from "../components/FormField";
import { IconBubble } from "../components/IconBubble";
import { LineIcon } from "../components/LineIcon";
import { ListItem } from "../components/ListItem";
import { PremiumButton } from "../components/PremiumButton";
import { ScreenShell } from "../components/ScreenShell";
import { SoftCard } from "../components/SoftCard";
import { colors, radius, shadows, spacing, typography } from "../design/tokens";
import {
  deleteEncryptedRecordingFile,
  encryptNotesText,
  encryptRecordingFile
} from "../services/encryption";
import type { ScreenKey } from "../types/navigation";
import type { RecordingNote } from "../types/recording";

function formatDuration(milliseconds: number) {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

function createNotesFromRecording(durationMillis: number): Pick<
  RecordingNote,
  "summary" | "importantItems" | "actionItems"
> {
  const duration = formatDuration(durationMillis);
  return {
    summary:
      `Recording captured and encrypted. CareBridge created a ${duration} follow-up outline you can review alongside the original transcript.`,
    importantItems: [
      "Ask the clinician to confirm the main reason for the visit.",
      "Clarify any medication or dosage instructions before leaving.",
      "Repeat the follow-up plan back to the care team."
    ],
    actionItems: [
      "Review the generated notes today.",
      "Add confirmed follow-up steps to the action plan.",
      "Share only approved notes with a trusted caregiver."
    ]
  };
}

type RecordingScreenProps = {
  goTo: (screen: ScreenKey) => void;
  notes: RecordingNote[];
  onSaveNote: (note: RecordingNote) => void;
  onUpdateNote: (note: RecordingNote) => void;
  onDeleteNote: (id: string) => void;
};

export function RecordingScreen({
  goTo,
  notes,
  onSaveNote,
  onUpdateNote,
  onDeleteNote
}: RecordingScreenProps) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder, 250);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);
  const [transcriptDraft, setTranscriptDraft] = useState("");
  const latestNote = notes[0];
  const hasTranscript = Boolean(latestNote?.transcript?.trim());

  const meterWidth = useMemo<`${number}%`>(() => {
    const metering = typeof recorderState.metering === "number" ? recorderState.metering : -80;
    return `${Math.max(12, Math.min(100, ((metering + 80) / 80) * 100))}%`;
  }, [recorderState.metering]);

  const startRecording = async () => {
    setError(null);
    const permission = await requestRecordingPermissionsAsync();
    if (!permission.granted) {
      setError("Microphone permission is required to record appointment audio.");
      return;
    }

    await setAudioModeAsync({
      allowsRecording: true,
      playsInSilentMode: true
    });

    await recorder.prepareToRecordAsync();
    recorder.record();
  };

  const stopRecording = async () => {
    setError(null);
    setIsProcessing(true);
    try {
      const durationMillis = recorderState.durationMillis;
      await recorder.stop();
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true
      });

      const uri = recorder.uri;
      if (!uri) {
        throw new Error("The recording file was not available after stopping.");
      }

      const encrypted = await encryptRecordingFile(uri);
      const noteDraft = createNotesFromRecording(durationMillis);
      const encryptedNoteFingerprint = await encryptNotesText(
        JSON.stringify(noteDraft)
      );

      onSaveNote({
        id: encrypted.fingerprint,
        title: "Appointment recording notes",
        recordedAt: new Date().toISOString(),
        durationMillis,
        encryptedUri: encrypted.encryptedUri,
        fingerprint: encrypted.fingerprint,
        encryptedNoteFingerprint,
        transcript: "",
        ...noteDraft
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Recording could not be saved.");
    } finally {
      setIsProcessing(false);
    }
  };

  const openTranscript = () => {
    if (!latestNote) return;
    setTranscriptDraft(latestNote.transcript ?? "");
    setShowTranscript(true);
  };

  const saveTranscript = () => {
    if (!latestNote) return;
    onUpdateNote({
      ...latestNote,
      transcript: transcriptDraft.trim(),
      transcriptUpdatedAt: new Date().toISOString()
    });
    setShowTranscript(false);
  };

  const deleteTranscript = () => {
    if (!latestNote) return;
    Alert.alert("Delete transcript?", "The recording and CareBridge summary will stay saved.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete transcript",
        style: "destructive",
        onPress: () => {
          onUpdateNote({
            ...latestNote,
            transcript: "",
            transcriptUpdatedAt: new Date().toISOString()
          });
          setTranscriptDraft("");
        }
      }
    ]);
  };

  const deleteRecording = () => {
    if (!latestNote) return;
    Alert.alert(
      "Delete recording?",
      "This permanently deletes the encrypted audio, transcript, summary, and notes for this visit.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete recording",
          style: "destructive",
          onPress: () => {
            void (async () => {
              setIsDeleting(true);
              setError(null);
              try {
                await deleteEncryptedRecordingFile(latestNote.encryptedUri);
                onDeleteNote(latestNote.id);
                setShowTranscript(false);
              } catch (caught) {
                setError(
                  caught instanceof Error ? caught.message : "Recording could not be deleted."
                );
              } finally {
                setIsDeleting(false);
              }
            })();
          }
        }
      ]
    );
  };

  if (showTranscript && latestNote) {
    return (
      <ScreenShell>
        <BackButton
          onPress={() => setShowTranscript(false)}
          accessibilityLabel="Back to recording workspace"
        />
        <View style={styles.header}>
          <IconBubble icon="file" tone="blue" size={56} />
          <Text style={styles.eyebrow}>Full Transcript</Text>
          <Text style={styles.title}>Keep the original words</Text>
          <Text style={styles.body}>Saved inside your encrypted CareBridge vault.</Text>
        </View>

        <SoftCard style={styles.transcriptMetaCard} tinted>
          <View style={styles.transcriptMetaRow}>
            <Text style={styles.transcriptMetaLabel}>RECORDING</Text>
            <Text style={styles.transcriptMetaValue}>{formatDuration(latestNote.durationMillis)}</Text>
          </View>
          <View style={styles.transcriptMetaRow}>
            <Text style={styles.transcriptMetaLabel}>RECORDED</Text>
            <Text style={styles.transcriptMetaValue}>
              {new Date(latestNote.recordedAt).toLocaleString()}
            </Text>
          </View>
        </SoftCard>

        <SoftCard style={styles.summaryCard}>
          <Text style={styles.transcriptSectionLabel}>CAREBRIDGE SUMMARY</Text>
          <Text style={styles.summary}>{latestNote.summary}</Text>
        </SoftCard>

        <SoftCard style={styles.transcriptEditorCard}>
          <Text style={styles.transcriptSectionLabel}>ORIGINAL TRANSCRIPT</Text>
          <FormField
            label="Transcript"
            value={transcriptDraft}
            onChangeText={setTranscriptDraft}
            placeholder="[00:00] Doctor: ...\n[00:08] You: ..."
            multiline
          />
          <PremiumButton label="Save transcript" icon="check" onPress={saveTranscript} />
          {hasTranscript ? (
            <AnimatedPressable
              onPress={deleteTranscript}
              style={styles.deleteTranscriptButton}
              accessibilityLabel="Delete transcript"
            >
              <Text style={styles.deleteTranscriptText}>Delete transcript</Text>
            </AnimatedPressable>
          ) : null}
        </SoftCard>

        <PremiumButton
          label="Back to recording"
          variant="ghost"
          onPress={() => setShowTranscript(false)}
        />
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <BackButton onPress={() => goTo("home")} accessibilityLabel="Back to home" />
      <View style={styles.header}>
        <IconBubble icon="mic" tone="blue" size={60} />
        <Text style={styles.eyebrow}>Recording Workspace</Text>
        <Text style={styles.title}>Capture a consented visit and organize the notes</Text>
        <Text style={styles.body}>
          Audio is encrypted on your device before it is stored. The raw file is deleted after encryption.
        </Text>
      </View>

      <SoftCard style={styles.consentCard}>
        <View style={styles.consentIcon}>
          <LineIcon name="shield" color={colors.actionBlue} size={22} />
        </View>
        <Text style={styles.consentText}>
          Make sure to ask for consent from your doctor to record their voice.
        </Text>
      </SoftCard>

      <SoftCard floating style={styles.recorderCard}>
        <View style={styles.recorderStatus}>
          <View style={styles.statusIndicator} />
          <Text style={styles.statusText}>
            {recorderState.isRecording ? "Recording securely" : "Encrypted recorder ready"}
          </Text>
        </View>

        <View style={styles.timerWrap}>
          <Text style={styles.timer}>{formatDuration(recorderState.durationMillis)}</Text>
          <Text style={styles.timerLabel}>
            {recorderState.isRecording ? "Recording in progress" : "Ready to record"}
          </Text>
        </View>

        <View style={styles.meterTrack}>
          <View style={[styles.meterFill, { width: meterWidth }]} />
        </View>

        <AnimatedPressable
          onPress={recorderState.isRecording ? stopRecording : startRecording}
          style={[
            styles.recordButton,
            recorderState.isRecording ? styles.recordButtonActive : null
          ]}
          accessibilityLabel={recorderState.isRecording ? "Stop recording" : "Start recording"}
        >
          <LineIcon
            name={recorderState.isRecording ? "check" : "mic"}
            color={colors.white}
            size={32}
          />
        </AnimatedPressable>

        <Text style={styles.recordHint}>
          {recorderState.isRecording
            ? "Tap when the appointment conversation is finished."
            : "Tap once everyone has agreed to be recorded."}
        </Text>
      </SoftCard>

      {isProcessing ? (
        <View style={styles.processingStack}>
          <AIThinkingCard message="Encrypting the recording on this device..." />
          <AIThinkingCard message="Creating a clear follow-up outline..." />
        </View>
      ) : null}

      {error ? (
        <SoftCard style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
        </SoftCard>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Latest notes</Text>
        {latestNote ? (
          <SoftCard>
            <View style={styles.encryptedRow}>
              <IconBubble icon="lock" tone="success" size={44} />
              <View style={styles.encryptedCopy}>
                <Text style={styles.noteTitle}>{latestNote.title}</Text>
                <Text style={styles.noteMeta}>
                  {formatDuration(latestNote.durationMillis)} | encrypted on this device
                </Text>
              </View>
            </View>
            <Text style={styles.summary}>{latestNote.summary}</Text>
            {latestNote.importantItems.map((item) => (
              <ListItem key={item} title={item} tone="blue" />
            ))}
            <View style={styles.transcriptPreviewRow}>
              <View style={styles.transcriptPreviewCopy}>
                <Text style={styles.transcriptPreviewTitle}>Full transcript</Text>
                <Text style={styles.transcriptPreviewDetail}>
                  {hasTranscript ? "Original transcript saved" : "Add the original conversation"}
                </Text>
              </View>
              <AnimatedPressable
                onPress={openTranscript}
                style={styles.transcriptOpenButton}
                accessibilityLabel={hasTranscript ? "View full transcript" : "Add full transcript"}
              >
                <LineIcon name="arrow" color={colors.actionBlue} size={18} />
              </AnimatedPressable>
            </View>
            <Text style={styles.fingerprint}>
              Encrypted file fingerprint: {latestNote.fingerprint.slice(0, 18)}...
            </Text>
            <AnimatedPressable
              disabled={isDeleting}
              onPress={deleteRecording}
              style={styles.deleteRecordingButton}
              accessibilityLabel="Delete recording"
            >
              <Text style={styles.deleteRecordingText}>
                {isDeleting ? "Deleting recording..." : "Delete recording"}
              </Text>
            </AnimatedPressable>
          </SoftCard>
        ) : (
          <SoftCard>
            <Text style={styles.emptyText}>
              Record an appointment to save a private follow-up outline here.
            </Text>
          </SoftCard>
        )}
      </View>

      <PremiumButton
        label="Open Health Action Plan"
        icon="plan"
        variant="pink"
        onPress={() => goTo("plan")}
      />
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
  body: {
    ...typography.body,
    color: colors.textSecondary
  },
  consentCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.lg,
    borderColor: "rgba(56, 103, 243, 0.16)"
  },
  consentIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.blueWash,
    alignItems: "center",
    justifyContent: "center"
  },
  consentText: {
    ...typography.bodyStrong,
    color: colors.textPrimary,
    flex: 1
  },
  recorderCard: {
    alignItems: "center",
    gap: spacing.lg
  },
  recorderStatus: {
    minHeight: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.divider,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.success
  },
  statusText: {
    ...typography.caption,
    color: colors.textSecondary
  },
  timerWrap: {
    alignItems: "center"
  },
  timer: {
    fontSize: 58,
    lineHeight: 64,
    fontWeight: "700",
    color: colors.textPrimary,
    letterSpacing: 0
  },
  timerLabel: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs
  },
  meterTrack: {
    width: "100%",
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.backgroundSecondary,
    overflow: "hidden"
  },
  meterFill: {
    height: "100%",
    borderRadius: radius.pill,
    backgroundColor: colors.accentPink
  },
  recordButton: {
    width: 92,
    height: 92,
    borderRadius: radius.pill,
    backgroundColor: colors.actionBlue,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.floating
  },
  recordButtonActive: {
    backgroundColor: colors.error
  },
  recordHint: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: "center"
  },
  processingStack: {
    gap: spacing.sm,
    marginTop: spacing.lg
  },
  errorCard: {
    marginTop: spacing.lg,
    borderColor: "rgba(255, 90, 95, 0.3)"
  },
  errorText: {
    ...typography.body,
    color: colors.error
  },
  section: {
    marginTop: spacing.xl,
    gap: spacing.sm
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.textPrimary
  },
  encryptedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.md
  },
  encryptedCopy: {
    flex: 1
  },
  noteTitle: {
    ...typography.cardTitle,
    color: colors.textPrimary
  },
  noteMeta: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2
  },
  summary: {
    ...typography.body,
    color: colors.textPrimary,
    marginBottom: spacing.sm
  },
  transcriptPreviewRow: {
    minHeight: 62,
    marginTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingTop: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  transcriptPreviewCopy: {
    flex: 1
  },
  transcriptPreviewTitle: {
    ...typography.bodyStrong,
    color: colors.textPrimary
  },
  transcriptPreviewDetail: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2
  },
  transcriptOpenButton: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.blueWash,
    alignItems: "center",
    justifyContent: "center"
  },
  fingerprint: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.md
  },
  deleteRecordingButton: {
    minHeight: 40,
    alignSelf: "flex-start",
    justifyContent: "center",
    marginTop: spacing.sm
  },
  deleteRecordingText: {
    ...typography.caption,
    color: colors.error
  },
  transcriptMetaCard: {
    gap: spacing.sm,
    marginBottom: spacing.md
  },
  transcriptMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  },
  transcriptMetaLabel: {
    ...typography.label,
    color: colors.textSecondary
  },
  transcriptMetaValue: {
    ...typography.caption,
    color: colors.textPrimary,
    textAlign: "right",
    flexShrink: 1
  },
  summaryCard: {
    gap: spacing.sm,
    marginBottom: spacing.md
  },
  transcriptEditorCard: {
    gap: spacing.md,
    marginBottom: spacing.lg
  },
  transcriptSectionLabel: {
    ...typography.label,
    color: colors.accentRose
  },
  deleteTranscriptButton: {
    minHeight: 40,
    justifyContent: "center",
    alignSelf: "flex-start"
  },
  deleteTranscriptText: {
    ...typography.caption,
    color: colors.error
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center"
  }
});
