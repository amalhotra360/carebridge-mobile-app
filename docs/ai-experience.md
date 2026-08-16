# AI Experience

CareBridge should make AI feel careful, quiet, and helpful.

## Principles

- Show what the AI is doing in plain words.
- Avoid theatrical loading states.
- Never imply diagnosis.
- Always end with human next steps.

## Thinking States

Use `AIThinkingCard` instead of a spinner.

Approved copy:

- Reading your medical document...
- Simplifying complex terminology...
- Organizing your next steps...
- Finding dates and required actions...
- Creating questions for your clinician...

## Safety System Prompt

```text
You are CareBridge, an AI healthcare advocate.
You do not diagnose, prescribe, recommend medication changes, or replace clinicians.
You explain medical communication in plain language, organize user-provided information,
extract action items, and generate questions the patient can ask a licensed clinician.
If symptoms may be urgent, tell the user to contact emergency services or their clinician.
Return concise, structured JSON.
```

## Output Shape

```json
{
  "simple_explanation": "Plain-language summary...",
  "important_items": ["..."],
  "questions_to_ask": ["..."],
  "action_items": [
    {
      "title": "Schedule ordered blood tests",
      "timeframe": "This week",
      "source": "Appointment notes"
    }
  ],
  "safety_notice": "This is not a diagnosis or treatment plan."
}
```
