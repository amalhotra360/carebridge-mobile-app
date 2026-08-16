import Svg, { Circle, Path, Rect } from "react-native-svg";
import { colors } from "../design/tokens";

export type LineIconName =
  | "clipboard"
  | "file"
  | "chat"
  | "plan"
  | "sparkle"
  | "heart"
  | "shield"
  | "arrow"
  | "arrowBack"
  | "check"
  | "pill"
  | "share"
  | "home"
  | "mic"
  | "lock"
  | "settings";

type LineIconProps = {
  name: LineIconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
};

export function LineIcon({
  name,
  size = 24,
  color = colors.textPrimary,
  strokeWidth = 2
}: LineIconProps) {
  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none"
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden>
      {name === "clipboard" ? (
        <>
          <Rect x="6" y="4.5" width="12" height="16" rx="3" {...common} />
          <Path d="M9 4h6v3H9z" {...common} />
          <Path d="M9 11h6M9 15h4" {...common} />
        </>
      ) : null}
      {name === "file" ? (
        <>
          <Path d="M7 3.5h6.2L18 8.3v12.2H7z" {...common} />
          <Path d="M13 3.8V9h5" {...common} />
          <Path d="M9.5 13h5M9.5 16.5h3.5" {...common} />
        </>
      ) : null}
      {name === "chat" ? (
        <>
          <Path d="M5.5 6.5A5 5 0 0 1 10.5 3h3A5.5 5.5 0 0 1 19 8.5v1A5.5 5.5 0 0 1 13.5 15H11l-4.5 4v-5.1A5.1 5.1 0 0 1 4 9.5v-1" {...common} />
          <Path d="M9 8.5h6M9 11.5h3.5" {...common} />
        </>
      ) : null}
      {name === "plan" ? (
        <>
          <Rect x="4" y="5" width="16" height="14" rx="4" {...common} />
          <Path d="M8 10.3l1.5 1.5L12.5 9M8 15h8" {...common} />
        </>
      ) : null}
      {name === "sparkle" ? (
        <>
          <Path d="M12 3.5l1.4 4.2L17.5 9l-4.1 1.3L12 14.5l-1.4-4.2L6.5 9l4.1-1.3z" {...common} />
          <Path d="M18.5 14.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7zM5.5 15.5l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5z" {...common} />
        </>
      ) : null}
      {name === "heart" ? (
        <Path d="M12 20s-7-4.2-8.5-9.2C2.7 8 4.3 5.5 7 5.5c1.6 0 2.8.8 3.5 1.9.7-1.1 1.9-1.9 3.5-1.9 2.7 0 4.3 2.5 3.5 5.3C19 15.8 12 20 12 20z" {...common} />
      ) : null}
      {name === "shield" ? (
        <>
          <Path d="M12 3.5l7 2.7v5.3c0 4.5-2.9 7.2-7 9-4.1-1.8-7-4.5-7-9V6.2z" {...common} />
          <Path d="M8.8 12l2 2 4.5-5" {...common} />
        </>
      ) : null}
      {name === "arrow" ? <Path d="M8 5l7 7-7 7" {...common} /> : null}
      {name === "arrowBack" ? <Path d="M16 5l-7 7 7 7" {...common} /> : null}
      {name === "check" ? (
        <>
          <Circle cx="12" cy="12" r="8.5" {...common} />
          <Path d="M8.5 12.2l2.2 2.2 4.9-5" {...common} />
        </>
      ) : null}
      {name === "pill" ? (
        <>
          <Path d="M8.2 16.8a4.2 4.2 0 0 1 0-5.9l2.7-2.7a4.2 4.2 0 1 1 5.9 5.9l-2.7 2.7a4.2 4.2 0 0 1-5.9 0z" {...common} />
          <Path d="M10.4 10.4l3.2 3.2" {...common} />
        </>
      ) : null}
      {name === "share" ? (
        <>
          <Circle cx="7" cy="12" r="2.6" {...common} />
          <Circle cx="17" cy="6.5" r="2.6" {...common} />
          <Circle cx="17" cy="17.5" r="2.6" {...common} />
          <Path d="M9.3 10.8l5.4-3M9.3 13.2l5.4 3" {...common} />
        </>
      ) : null}
      {name === "home" ? (
        <>
          <Path d="M4.5 11.5L12 5l7.5 6.5" {...common} />
          <Path d="M6.5 10.5v8h11v-8" {...common} />
          <Path d="M10 18.5v-5h4v5" {...common} />
        </>
      ) : null}
      {name === "mic" ? (
        <>
          <Rect x="9" y="3.5" width="6" height="11" rx="3" {...common} />
          <Path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5M8.5 20.5h7" {...common} />
        </>
      ) : null}
      {name === "lock" ? (
        <>
          <Rect x="5.5" y="10" width="13" height="10" rx="3" {...common} />
          <Path d="M8.5 10V7.7a3.5 3.5 0 0 1 7 0V10M12 14v2" {...common} />
        </>
      ) : null}
      {name === "settings" ? (
        <>
          <Circle cx="12" cy="12" r="3.2" {...common} />
          <Path d="M12 3.8v2.1M12 18.1v2.1M5.5 5.5L7 7M17 17l1.5 1.5M3.8 12h2.1M18.1 12h2.1M5.5 18.5L7 17M17 7l1.5-1.5" {...common} />
        </>
      ) : null}
    </Svg>
  );
}
