# Recording And Encryption

CareBridge recordings are designed around a privacy-first flow.

## Current App Behavior

1. The user explicitly starts recording.
2. CareBridge requests microphone permission.
3. The app shows a consent reminder:

   `Make sure to ask for consent from your doctor to record their voice.`

4. The raw recording is created locally by Expo audio.
5. The raw audio file is read into the app.
6. CareBridge encrypts the recording payload on the device.
7. The encrypted file is saved with a `.carebridge.enc` extension.
8. The raw audio file is deleted.
9. Generated notes are fingerprinted after encryption.

## Encryption Model

- Device master key: generated on the device and stored in Expo SecureStore.
- Recording encryption: AES-CBC with HMAC-SHA256 integrity.
- Key derivation: PBKDF2-SHA256 with per-recording salt.
- IV: generated per recording with native randomness from Expo Crypto.
- Server posture: no backend exists yet, and no raw audio is uploaded.

## Production Requirement

For true end-to-end encryption across users and caregivers, production should use envelope encryption:

- Generate a per-recording data encryption key.
- Encrypt audio on the client before upload.
- Encrypt the data key for each authorized recipient.
- Store only ciphertext and encrypted keys on the backend.
- Transcription should happen on-device or in a trusted client-side flow. If a server AI transcription service receives decrypted audio, that is no longer strict end-to-end encryption.

## Consent

Recording laws vary by location. The product should always ask the patient to get consent from the clinician and anyone else in the room before recording.
