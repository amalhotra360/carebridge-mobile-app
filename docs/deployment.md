# CareBridge Public Deployment

## Current Status

The project is configured for Expo EAS builds with iOS and Android production profiles. The app has bundle identifiers, versioning, microphone permissions, icons, splash assets, and EAS build/submit scripts.

## Before Public Submission

You need:

- Expo account
- Apple Developer Program membership
- Google Play Console account
- App Store privacy policy URL
- Support URL
- Terms of service URL
- Healthcare safety/disclaimer copy reviewed for your intended use
- A production auth/backend provider before enabling Google or Apple sign-in in the public app

The current local build supports email/password using an encrypted on-device vault. Google and Apple buttons are present in the UI, but production release requires real OAuth credentials and backend session management.

## One-Time EAS Setup

From the project folder:

```bash
npx --yes eas-cli@latest login
npx --yes eas-cli@latest init
```

`eas init` will connect this local project to your Expo account and add an EAS project ID.

## Build For Testing

```bash
npx --yes eas-cli@latest build --platform all --profile preview
```

Use the resulting install links for internal testing.

## Build For App Stores

```bash
npx --yes eas-cli@latest build --platform ios --profile production
npx --yes eas-cli@latest build --platform android --profile production
```

For iOS, EAS will ask for Apple Developer access and signing credentials. For Android, EAS will generate or ask for a keystore.

## Submit

```bash
npx --yes eas-cli@latest submit --platform ios --profile production
npx --yes eas-cli@latest submit --platform android --profile production
```

## Store Review Notes

Do not submit the app publicly until:

- Google and Apple sign-in either work end-to-end or are hidden from the release build.
- Privacy policy accurately describes health data storage and recording behavior.
- Recording consent language is visible and accurate for the states/countries you support.
- Any backend that stores health data has a security and compliance review.
- AI features clearly state that CareBridge does not diagnose or replace medical advice.
