## Inspiration

CareBridge was inspired by my mom. She has had a lot of doctor appointments, and recently had to manage a large cyst, symptoms, tests, and follow-up visits. It was hard for my family to remember what happened at each appointment and what needed to happen next.

My parents also do not always feel fully comfortable with English medical words. My mom can miss important details during an appointment because there is a lot to take in at once. I tried other health apps, but they mostly felt like record portals and did not help us prepare, remember, or follow up. That is why I made CareBridge: a simple app that helps patients feel more prepared and less stressed.

## What it does

CareBridge helps patients before, during, and after a doctor appointment.

Users can:

- Add a symptom, diagnosis, surgery, medication, allergy, or injury to a medical timeline with the date it happened
- See their health history in one clear timeline instead of trying to remember everything at the appointment
- Write their main concern and questions to ask the doctor before the visit
- Record an appointment after asking everyone for consent
- Keep the recording encrypted on the device and add the original transcript in one place
- Save appointment notes, important decisions, and a simple follow-up checklist
- Paste in medical document notes, write a simpler summary, and turn important items into tasks
- Create a Health Action Plan with tasks for today, this week, or next month
- Choose selected health information to share with a provider and revoke that access later

## How I built it

I built CareBridge as a mobile app using React Native, Expo, and TypeScript.

I made a reusable design system with big readable text, lots of space, soft pink accents, blue action buttons, rounded cards, and simple navigation. I added local sign-up and login, editable personal information, and encrypted local storage for the user's profile, health timeline, notes, recordings, transcripts, and action plan.

I used Expo Audio to record appointments. Before recording, the app reminds the user to ask their doctor for consent. After recording, the app encrypts the audio on the device and removes the unencrypted file. I also designed the app so patient notes, provider notes, and CareBridge suggestions are clearly separated.

## Challenges I ran into

One of the biggest challenges was choosing what to include. I had ideas for documents, recordings, timelines, provider access, reminders, and more. I had to focus on the most important problem: helping someone walk into an appointment prepared and leave knowing what to do next.

Privacy was another challenge because health information is personal. I had to think about where recordings should be stored, how users control provider access, and how to remind people about recording consent. I also worked on making every part editable, responsive, and easy to move through without making the app feel crowded.

## Accomplishments that I'm proud of

I am proud that CareBridge feels calm and personal instead of like a hospital portal.

I am especially proud of the full appointment journey: prepare before the visit, record important details during the visit with consent, and build a clear plan after the visit. The medical timeline, encrypted recording workspace, transcript area, Health Action Plan, and patient-controlled provider sharing all work together around that one experience.

Most importantly, the project is rooted in a real problem my family has experienced.

## What I learned

I learned that a good healthcare tool is not just a place to store medical records. It should help people know what to ask, remember what was said, and understand their next step.

I also learned that privacy and accessibility need to be part of the design from the beginning. Healthcare apps need to be careful: they should help people organize and understand information without pretending to diagnose them or replace a doctor.

## What's next for CareBridge

Next, I want to add secure cloud sync so people can safely access their information on more than one device. I also want to add production sign-in with email, Google, and Apple.

I want to add privacy-focused AI that can create better appointment summaries and document explanations, along with optional caregiver tools and secure provider collaboration. In the future, I would explore connecting to health record systems using standards like FHIR.

My goal is to make CareBridge a trusted healthcare companion that helps patients and families feel less lost in the healthcare system.
