import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface StatBarProps {
  label: string;
  value: number;
  iconColor: string;
  iconLabel: string;
}

export function StatBar({ label, value, iconColor, iconLabel }: StatBarProps) {
  const colors = useColors();
  const animWidth = useRef(new Animated.Value(value)).current;

  useEffect(() => {
    Animated.timing(animWidth, {
      toValue: value,
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [value]);

  const barColor =
    value > 60 ? "#2ED573" : value > 30 ? "#FFD93D" : "#FF4757";

  const widthInterpolated = animWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ["0%", "100%"],
    extrapolate: "clamp",
  });

  return (
    <View style={styles.container}>
      <View
        style={[styles.iconBox, { backgroundColor: iconColor + "22" }]}
      >
        <Text style={[styles.iconText, { color: iconColor }]}>
          {iconLabel}
        </Text>
      </View>
      <View style={styles.middle}>
        <Text
          style={[styles.label, { color: colors.mutedForeground }]}
        >
          {label}
        </Text>
        <View
          style={[styles.barBg, { backgroundColor: colors.border }]}
        >
          <Animated.View
            style={[
              styles.barFill,
              {
                backgroundColor: barColor,
                width: widthInterpolated,
              },
            ]}
          />
        </View>
      </View>
      <Text style={[styles.value, { color: colors.foreground }]}>
        {Math.round(value)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 5,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: {
    fontSize: 18,
  },
  middle: {
    flex: 1,
    gap: 4,
  },
  label: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  barBg: {
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 5,
  },
  value: {
    width: 32,
    textAlign: "right",
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
});
