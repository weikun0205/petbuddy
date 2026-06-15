import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Task, TaskCategory } from "@/context/GameContext";
import { useColors } from "@/hooks/useColors";

const CATEGORY_CONFIG: Record<
  TaskCategory,
  { icon: string; label: string; color: string }
> = {
  study: { icon: "book-open-variant", label: "学习", color: "#4ECDC4" },
  chores: { icon: "broom", label: "家务", color: "#FF6B35" },
  exercise: { icon: "run-fast", label: "锻炼", color: "#2ED573" },
  other: { icon: "star-four-points", label: "其他", color: "#FFD93D" },
};

interface TaskCardProps {
  task: Task;
  onComplete: () => void;
  onDelete?: () => void;
  showDelete?: boolean;
}

export function TaskCard({
  task,
  onComplete,
  onDelete,
  showDelete,
}: TaskCardProps) {
  const colors = useColors();
  const config = CATEGORY_CONFIG[task.category];

  const handleComplete = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onComplete();
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: task.completed ? colors.success + "40" : colors.border,
          opacity: task.completed ? 0.7 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.categoryBadge,
          { backgroundColor: config.color + "20" },
        ]}
      >
        <MaterialCommunityIcons
          name={config.icon as never}
          size={22}
          color={config.color}
        />
      </View>
      <View style={styles.content}>
        <Text
          style={[
            styles.title,
            {
              color: colors.foreground,
              textDecorationLine: task.completed ? "line-through" : "none",
            },
          ]}
        >
          {task.title}
        </Text>
        <Text
          style={[styles.description, { color: colors.mutedForeground }]}
          numberOfLines={1}
        >
          {task.description}
        </Text>
        <View style={styles.points}>
          <MaterialCommunityIcons name="star" size={13} color="#FFD93D" />
          <Text style={[styles.pointsText, { color: colors.mutedForeground }]}>
            +{task.points} 积分
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        {!task.completed ? (
          <TouchableOpacity
            onPress={handleComplete}
            style={[styles.completeBtn, { backgroundColor: "#2ED573" }]}
            activeOpacity={0.75}
          >
            <MaterialCommunityIcons name="check" size={20} color="#fff" />
          </TouchableOpacity>
        ) : (
          <View style={[styles.doneBtn, { backgroundColor: colors.muted }]}>
            <MaterialCommunityIcons
              name="check-circle"
              size={20}
              color="#2ED573"
            />
          </View>
        )}
        {showDelete && onDelete && (
          <TouchableOpacity
            onPress={onDelete}
            style={styles.deleteBtn}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons
              name="close-circle-outline"
              size={18}
              color={colors.mutedForeground}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    marginBottom: 10,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  categoryBadge: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  description: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  points: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 4,
  },
  pointsText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  actions: {
    gap: 6,
    alignItems: "center",
  },
  completeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  doneBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteBtn: {
    padding: 3,
  },
});
