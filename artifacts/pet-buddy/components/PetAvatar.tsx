import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { PetType } from "@/context/GameContext";

export const PET_CONFIG: Record<
  PetType,
  { icon: string; color: string; bgColor: string; label: string }
> = {
  dog: { icon: "dog", color: "#8B5E3C", bgColor: "#FFE4B5", label: "小狗" },
  cat: { icon: "cat", color: "#5A5A6E", bgColor: "#E8E8F5", label: "小猫" },
  bird: {
    icon: "bird",
    color: "#1E8FD5",
    bgColor: "#D0EEFF",
    label: "小鸟",
  },
  rabbit: {
    icon: "rabbit",
    color: "#D4607A",
    bgColor: "#FFD9E8",
    label: "小兔",
  },
  elephant: {
    icon: "elephant",
    color: "#6B7FA3",
    bgColor: "#DDE4F0",
    label: "大象",
  },
  pig: { icon: "pig", color: "#E07098", bgColor: "#FFD9E8", label: "小猪" },
  cow: { icon: "cow", color: "#6B4226", bgColor: "#F5E6D3", label: "小牛" },
  fish: {
    icon: "fish",
    color: "#1BAA9E",
    bgColor: "#C8F5F2",
    label: "小鱼",
  },
};

interface PetAvatarProps {
  type: PetType;
  mood: "happy" | "neutral" | "sad";
  size?: number;
}

export function PetAvatar({ type, mood, size = 120 }: PetAvatarProps) {
  const config = PET_CONFIG[type];
  const scale = useSharedValue(1);
  const rotate = useSharedValue(0);

  useEffect(() => {
    const duration =
      mood === "happy" ? 700 : mood === "sad" ? 2000 : 1100;
    const maxScale = mood === "happy" ? 1.1 : mood === "sad" ? 1.01 : 1.06;

    scale.value = withRepeat(
      withSequence(
        withTiming(maxScale, { duration }),
        withTiming(1, { duration })
      ),
      -1,
      true
    );

    if (mood === "happy") {
      rotate.value = withRepeat(
        withSequence(
          withTiming(-5, { duration: 200 }),
          withTiming(5, { duration: 200 }),
          withTiming(-5, { duration: 200 }),
          withTiming(0, { duration: 200 }),
          withTiming(0, { duration: 1000 })
        ),
        -1,
        false
      );
    } else {
      rotate.value = withTiming(0, { duration: 300 });
    }
  }, [mood]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotate: `${rotate.value}deg` },
    ],
  }));

  const containerSize = size + 60;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          width: containerSize,
          height: containerSize,
          borderRadius: containerSize / 2,
          backgroundColor: config.bgColor,
        },
        animStyle,
      ]}
    >
      <MaterialCommunityIcons
        name={config.icon as never}
        size={size}
        color={config.color}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
});
