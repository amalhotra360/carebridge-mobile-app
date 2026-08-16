import type { HomeCard } from "../types/health";

export const homeCards: HomeCard[] = [
  {
    id: "prepare",
    title: "Prepare for Appointment",
    subtitle: "Bring the right context and questions",
    icon: "clipboard",
    screen: "prepare"
  },
  {
    id: "recording",
    title: "Record Appointment",
    subtitle: "Capture your visit with clear consent",
    icon: "mic",
    screen: "recording"
  },
  {
    id: "appointment",
    title: "Understand My Appointment",
    subtitle: "Turn decisions into plain language",
    icon: "chat",
    screen: "appointment"
  },
  {
    id: "plan",
    title: "Health Action Plan",
    subtitle: "Keep your next steps moving",
    icon: "plan",
    screen: "plan"
  }
];
