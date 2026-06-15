import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PetAvatar } from "@/components/PetAvatar";
import { StatBar } from "@/components/StatBar";
import { useGame } from "@/context/GameContext";
import { useColors } from "@/hooks/useColors";

function getMood(hunger: number, happiness: number, health: number) {
  const avg = (hunger + happiness + health) / 3;
  if (avg > 65) return "happy" as const;
  if (avg > 35) return "neutral" as const;
  return "sad" as const;
}

function getMoodText(hunger: number, happiness: number, health: number) {
  if (health < 30) return "感觉不舒服...";
  if (hunger < 25) return "好饿啊...喂我吃东西吧";
  if (happiness < 25) return "有点无聊...";
  const avg = (hunger + happiness + health) / 3;
  if (avg > 80) return "好开心！状态超棒！";
  if (avg > 60) return "感觉不错！";
  return "还好，需要多关心我哦";
}

interface ActionBtnProps {
  icon: string;
  label: string;
  count: number;
  color: string;
  onPress: () => void;
}

function ActionBtn({ icon, label, count, color, onPress }: ActionBtnProps) {
  const colors = useColors();
  const disabled = count <= 0;
  return (
    <TouchableOpacity
      onPress={() => {
        if (disabled) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      activeOpacity={disabled ? 1 : 0.75}
      style={[
        styles.actionBtn,
        {
          backgroundColor: disabled ? colors.muted : color + "20",
          borderColor: disabled ? colors.border : color,
          opacity: disabled ? 0.5 : 1,
        },
      ]}
    >
      <MaterialCommunityIcons
        name={icon as never}
        size={28}
        color={disabled ? colors.mutedForeground : color}
      />
      <Text
        style={[
          styles.actionLabel,
          { color: disabled ? colors.mutedForeground : color },
        ]}
      >
        {label}
      </Text>
      <View
        style={[
          styles.countBadge,
          { backgroundColor: disabled ? colors.border : color },
        ]}
      >
        <Text style={styles.countText}>{count}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function PetScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { pet, loading, points, inventory, feedPet, givePetWater, givePetTreat, givePetMedicine, playWithPet } = useGame();

  if (loading || !pet) return null;

  const mood = getMood(pet.hunger, pet.happiness, pet.health);
  const moodText = getMoodText(pet.hunger, pet.happiness, pet.health);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 4 }]}>
        <View style={styles.nameArea}>
          <Text style={[styles.petName, { color: colors.foreground }]}>
            {pet.name}
          </Text>
          <Text style={[styles.moodText, { color: colors.mutedForeground }]}>
            {moodText}
          </Text>
        </View>
        <View style={[styles.pointsBadge, { backgroundColor: colors.accent + "30" }]}>
          <MaterialCommunityIcons name="star" size={18} color="#FFD93D" />
          <Text style={[styles.pointsText, { color: colors.foreground }]}>
            {points}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: bottomPad + 80 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.petArea}>
          <PetAvatar type={pet.type} mood={mood} size={120} />
        </View>

        <View style={[styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <StatBar
            label="饥饿值"
            value={pet.hunger}
            iconColor="#FF6B35"
            iconLabel="🍖"
          />
          <StatBar
            label="心情值"
            value={pet.happiness}
            iconColor="#FFD93D"
            iconLabel="😊"
          />
          <StatBar
            label="健康值"
            value={pet.health}
            iconColor="#2ED573"
            iconLabel="💚"
          />
        </View>

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          背包道具（去商店兑换更多）
        </Text>

        <View style={styles.actionsGrid}>
          <ActionBtn
            icon="food-apple"
            label="喂食"
            count={inventory.food}
            color="#FF6B35"
            onPress={feedPet}
          />
          <ActionBtn
            icon="water"
            label="喝水"
            count={inventory.water}
            color="#4ECDC4"
            onPress={givePetWater}
          />
          <ActionBtn
            icon="candy"
            label="零食"
            count={inventory.treat}
            color="#FFD93D"
            onPress={givePetTreat}
          />
          <ActionBtn
            icon="gamepad-variant"
            label="玩耍"
            count={inventory.toy}
            color="#A29BFE"
            onPress={playWithPet}
          />
          <ActionBtn
            icon="pill"
            label="药品"
            count={inventory.medicine}
            color="#2ED573"
            onPress={givePetMedicine}
          />
        </View>

        {pet.hunger < 25 && (
          <View style={[styles.alertBanner, { backgroundColor: "#FF4757" + "18", borderColor: "#FF4757" + "40" }]}>
            <MaterialCommunityIcons name="alert-circle" size={18} color="#FF4757" />
            <Text style={[styles.alertText, { color: "#FF4757" }]}>
              宠物很饿了！去完成任务换食物吧
            </Text>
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
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  nameArea: { gap: 2 },
  petName: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
  },
  moodText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  pointsBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    marginTop: 4,
  },
  pointsText: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  scroll: { flex: 1 },
  petArea: {
    alignItems: "center",
    paddingVertical: 20,
  },
  statsCard: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1.5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionLabel: {
    marginTop: 20,
    marginBottom: 10,
    marginHorizontal: 20,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 10,
  },
  actionBtn: {
    width: "18%",
    minWidth: 60,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    gap: 4,
    position: "relative",
  },
  actionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  countBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  countText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  alertBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  alertText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
});
