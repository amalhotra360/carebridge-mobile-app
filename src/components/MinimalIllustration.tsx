import Svg, { Circle, Path, Rect } from "react-native-svg";
import { colors } from "../design/tokens";

type MinimalIllustrationProps = {
  variant: "care" | "document" | "plan";
  width?: number;
  height?: number;
};

export function MinimalIllustration({
  variant,
  width = 156,
  height = 112
}: MinimalIllustrationProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 156 112" accessibilityElementsHidden>
      {variant === "care" ? (
        <>
          <Circle cx="40" cy="42" r="20" fill={colors.backgroundSecondary} />
          <Circle cx="40" cy="35" r="9" stroke={colors.accentRose} strokeWidth="2" fill="none" />
          <Path d="M23 71c5-13 29-13 34 0" stroke={colors.accentRose} strokeWidth="2" fill="none" strokeLinecap="round" />
          <Rect x="78" y="21" width="48" height="62" rx="18" fill={colors.white} stroke={colors.divider} strokeWidth="2" />
          <Path d="M91 42h22M91 54h18M91 66h24" stroke={colors.textSecondary} strokeWidth="2" strokeLinecap="round" />
          <Path d="M73 49c-9 0-13 6-13 13 0 9 8 15 17 15h4" stroke={colors.actionBlue} strokeWidth="2" fill="none" strokeLinecap="round" />
          <Circle cx="119" cy="81" r="13" fill={colors.pinkWash} />
          <Path d="M113 81l4 4 8-9" stroke={colors.accentRose} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}
      {variant === "document" ? (
        <>
          <Rect x="34" y="17" width="72" height="78" rx="22" fill={colors.white} stroke={colors.divider} strokeWidth="2" />
          <Path d="M54 43h32M54 56h44M54 69h25" stroke={colors.textSecondary} strokeWidth="2" strokeLinecap="round" />
          <Circle cx="110" cy="79" r="18" fill={colors.backgroundSecondary} />
          <Path d="M103 79l5 5 10-12" stroke={colors.accentRose} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Circle cx="43" cy="26" r="10" fill={colors.pinkWash} />
        </>
      ) : null}
      {variant === "plan" ? (
        <>
          <Rect x="24" y="21" width="108" height="70" rx="24" fill={colors.white} stroke={colors.divider} strokeWidth="2" />
          <Circle cx="47" cy="45" r="8" fill={colors.pinkWash} />
          <Path d="M43 45l3 3 6-7" stroke={colors.accentRose} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M65 45h42M65 63h32" stroke={colors.textSecondary} strokeWidth="2" strokeLinecap="round" />
          <Circle cx="47" cy="63" r="8" fill="rgba(79, 126, 247, 0.1)" />
          <Path d="M43 63l3 3 6-7" stroke={colors.actionBlue} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}
    </Svg>
  );
}
