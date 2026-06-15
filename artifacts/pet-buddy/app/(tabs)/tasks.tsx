import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TaskCard } from "@/components/TaskCard";
import { useGame } from "@/context/GameContext";
import { useColors } from "@/hooks/useColors";

export default function TasksScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { tasks, completeTask, points } = useGame();

  const pending = useMemo(() => tasks.filter((t) => !t.completed), [tasks]);
  const done = useMemo(() => tasks.filter((t) => t.completed), [tasks]);
  const earnedToday = useMemo(
    () => done.reduce((sum, t) => sum + t.points, 0),
    [done]
  );

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 4 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          今日任务
        </Text>
        <TouchableOpacity
          onPress={() => router.push("/parent-panel")}
          style={[styles.parentBtn, { backgroundColor: colors.muted }]}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons
            name="account-cog"
            size={20}
            color={colors.mutedForeground}
          />
        </TouchableOpacity>
      </View>

      <View style={[styles.summaryRow, { paddingHorizontal: 16, marginBottom: 12 }]}>
        <View
          style={[styles.summaryCard, { backgroundColor: colors.primary + "18", flex: 1 }]}
        >
          <MaterialCommunityIcons name="star" size={20} color="#FFD93D" />
          <Text style={[styles.summaryValue, { color: colors.foreground }]}>
            {points}
          </Text>
          <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
            总积分
          </Text>
        </View>
        <View
          style={[styles.summaryCard, { backgroundColor: "#2ED573" + "18", flex: 1 }]}
        >
          <MaterialCommunityIcons
            name="check-circle"
            size={20}
            color="#2ED573"
          />
          <Text style={[styles.summaryValue, { color: colors.foreground }]}>
            {done.length}
          </Text>
          <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
            已完成
          </Text>
        </View>
        <View
          style={[styles.summaryCard, { backgroundColor: "#FFD93D" + "18", flex: 1 }]}
        >
          <MaterialCommunityIcons name="plus-circle" size={20} color="#FFD93D" />
          <Text style={[styles.summaryValue, { color: colors.foreground }]}>
            +{earnedToday}
          </Text>
          <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
            今日获得
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: bottomPad + 80, paddingHorizontal: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {pending.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              待完成 ({pending.length})
            </Text>
            {pending.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onComplete={() => completeTask(task.id)}
              />
            ))}
          </>
        )}

        {done.length > 0 && (
          <>
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.mutedForeground, marginTop: 16 },
              ]}
            >
              已完成 ({done.length})
            </Text>
            {done.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onComplete={() => {}}
              />
            ))}
          </>
        )}

        {tasks.length === 0 && (
          <View style={styles.empty}>
            <MaterialCommunityIcons
              name="clipboard-list-outline"
              size={60}
              color={colors.mutedForeground}
            />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              暂无任务
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              请家长在家长模式中添加任务
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/parent-panel")}
              style={[styles.parentEntryBtn, { backgroundColor: colors.primary }]}
              activeOpacity={0.85}
            >
              <MaterialCommunityIcons
                name="account-cog"
                size={18}
                color={colors.primaryForeground}
              />
              <Text
                style={[styles.parentEntryText, { color: colors.primaryForeground }]}
              >
                进入家长模式
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {pending.length === 0 && tasks.length > 0 && (
          <View
            style={[
              styles.allDoneBanner,
              {
                backgroundColor: "#2ED573" + "18",
                borderColor: "#2ED573" + "40",
              },
            ]}
          >
            <MaterialCommunityIcons
              name="party-popper"
              size={28}
              color="#2ED573"
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.allDoneTitle, { color: "#2ED573" }]}>
                全部完成！
              </Text>
              <Text
                style={[styles.allDoneDesc, { color: colors.mutedForeground }]}
              >
                今天的任务全部完成了，快去商店换食物喂宠物吧！
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
  },
  parentBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryRow: {
    flexDirection: "row",
    gap: 10,
  },
  summaryCard: {
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 14,
    gap: 2,
  },
  summaryValue: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  summaryLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  scroll: { flex: 1 },
  sectionTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 10,
  },
  empty: {
    alignItems: "center",
    paddingTop: 60,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  emptyDesc: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  parentEntryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
  },
  parentEntryText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  allDoneBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 8,
  },
  allDoneTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  allDoneDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
});
