export type RecordingNote = {
  id: string;
  title: string;
  recordedAt: string;
  durationMillis: number;
  encryptedUri: string;
  fingerprint: string;
  encryptedNoteFingerprint: string;
  summary: string;
  importantItems: string[];
  actionItems: string[];
  transcript?: string;
  transcriptUpdatedAt?: string;
};
