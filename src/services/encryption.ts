import * as Crypto from "expo-crypto";
import * as FileSystem from "expo-file-system/legacy";
import * as SecureStore from "expo-secure-store";
import * as CryptoJS from "crypto-js";

const MASTER_KEY_ID = "carebridge.master_key.v1";
const ENCRYPTED_RECORDING_DIR = "carebridge-recordings/";
const PBKDF2_ITERATIONS = 15000;

type SealedPayload = {
  version: 1;
  algorithm: "AES-CBC-HMAC-SHA256";
  kdf: "PBKDF2-SHA256";
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
  tag: string;
};

export type EncryptedRecording = {
  encryptedUri: string;
  fingerprint: string;
};

function bytesToWordArray(bytes: Uint8Array) {
  const words: number[] = [];
  for (let index = 0; index < bytes.length; index += 1) {
    words[index >>> 2] |= bytes[index] << (24 - (index % 4) * 8);
  }
  return CryptoJS.lib.WordArray.create(words, bytes.length);
}

async function randomWordArray(byteCount: number) {
  return bytesToWordArray(await Crypto.getRandomBytesAsync(byteCount));
}

function wordArraySlice(wordArray: CryptoJS.lib.WordArray, startBytes: number, endBytes: number) {
  const hex = wordArray.toString(CryptoJS.enc.Hex);
  return CryptoJS.enc.Hex.parse(hex.slice(startBytes * 2, endBytes * 2));
}

async function getOrCreateMasterKey() {
  const existing = await SecureStore.getItemAsync(MASTER_KEY_ID);
  if (existing) return existing;

  const key = CryptoJS.enc.Base64.stringify(await randomWordArray(32));
  await SecureStore.setItemAsync(MASTER_KEY_ID, key, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY
  });
  return key;
}

async function deriveKeys(
  secret: string,
  salt: CryptoJS.lib.WordArray,
  iterations = PBKDF2_ITERATIONS
) {
  const derived = CryptoJS.PBKDF2(secret, salt, {
    keySize: 512 / 32,
    iterations,
    hasher: CryptoJS.algo.SHA256
  });

  return {
    encryptionKey: wordArraySlice(derived, 0, 32),
    macKey: wordArraySlice(derived, 32, 64)
  };
}

function buildUnsignedPayload(payload: Omit<SealedPayload, "tag">) {
  return [
    String(payload.version),
    payload.algorithm,
    payload.kdf,
    String(payload.iterations),
    payload.salt,
    payload.iv,
    payload.ciphertext
  ].join(".");
}

function parseSealedPayload(sealedText: string): SealedPayload {
  const parsed = JSON.parse(sealedText) as SealedPayload;
  if (
    parsed.version !== 1 ||
    parsed.algorithm !== "AES-CBC-HMAC-SHA256" ||
    parsed.kdf !== "PBKDF2-SHA256" ||
    typeof parsed.salt !== "string" ||
    typeof parsed.iv !== "string" ||
    typeof parsed.ciphertext !== "string" ||
    typeof parsed.tag !== "string" ||
    typeof parsed.iterations !== "number"
  ) {
    throw new Error("Encrypted data is not in a supported format.");
  }
  return parsed;
}

export async function encryptTextWithSecret(plainText: string, secret: string) {
  const salt = await randomWordArray(16);
  const iv = await randomWordArray(16);
  const { encryptionKey, macKey } = await deriveKeys(secret, salt);

  const encrypted = CryptoJS.AES.encrypt(plainText, encryptionKey, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });

  const payloadWithoutTag: Omit<SealedPayload, "tag"> = {
    version: 1,
    algorithm: "AES-CBC-HMAC-SHA256",
    kdf: "PBKDF2-SHA256",
    iterations: PBKDF2_ITERATIONS,
    salt: CryptoJS.enc.Base64.stringify(salt),
    iv: CryptoJS.enc.Base64.stringify(iv),
    ciphertext: CryptoJS.enc.Base64.stringify(encrypted.ciphertext)
  };

  const sealed: SealedPayload = {
    ...payloadWithoutTag,
    tag: CryptoJS.enc.Base64.stringify(
      CryptoJS.HmacSHA256(buildUnsignedPayload(payloadWithoutTag), macKey)
    )
  };

  return JSON.stringify(sealed);
}

export async function decryptTextWithSecret(sealedText: string, secret: string) {
  const payload = parseSealedPayload(sealedText);
  const salt = CryptoJS.enc.Base64.parse(payload.salt);
  const iv = CryptoJS.enc.Base64.parse(payload.iv);
  const ciphertext = CryptoJS.enc.Base64.parse(payload.ciphertext);
  const { encryptionKey, macKey } = await deriveKeys(secret, salt, payload.iterations);
  const payloadWithoutTag: Omit<SealedPayload, "tag"> = {
    version: payload.version,
    algorithm: payload.algorithm,
    kdf: payload.kdf,
    iterations: payload.iterations,
    salt: payload.salt,
    iv: payload.iv,
    ciphertext: payload.ciphertext
  };
  const expectedTag = CryptoJS.enc.Base64.stringify(
    CryptoJS.HmacSHA256(buildUnsignedPayload(payloadWithoutTag), macKey)
  );

  if (expectedTag !== payload.tag) {
    throw new Error("Password could not unlock the encrypted vault.");
  }

  const decrypted = CryptoJS.AES.decrypt(
    CryptoJS.lib.CipherParams.create({ ciphertext }),
    encryptionKey,
    {
      iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    }
  );
  const plainText = decrypted.toString(CryptoJS.enc.Utf8);
  if (!plainText) {
    throw new Error("Encrypted data could not be read.");
  }
  return plainText;
}

export async function encryptText(plainText: string) {
  const masterKey = await getOrCreateMasterKey();
  return encryptTextWithSecret(plainText, masterKey);
}

export async function decryptText(sealedText: string) {
  const masterKey = await getOrCreateMasterKey();
  return decryptTextWithSecret(sealedText, masterKey);
}

export async function encryptRecordingFile(rawUri: string): Promise<EncryptedRecording> {
  const base64Audio = await FileSystem.readAsStringAsync(rawUri, {
    encoding: FileSystem.EncodingType.Base64
  });
  const sealed = await encryptText(base64Audio);
  const fingerprint = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    sealed
  );

  const directory = `${FileSystem.documentDirectory}${ENCRYPTED_RECORDING_DIR}`;
  await FileSystem.makeDirectoryAsync(directory, { intermediates: true });
  const encryptedUri = `${directory}${Date.now()}-${fingerprint.slice(0, 12)}.carebridge.enc`;
  await FileSystem.writeAsStringAsync(encryptedUri, sealed, {
    encoding: FileSystem.EncodingType.UTF8
  });

  await FileSystem.deleteAsync(rawUri, { idempotent: true });

  return {
    encryptedUri,
    fingerprint
  };
}

export async function deleteEncryptedRecordingFile(encryptedUri: string) {
  if (!encryptedUri) return;
  await FileSystem.deleteAsync(encryptedUri, { idempotent: true });
}

export async function encryptNotesText(notes: string) {
  const sealed = await encryptText(notes);
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, sealed);
}
