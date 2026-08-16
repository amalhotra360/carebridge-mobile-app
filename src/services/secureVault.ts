import * as Crypto from "expo-crypto";
import * as FileSystem from "expo-file-system/legacy";
import * as SecureStore from "expo-secure-store";
import {
  createEmptyProfile,
  createInitialCareBridgeData,
  defaultSettings
} from "../data/defaultAppData";
import type {
  AuthProvider,
  CareBridgeData,
  ProviderSignInInput,
  SignUpInput,
  UserProfile
} from "../types/appData";
import type { MedicalTimelineCategory, TimelineItem } from "../types/health";
import { decryptTextWithSecret, encryptTextWithSecret } from "./encryption";

const ACCOUNT_KEY = "carebridge.local_account.v1";
const ACCOUNTS_KEY = "carebridge.local_accounts.v2";
const SESSION_KEY = "carebridge.session.v1";
const PROVIDER_SECRET_KEY = "carebridge.provider_secret.v1";
const VAULT_DIRECTORY = `${FileSystem.documentDirectory}carebridge-vault/`;
const VAULT_FILE = `${VAULT_DIRECTORY}vault.carebridge.enc`;

export type StoredAccount = {
  version: 1;
  email: string;
  name: string;
  provider: AuthProvider;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
  vaultId?: string;
};

type StoredSession = {
  version: 1;
  email: string;
  provider: AuthProvider;
  vaultSecret: string;
  onboardingComplete?: boolean;
  profileName?: string;
  firstName?: string;
  lastName?: string;
  createdAt: string;
  updatedAt?: string;
};

export type VaultSession = {
  account: StoredAccount;
  data: CareBridgeData;
  vaultSecret: string;
};

export type VaultSessionPreview = {
  account: StoredAccount;
  data: CareBridgeData;
  vaultSecret: string;
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function normalizeStoredAccount(account: Partial<StoredAccount>): StoredAccount {
  return {
    version: 1,
    email: normalizeEmail(account.email ?? ""),
    name: account.name ?? "",
    provider: account.provider ?? "email",
    passwordSalt: account.passwordSalt ?? "",
    passwordHash: account.passwordHash ?? "",
    createdAt: account.createdAt ?? new Date().toISOString(),
    updatedAt: account.updatedAt ?? account.createdAt ?? new Date().toISOString(),
    vaultId: account.vaultId?.trim() || undefined
  };
}

function vaultFileFor(account: StoredAccount) {
  return account.vaultId
    ? `${VAULT_DIRECTORY}${account.vaultId}.carebridge.enc`
    : VAULT_FILE;
}

function stripRetiredTranslationData(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(stripRetiredTranslationData);
  }

  if (!value || typeof value !== "object") {
    return value;
  }

  const record = value as Record<string, unknown>;
  return Object.fromEntries(
    Object.entries(record)
      .filter(([key]) => !["translations", "translation", "transcriptTranslation", "medicalExplanationLanguage"].includes(key))
      .map(([key, child]) => [key, stripRetiredTranslationData(child)])
  );
}

