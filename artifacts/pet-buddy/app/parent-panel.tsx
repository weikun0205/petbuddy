import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TaskCard } from "@/components/TaskCard";
import { TaskCategory, useGame } from "@/context/GameContext";
import { useColors } from "@/hooks/useColors";

const CATEGORIES: { value: TaskCategory; label: string; icon: string; color: string }[] = [
  { value: "study", label: "学习", icon: "book-open-variant", color: "#4ECDC4" },
  { value: "chores", label: "家务", icon: "broom", color: "#FF6B35" },
  { value: "exercise", label: "锻炼", icon: "run-fast", color: "#2ED573" },
  { value: "other", label: "其他", icon: "star-four-points", color: "#FFD93D" },
];

export default function ParentPanelScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { tasks, addTask, deleteTask, resetDailyTasks, points } = useGame();

  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newPoints, setNewPoints] = useState("5");
  const [newCategory, setNewCategory] = useState<TaskCategory>("study");
  const [showForm, setShowForm] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    const pts = parseInt(newPoints) || 5;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    addTask({
      title: newTitle.trim(),
      description: newDesc.trim() || "完成任务获得积分",
      points: Math.min(Math.max(pts, 1), 50),
      category: newCategory,
    });
    setNewTitle("");
    setNewDesc("");
    setNewPoints("5");
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    Alert.alert("删除任务", "确定要删除这个任务吗？", [
      { text: "取消", style: "cancel" },
      {
        text: "删除",
        style: "destructive",
        onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          deleteTask(id);
        },
      },
    ]);
  };

  const handleReset = () => {
    Alert.alert("重置任务", "将所有任务重置为未完成状态（每日开始时使用）", [
      { text: "取消", style: "cancel" },
      {
        text: "重置",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          resetDailyTasks();
        },
      },
    ]);
  };

  return (
    <View
      style={[
        styles.root,
        { backgroundColor: colors.background, paddingTop: topPad },
      ]}
    >
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={26}
            color={colors.foreground}
          />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>
          家长模式
        </Text>
        <View style={[styles.ptsBadge, { backgroundColor: colors.accent + "40" }]}>
          <MaterialCommunityIcons name="star" size={16} color="#FFD93D" />
          <Text style={[styles.ptsText, { color: colors.foreground }]}>
            {points}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: bottomPad + 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              任务列表
            </Text>
            <TouchableOpacity
              onPress={handleReset}
              style={[styles.resetBtn, { backgroundColor: colors.muted }]}
            >
              <MaterialCommunityIcons
                name="refresh"
                size={16}
                color={colors.mutedForeground}
              />
              <Text
                style={[styles.resetText, { color: colors.mutedForeground }]}
              >
                每日重置
              </Text>
            </TouchableOpacity>
          </View>

          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onComplete={() => {}}
              onDelete={() => handleDelete(task.id)}
              showDelete
            />
          ))}

          {tasks.length === 0 && (
            <View style={styles.empty}>
              <MaterialCommunityIcons
                name="clipboard-text-outline"
                size={48}
                color={colors.mutedForeground}
              />
              <Text
                style={[styles.emptyText, { color: colors.mutedForeground }]}
              >
                暂无任务，添加第一个任务吧
              </Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          onPress={() => setShowForm(!showForm)}
          style={[
            styles.addToggleBtn,
            { backgroundColor: showForm ? colors.muted : colors.primary },
          ]}
          activeOpacity={0.85}
        >
          <MaterialCommunityIcons
            name={showForm ? "minus" : "plus"}
            size={22}
            color={showForm ? colors.mutedForeground : colors.primaryForeground}
          />
          <Text
            style={[
              styles.addToggleText,
              {
                color: showForm
                  ? colors.mutedForeground
                  : colors.primaryForeground,
              },
            ]}
          >
            {showForm ? "收起" : "添加新任务"}
          </Text>
        </TouchableOpacity>

        {showForm && (
          <View
            style={[
              styles.form,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={[styles.formLabel, { color: colors.foreground }]}>
              任务名称
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
              value={newTitle}
              onChangeText={setNewTitle}
              placeholder="例如：复习功课"
              placeholderTextColor={colors.mutedForeground}
              maxLength={20}
            />

            <Text style={[styles.formLabel, { color: colors.foreground }]}>
              任务说明
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
              value={newDesc}
              onChangeText={setNewDesc}
              placeholder="简单描述一下任务内容"
              placeholderTextColor={colors.mutedForeground}
              maxLength={40}
            />

            <Text style={[styles.formLabel, { color: colors.foreground }]}>
              奖励积分 (1–50)
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
              value={newPoints}
              onChangeText={setNewPoints}
              keyboardType="number-pad"
              maxLength={2}
            />

            <Text style={[styles.formLabel, { color: colors.foreground }]}>
              任务类型
            </Text>
            <View style={styles.catRow}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.value}
                  onPress={() => setNewCategory(cat.value)}
                  style={[
                    styles.catBtn,
                    {
                      backgroundColor:
                        newCategory === cat.value
                          ? cat.color + "30"
                          : colors.muted,
                      borderColor:
                        newCategory === cat.value ? cat.color : "transparent",
                      borderWidth: newCategory === cat.value ? 1.5 : 0,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={cat.icon as never}
                    size={18}
                    color={
                      newCategory === cat.value ? cat.color : colors.mutedForeground
                    }
                  />
                  <Text
                    style={[
                      styles.catLabel,
                      {
                        color:
                          newCategory === cat.value
                            ? cat.color
                            : colors.mutedForeground,
                      },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              onPress={handleAdd}
              disabled={!newTitle.trim()}
              style={[
                styles.submitBtn,
                {
                  backgroundColor: newTitle.trim()
                    ? colors.primary
                    : colors.muted,
                },
              ]}
              activeOpacity={0.85}
            >
              <Text
                style={[
                  styles.submitText,
                  {
                    color: newTitle.trim()
                      ? colors.primaryForeground
                      : colors.mutedForeground,
                  },
                ]}
              >
                添加任务
              </Text>
            </TouchableOpacity>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: { padding: 4 },
  title: {
    flex: 1,
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  ptsBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  ptsText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  scroll: { flex: 1, paddingHorizontal: 16 },
  section: { marginTop: 16 },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  resetText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  empty: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  addToggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: 14,
  },
  addToggleText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  form: {
    marginTop: 16,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1.5,
    gap: 8,
  },
  formLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    marginTop: 4,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  catRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  catBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  catLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  submitBtn: {
    marginTop: 8,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  submitText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
