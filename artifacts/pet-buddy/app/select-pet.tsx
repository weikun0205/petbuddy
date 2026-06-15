import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PET_CONFIG, PetAvatar } from "@/components/PetAvatar";
import { PetType, useGame } from "@/context/GameContext";
import { useColors } from "@/hooks/useColors";

const PET_TYPES: PetType[] = [
  "dog",
  "cat",
  "bird",
  "rabbit",
  "elephant",
  "pig",
  "cow",
  "fish",
];

export default function SelectPetScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { selectPet } = useGame();
  const [selected, setSelected] = useState<PetType | null>(null);
  const [petName, setPetName] = useState("");

  const handleSelect = (type: PetType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelected(type);
    if (!petName) {
      setPetName(PET_CONFIG[type].label);
    }
  };

  const handleConfirm = () => {
    if (!selected || !petName.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    selectPet(selected, petName.trim());
    router.replace("/(tabs)");
  };

  const topPad =
    Platform.OS === "web" ? 67 : insets.top;
  const bottomPad =
    Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View
      style={[
        styles.root,
        { backgroundColor: colors.background, paddingTop: topPad },
      ]}
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.heading, { color: colors.foreground }]}>
          选择你的宠物
        </Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>
          选一只小动物陪伴你一起成长吧！
        </Text>

        {selected && (
          <View style={styles.previewArea}>
            <PetAvatar type={selected} mood="happy" size={100} />
          </View>
        )}

        <View style={styles.grid}>
          {PET_TYPES.map((type) => {
            const config = PET_CONFIG[type];
            const isSelected = selected === type;
            return (
              <TouchableOpacity
                key={type}
                onPress={() => handleSelect(type)}
                activeOpacity={0.8}
                style={[
                  styles.petCard,
                  {
                    backgroundColor: isSelected
                      ? config.bgColor
                      : colors.card,
                    borderColor: isSelected
                      ? config.color
                      : colors.border,
                    borderWidth: isSelected ? 2.5 : 1.5,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name={config.icon as never}
                  size={44}
                  color={config.color}
                />
                <Text
                  style={[
                    styles.petLabel,
                    {
                      color: isSelected ? config.color : colors.foreground,
                      fontFamily: isSelected
                        ? "Inter_700Bold"
                        : "Inter_500Medium",
                    },
                  ]}
                >
                  {config.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {selected && (
          <View style={styles.nameSection}>
            <Text
              style={[styles.nameLabel, { color: colors.foreground }]}
            >
              给宠物起个名字
            </Text>
            <TextInput
              style={[
                styles.nameInput,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
              value={petName}
              onChangeText={setPetName}
              placeholder="宠物名字"
              placeholderTextColor={colors.mutedForeground}
              maxLength={10}
            />
          </View>
        )}

        <TouchableOpacity
          onPress={handleConfirm}
          disabled={!selected || !petName.trim()}
          style={[
            styles.confirmBtn,
            {
              backgroundColor:
                selected && petName.trim()
                  ? colors.primary
                  : colors.muted,
            },
          ]}
          activeOpacity={0.85}
        >
          <Text
            style={[
              styles.confirmText,
              {
                color:
                  selected && petName.trim()
                    ? colors.primaryForeground
                    : colors.mutedForeground,
              },
            ]}
          >
            开始养宠物！
          </Text>
          <MaterialCommunityIcons
            name="arrow-right"
            size={22}
            color={
              selected && petName.trim()
                ? colors.primaryForeground
                : colors.mutedForeground
            }
          />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 16,
    alignItems: "center",
  },
  heading: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    marginBottom: 6,
  },
  sub: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginBottom: 20,
  },
  previewArea: {
    marginBottom: 20,
    alignItems: "center",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "center",
    width: "100%",
  },
  petCard: {
    width: "22%",
    minWidth: 70,
    aspectRatio: 0.9,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  petLabel: {
    fontSize: 13,
    textAlign: "center",
  },
  nameSection: {
    width: "100%",
    marginTop: 24,
    gap: 10,
  },
  nameLabel: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  nameInput: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 18,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
  },
  confirmBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 24,
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 30,
    width: "100%",
  },
  confirmText: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
});
