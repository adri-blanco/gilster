import { useRef } from "react";
import { Animated, Pressable, PressableProps } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

// Responds on press-in with a spring that re-targets from the live value, so it's interruptible.
export default function PressScale({
  scaleTo = 0.96,
  style,
  children,
  ...props
}: PressableProps & { scaleTo?: number; style?: any }) {
  const reducedMotion = useReducedMotion();
  const press = useRef(new Animated.Value(0)).current;
  const spring = (toValue: number) =>
    Animated.spring(press, {
      toValue,
      // Critically damped: a tap carries no momentum, so it shouldn't bounce.
      damping: 40,
      stiffness: 400,
      mass: 1,
      useNativeDriver: true,
    }).start();
  const to = (value: number) =>
    press.interpolate({ inputRange: [0, 1], outputRange: [1, value] });

  return (
    <Pressable
      {...props}
      onPressIn={(e) => {
        spring(1);
        props.onPressIn?.(e);
      }}
      onPressOut={(e) => {
        spring(0);
        props.onPressOut?.(e);
      }}
    >
      <Animated.View
        style={[
          style,
          reducedMotion
            ? { opacity: to(0.6) }
            : { transform: [{ scale: to(scaleTo) }] },
        ]}
      >
        {children as React.ReactNode}
      </Animated.View>
    </Pressable>
  );
}
