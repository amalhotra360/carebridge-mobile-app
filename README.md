# CareBridge Mobile App

CareBridge is a premium React Native / Expo mobile MVP for a caring healthcare companion. This version is intentionally app-first, not a responsive website.

## What Is Included

- Expo React Native app scaffold targeting SDK 54 for broader Expo Go/iOS compatibility
- Launch-ready mobile design system
- Figma-quality screen specs
- Reusable components
- Animated press states
- Animated AI thinking cards and secure preparation state
- Home, Sign Up / Login, Onboarding, Personal Info, Settings, Prepare, Record, Document, Appointment, and Action Plan screens
- Premium welcome screen with separate Create Account and Sign In paths
- First-time onboarding for optional personal and medical context
- Local email/password account with encrypted saved vault and remembered session
- Editable and persistent care workflows
- Recording screen with microphone capture and generated notes
- Client-side encrypted recording storage
- EAS production build configuration for App Store and Google Play deployment
- Caregiver share concept
- Safety language that avoids diagnosis and treatment advice

## Run

From this folder:

```bash
./start-iphone.sh
```

Keep that terminal open, then scan the QR code in Expo Go.

If Metro exits with `EMFILE: too many open files, watch`, run this once:

```bash
./fix-metro-watchman.sh
./start-iphone.sh
```

If you want to run Expo directly without the helper script:

```bash
HOME=$PWD/.expo-home EXPO_NO_TELEMETRY=1 ./node_modules/.bin/expo start --host lan --port 8081 --clear
```

The helper script avoids needing a global `pnpm`, `npm`, or `npx` command.
It also keeps Expo cache data outside the app folder so Metro does not try to scan giant generated cache directories.

If package versions drift, use Expo's compatibility fixer:

```bash
npx --yes pnpm exec expo install --fix
```

If dependencies are missing, install them with:

```bash
npx --yes pnpm install --no-frozen-lockfile
```

## App Screens

1. **Home**
   - Personalized greeting after sign-in
   - Encrypted status indicator
   - Premium care summary card
   - Full-width care-tool cards
   - Balanced neutral layout with restrained blush accents

2. **Prepare for Appointment**
   - Editable current concern
   - Interactive medical timeline
   - Automatic date sorting for exact or approximate dates
   - Manual timeline events with title, date, category, and notes
   - Expandable vertical timeline cards
   - Timeline-informed question suggestions
   - Editable doctor questions
   - Editable notes
   - Add questions to the action plan

3. **Record Appointment**
   - Consent reminder before recording
   - Microphone permission request
   - Start/stop recording control
   - On-device encryption after recording
   - Generated appointment notes

4. **Explain a Medical Document**
   - Editable document title, type, and text
   - Editable plain-language summary
   - Editable important items
   - Add important items to the action plan

5. **Understand My Appointment**
   - Editable appointment notes
   - Editable simple explanation
   - Editable important decisions
   - Editable action checklist

6. **Health Action Plan**
   - Progress indicator
   - Add, edit, delete, and toggle action items
   - Today / This week / Next month groups

7. **Personal Info**
   - Editable name, date of birth, biological sex, pronouns, preferred language, emergency contact, caregiver preferences, age, weight, medications, allergies, prior concerns, and ongoing concerns

8. **Settings**
   - Edit personal info
   - Notification preferences
   - Privacy and security preferences
   - Data and about sections
   - Log out

## Design Direction

The interface is mostly white and neutral with restrained blush accents. Blush is used for icon wells, highlights, progress, and gentle AI states. Primary actions use blue for trust and clarity.

The product should feel:

- Premium
- Calm
- Accessible
- Trustworthy
- Human-centered

It should not feel like:

- A hospital portal
- A rushed prototype
- A period tracking app
- A childish wellness app

## Implementation Notes

- Navigation is intentionally lightweight and state-based for MVP speed.
- `Animated` from React Native powers press and AI thinking motion.
- `react-native-svg` powers minimal line illustrations and icons.
- The app saves profile and workflow data in an encrypted local vault.
- Email/password auth is fully usable in this local build.
- Google and Apple buttons are present in the launch flow; production OAuth requires provider credentials and a backend/session service.
- Future production work should add cloud sync, OAuth, and backend AI responses.
- Recordings are encrypted locally before storage. The raw audio file is deleted after encryption.

## Production Next Steps

See [docs/deployment.md](docs/deployment.md) for App Store and Google Play build/submission steps.

1. Connect production auth and backend storage before public release.
2. Make Google and Apple sign-in fully functional or hide them in release builds.
3. Add camera/document upload.
4. Add on-device or privacy-preserving speech-to-text for recordings.
5. Add OCR/document extraction.
6. Add structured AI endpoints.
7. Add caregiver invite links and revoke controls.
8. Add push reminders for action items.
9. Run accessibility QA on real devices.