function normalizeProfile(profile: UserProfile): UserProfile {
  const nextProfile = {
    ...createEmptyProfile(profile.email),
    ...profile
  };
  const firstName = nextProfile.firstName.trim() || nextProfile.name.trim();
  const lastName = nextProfile.lastName.trim();
  const preferredName = nextProfile.preferredName.trim();
  const displayName = preferredName || [firstName, lastName].filter(Boolean).join(" ");

  return {
    ...nextProfile,
    name: displayName || nextProfile.name.trim(),
    firstName,
    lastName,
    preferredName,
    email: normalizeEmail(nextProfile.email),
    dateOfBirth: nextProfile.dateOfBirth.trim(),
    biologicalSex: nextProfile.biologicalSex.trim(),
    pronouns: nextProfile.pronouns.trim(),
    preferredLanguage: nextProfile.preferredLanguage.trim() || "English",
    phoneNumber: nextProfile.phoneNumber.trim(),
    countryRegion: nextProfile.countryRegion.trim() || "United States",
    timeZone: nextProfile.timeZone.trim() || "America/Los_Angeles",
    emergencyContact: nextProfile.emergencyContact.trim(),
    emergencyContactFullName: nextProfile.emergencyContactFullName.trim(),
    emergencyContactRelationship: nextProfile.emergencyContactRelationship.trim(),
    emergencyContactPhone: nextProfile.emergencyContactPhone.trim(),
    caregiverAccessPreference: nextProfile.caregiverAccessPreference.trim(),
    height: nextProfile.height.trim(),
    bloodType: nextProfile.bloodType.trim(),
    existingMedicalConditions: nextProfile.existingMedicalConditions.trim(),
    chronicMedicalConditions: nextProfile.chronicMedicalConditions.trim(),
    previousSurgeries: nextProfile.previousSurgeries.trim(),
    significantPastIllnesses: nextProfile.significantPastIllnesses.trim(),
    familyMedicalHistory: nextProfile.familyMedicalHistory.trim(),
    smokingStatus: nextProfile.smokingStatus.trim(),
    alcoholUse: nextProfile.alcoholUse.trim(),
    physicalActivityLevel: nextProfile.physicalActivityLevel.trim(),
    primaryCarePhysician: nextProfile.primaryCarePhysician.trim(),
    preferredPharmacy: nextProfile.preferredPharmacy.trim(),
    healthInsuranceProvider: nextProfile.healthInsuranceProvider.trim(),
    largerText: Boolean(nextProfile.largerText),
    voiceGuidance: Boolean(nextProfile.voiceGuidance),
    highContrastMode: Boolean(nextProfile.highContrastMode),
    canShareWithCaregiver: Boolean(nextProfile.canShareWithCaregiver),
    age: nextProfile.age.trim(),
    weight: nextProfile.weight.trim(),
    medications: nextProfile.medications.trim(),
    allergies: nextProfile.allergies.trim(),
    priorMedicalConcerns: nextProfile.priorMedicalConcerns.trim(),
    ongoingMedicalConcerns: nextProfile.ongoingMedicalConcerns.trim()
  };
}

