import type { ReactNode } from "react";
import { useRef, useState } from "react";
import { Animated, Pressable, StyleProp, ViewStyle } from "react-native";

type AnimatedPressableProps = {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  pressedStyle?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  disabled?: boolean;
};

const AnimatedPressableBase = Animated.createAnimatedComponent(Pressable);

export function AnimatedPressable({
  children,
  onPress,
  style,
  pressedStyle,
  accessibilityLabel,
  disabled
}: AnimatedPressableProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const [isPressed, setIsPressed] = useState(false);

  const animateTo = (value: number) => {
    Animated.spring(scale, {
      toValue: value,
      useNativeDriver: true,
      speed: 22,
      bounciness: 5
    }).start();
  };

  return (
    <AnimatedPressableBase
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      hitSlop={8}
      onPress={onPress}
      onPressIn={() => {
        if (disabled) return;
        setIsPressed(true);
        animateTo(0.975);
      }}
      onPressOut={() => {
        if (disabled) return;
        setIsPressed(false);
        animateTo(1);
      }}
      style={[
        style,
        isPressed ? pressedStyle : null,
        disabled ? { opacity: 0.55 } : null,
        {
          transform: [{ scale }]
        }
      ]}
    >
      {children}
    </AnimatedPressableBase>
  );
}
