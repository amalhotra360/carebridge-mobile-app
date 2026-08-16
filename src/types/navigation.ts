export type ScreenKey =
  | "home"
  | "journey"
  | "prepare"
  | "recording"
  | "document"
  | "appointment"
  | "plan"
  | "provider"
  | "profile"
  | "settings";

export type AppScreenProps = {
  goTo: (screen: ScreenKey) => void;
};
