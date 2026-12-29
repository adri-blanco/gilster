import { useRef } from "react";
import { Animated, Pressable, PressableProps } from "react-native";

// Responds on press-in with a spring that re-targets from the live value, so it's interruptible.
export default function PressScale({
  scaleTo = 0.96,
  style,
  children,
  ...props
}: PressableProps & { scaleTo?: number; style?: any }) {
  const scale = useRef(new Animated.Value(1)).current;
  const spring = (toValue: number) =>
    Animated.spring(scale, {
      toValue,
      damping: 20,
      stiffness: 400,
      mass: 1,
      useNativeDriver: true,
    }).start();

  return (
    <Pressable
      {...props}
      onPressIn={(e) => {
        spring(scaleTo);
        props.onPressIn?.(e);
      }}
      onPressOut={(e) => {
        spring(1);
        props.onPressOut?.(e);
      }}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>
        {children as React.ReactNode}
      </Animated.View>
    </Pressable>
  );
}