async function randomSalt() {
  const bytes = await Crypto.getRandomBytesAsync(24);
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function randomSecret() {
  return `${await randomSalt()}.${await randomSalt()}`;
}

async function passwordHash(email: string, password: string, salt: string) {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${normalizeEmail(email)}.${salt}.${password}`
  );
}

function vaultSecret(email: string, password: string, salt: string) {
  return `${normalizeEmail(email)}.${salt}.${password}`;
}

function createAccountPreviewData(account: StoredAccount, session?: Partial<StoredSession>) {
  const profileName = session?.profileName?.trim() || account.name.trim();
  const nameParts = profileName.split(" ").filter(Boolean);
  const firstName = session?.firstName?.trim() || nameParts[0] || profileName;
  const lastName = session?.lastName?.trim() || nameParts.slice(1).join(" ");
  const profile = normalizeProfile({
    ...createEmptyProfile(account.email),
    name: profileName || firstName,
    firstName,
    lastName
  });
  const data = createInitialCareBridgeData(profile);

  return {
    ...data,
    onboardingComplete: session?.onboardingComplete ?? true,
    updatedAt: session?.updatedAt ?? account.updatedAt
  };
}

async function getStoredSessionForAccount(account: StoredAccount): Promise<StoredSession | null> {
  const serialized = await SecureStore.getItemAsync(SESSION_KEY);
  if (!serialized) return null;

  const session = JSON.parse(serialized) as StoredSession;
  if (normalizeEmail(session.email) !== account.email || !session.vaultSecret) {
    await clearStoredSession();
    return null;
  }

  return session;
}

async function ensureVaultDirectory() {
  await FileSystem.makeDirectoryAsync(VAULT_DIRECTORY, { intermediates: true });
}

function migrateTimeline(timeline: unknown): TimelineItem[] {
  if (!Array.isArray(timeline)) return [];

  return timeline
    .map((item, index): TimelineItem | null => {
      const value = item as Partial<TimelineItem> & { label?: string; detail?: string };
      if (value.title && value.date && value.category && value.createdAt) {
        return {
          id: value.id ?? `timeline-migrated-${index}`,
          title: value.title,
          date: value.date,
          category: value.category as MedicalTimelineCategory,
          notes: value.notes ?? "",
          authoredBy:
            value.authoredBy === "provider" ? ("provider" as const) : ("patient" as const),
          providerName: value.providerName ?? "",
          patientNote: value.patientNote ?? "",
          sortDate: value.sortDate ?? value.createdAt,
          createdAt: value.createdAt
        };
      }

      if (value.label || value.detail) {
        const createdAt = new Date().toISOString();
        return {
          id: `timeline-legacy-${index}`,
          title: value.label ?? "Medical history",
          date: "Not sure",
          category: "other" as const,
          notes: value.detail ?? "",
          authoredBy: "patient" as const,
          providerName: "",
          patientNote: "",
          sortDate: createdAt,
          createdAt
        };
      }

      return null;
    })
    .filter((item): item is TimelineItem => Boolean(item));
}

async function getLegacyStoredAccount() {
  const serialized = await SecureStore.getItemAsync(ACCOUNT_KEY);
  if (!serialized) return null;
  return normalizeStoredAccount(JSON.parse(serialized) as Partial<StoredAccount>);
}

async function saveStoredAccounts(accounts: StoredAccount[]) {
  await SecureStore.setItemAsync(ACCOUNTS_KEY, JSON.stringify(accounts), {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY
  });
}

async function setActiveAccount(account: StoredAccount) {
  await SecureStore.setItemAsync(ACCOUNT_KEY, JSON.stringify(account), {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY
  });
}

export async function getStoredAccounts() {
  const serialized = await SecureStore.getItemAsync(ACCOUNTS_KEY);
  if (serialized) {
    const parsed = JSON.parse(serialized) as Partial<StoredAccount>[];
    return Array.isArray(parsed) ? parsed.map(normalizeStoredAccount) : [];
  }

  const legacyAccount = await getLegacyStoredAccount();
  if (!legacyAccount) return [];

  await saveStoredAccounts([legacyAccount]);
  return [legacyAccount];
}

async function getStoredAccountByEmail(email: string) {
  const normalizedEmail = normalizeEmail(email);
  const accounts = await getStoredAccounts();
  return accounts.find((account) => account.email === normalizedEmail) ?? null;
}

export async function getStoredAccount() {
  const activeAccount = await getLegacyStoredAccount();
  if (activeAccount) return activeAccount;

  const accounts = await getStoredAccounts();
  return accounts[0] ?? null;
}

export async function createLocalAccount(input: SignUpInput): Promise<VaultSession> {
  const email = normalizeEmail(input.email);
  const password = input.password;
  const provider = input.provider ?? "email";
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  const accountName = [firstName, lastName].filter(Boolean).join(" ");

  if (!firstName) throw new Error("Enter your first name.");
  if (!lastName) throw new Error("Enter your last name.");
  if (!email) throw new Error("Enter your email.");
  if (password.length < 8) throw new Error("Use a password with at least 8 characters.");

  const existing = await getStoredAccountByEmail(email);
  if (existing) {
    throw new Error("An account already exists for this email. Use Log In to continue.");
  }

  const createdAt = new Date().toISOString();
  const passwordSalt = await randomSalt();
  const account: StoredAccount = {
    version: 1,
    email,
    name: accountName,
    provider,
    passwordSalt,
    passwordHash: await passwordHash(email, password, passwordSalt),
    createdAt,
    updatedAt: createdAt,
    vaultId: await randomSalt()
  };
  const secret = vaultSecret(email, password, passwordSalt);
  const profile = {
    ...createEmptyProfile(email),
    name: firstName,
    firstName,
    lastName
  };
  const data = createInitialCareBridgeData(profile);

  await saveStoredAccounts([...(await getStoredAccounts()), account]);
  await setActiveAccount(account);
  await saveStoredSession(account, secret, data);

  return { account, data, vaultSecret: secret };
}

export async function createProviderLocalAccount(
  input: ProviderSignInInput
): Promise<VaultSession> {
  const email = normalizeEmail(input.email ?? "");
  const firstName = input.firstName?.trim() ?? "";
  const lastName = input.lastName?.trim() ?? "";
  const accountName = [firstName, lastName].filter(Boolean).join(" ");

  if (!firstName) throw new Error("Enter your first name before continuing.");
  if (!lastName) throw new Error("Enter your last name before continuing.");
  if (!email) throw new Error("Enter your email address before continuing.");

  const existing = await getStoredAccountByEmail(email);
  if (existing) {
    if (existing.provider === input.provider) {
      await setActiveAccount(existing);
      return loginToProviderAccount(input.provider);
    }
    throw new Error("An account already exists for this email. Use Log In to continue.");
  }

  const createdAt = new Date().toISOString();
  const passwordSalt = await randomSalt();
  const secret = await randomSecret();
  const account: StoredAccount = {
    version: 1,
    email,
    name: accountName,
    provider: input.provider,
    passwordSalt,
    passwordHash: await passwordHash(email, secret, passwordSalt),
    createdAt,
    updatedAt: createdAt,
    vaultId: await randomSalt()
  };
  const profile = {
    ...createEmptyProfile(email),
    name: firstName,
    firstName,
    lastName
  };
  const data = createInitialCareBridgeData(profile);

  await saveStoredAccounts([...(await getStoredAccounts()), account]);
  await setActiveAccount(account);
  await SecureStore.setItemAsync(PROVIDER_SECRET_KEY, secret, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY
  });
  await saveStoredSession(account, vaultSecret(email, secret, passwordSalt), data);

  return { account, data, vaultSecret: vaultSecret(email, secret, passwordSalt) };
}

export async function loginToProviderAccount(
  provider: ProviderSignInInput["provider"]
): Promise<VaultSession> {
  const account = await getStoredAccount();
  if (!account) throw new Error("Create your CareBridge account first.");
  if (account.provider !== provider) {
    throw new Error(`This account was created with ${account.provider}.`);
  }

  const secret = await SecureStore.getItemAsync(PROVIDER_SECRET_KEY);
  if (!secret) {
    throw new Error("Provider session is not available on this device. Use email login.");
  }

  const nextVaultSecret = vaultSecret(account.email, secret, account.passwordSalt);
  const previousSession = await getStoredSessionForAccount(account);
  const session = {
    account,
    data: createAccountPreviewData(account, previousSession ?? { onboardingComplete: true }),
    vaultSecret: nextVaultSecret
  };
  await saveStoredSession(account, nextVaultSecret, session.data);
  return session;
}

export async function loginToLocalAccount(email: string, password: string): Promise<VaultSession> {
  const normalizedEmail = normalizeEmail(email);
  const account = await getStoredAccountByEmail(normalizedEmail);
  if (!account) throw new Error("Create your CareBridge account first.");

  const attemptedHash = await passwordHash(normalizedEmail, password, account.passwordSalt);
  if (attemptedHash !== account.passwordHash) {
    throw new Error("Email or password is incorrect.");
  }

  const secret = vaultSecret(normalizedEmail, password, account.passwordSalt);
  const previousSession = await getStoredSessionForAccount(account);
  const session = {
    account,
    data: createAccountPreviewData(account, previousSession ?? { onboardingComplete: true }),
    vaultSecret: secret
  };
  await setActiveAccount(account);
  await saveStoredSession(account, secret, session.data);
  return session;
}

export async function loadCareBridgeData(secret: string, account: StoredAccount) {
  const vaultFile = vaultFileFor(account);
  const info = await FileSystem.getInfoAsync(vaultFile);
  if (!info.exists) {
    return createInitialCareBridgeData({
      ...createEmptyProfile(account.email),
      name: account.name
    });
  }

  const encrypted = await FileSystem.readAsStringAsync(vaultFile, {
    encoding: FileSystem.EncodingType.UTF8
  });
  const data = stripRetiredTranslationData(
    JSON.parse(await decryptTextWithSecret(encrypted, secret))
  ) as CareBridgeData;
  const profile = normalizeProfile({
    ...createEmptyProfile(account.email),
    ...data.profile,
    email: data.profile?.email || account.email
  });
  const defaults = createInitialCareBridgeData(profile);
  const onboardingComplete =
    typeof data.onboardingComplete === "boolean"
      ? data.onboardingComplete
      : Boolean(
          profile.name ||
            profile.dateOfBirth ||
            profile.medications ||
            profile.allergies ||
            profile.existingMedicalConditions ||
            profile.priorMedicalConcerns ||
            profile.ongoingMedicalConcerns
        );

  return {
    ...defaults,
    ...data,
    onboardingComplete,
    profile,
    prepare: {
      ...defaults.prepare,
      ...data.prepare,
      timeline: migrateTimeline(data.prepare?.timeline ?? defaults.prepare.timeline)
    },
    document: {
      ...defaults.document,
      ...data.document
    },
    appointment: {
      ...defaults.appointment,
      ...data.appointment
    },
    actionItems: Array.isArray(data.actionItems) ? data.actionItems : defaults.actionItems,
    recordingNotes: Array.isArray(data.recordingNotes) ? data.recordingNotes : defaults.recordingNotes,
    providerAccess: {
      ...defaults.providerAccess,
      ...data.providerAccess,
      grants: Array.isArray(data.providerAccess?.grants)
        ? data.providerAccess.grants.map((grant) => ({ ...grant, specialty: grant.specialty ?? "" }))
        : [],
      logs: Array.isArray(data.providerAccess?.logs) ? data.providerAccess.logs : [],
      notes: Array.isArray(data.providerAccess?.notes)
        ? data.providerAccess.notes.map((note) => ({
            ...note,
            specialty: note.specialty ?? "",
            appointmentType: note.appointmentType ?? ""
          }))
        : []
    },
    settings: {
      ...defaultSettings,
      ...data.settings
    },
    updatedAt: data.updatedAt ?? defaults.updatedAt
  };
}

export async function saveCareBridgeData(
  secret: string,
  data: CareBridgeData,
  account: StoredAccount
) {
  await ensureVaultDirectory();
  const nextData: CareBridgeData = {
    ...data,
    updatedAt: new Date().toISOString()
  };
  const encrypted = await encryptTextWithSecret(
    JSON.stringify(stripRetiredTranslationData(nextData)),
    secret
  );
  await FileSystem.writeAsStringAsync(vaultFileFor(account), encrypted, {
    encoding: FileSystem.EncodingType.UTF8
  });
  return nextData;
}

async function saveStoredSession(account: StoredAccount, secret: string, data?: CareBridgeData) {
  const profile = data?.profile;
  const session: StoredSession = {
    version: 1,
    email: account.email,
    provider: account.provider,
    vaultSecret: secret,
    onboardingComplete: data?.onboardingComplete,
    profileName: profile?.name,
    firstName: profile?.firstName,
    lastName: profile?.lastName,
    createdAt: new Date().toISOString(),
    updatedAt: data?.updatedAt
  };
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session), {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY
  });
}

export async function saveStoredSessionPreview(
  account: StoredAccount,
  secret: string,
  data: CareBridgeData
) {
  await saveStoredSession(account, secret, data);
}

export async function clearStoredSession() {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}

async function getSessionAccount() {
  const serialized = await SecureStore.getItemAsync(SESSION_KEY);
  if (!serialized) return null;

  const session = JSON.parse(serialized) as Partial<StoredSession>;
  if (!session.email) {
    await clearStoredSession();
    return null;
  }

  const account = await getStoredAccountByEmail(session.email);
  if (!account) {
    await clearStoredSession();
    return null;
  }

  await setActiveAccount(account);
  return account;
}

export async function deleteLocalAccount() {
  await SecureStore.deleteItemAsync(ACCOUNT_KEY);
  await SecureStore.deleteItemAsync(ACCOUNTS_KEY);
  await SecureStore.deleteItemAsync(SESSION_KEY);
  await SecureStore.deleteItemAsync(PROVIDER_SECRET_KEY);
  await FileSystem.deleteAsync(VAULT_DIRECTORY, { idempotent: true });
}

export async function restoreStoredSession(): Promise<VaultSession | null> {
  const account = await getSessionAccount();
  if (!account) return null;

  const session = await getStoredSessionForAccount(account);
  if (!session) return null;

  return {
    account,
    data: await loadCareBridgeData(session.vaultSecret, account),
    vaultSecret: session.vaultSecret
  };
}

export async function restoreStoredSessionPreview(): Promise<VaultSessionPreview | null> {
  const account = await getSessionAccount();
  if (!account) return null;

  const session = await getStoredSessionForAccount(account);
  if (!session) return null;

  return {
    account,
    data: createAccountPreviewData(account, session),
    vaultSecret: session.vaultSecret
  };
}

export async function hydrateStoredSessionData(
  account: StoredAccount,
  secret: string
): Promise<VaultSession> {
  const data = await loadCareBridgeData(secret, account);
  await saveStoredSession(account, secret, data);
  return {
    account,
    data,
    vaultSecret: secret
  };
}
