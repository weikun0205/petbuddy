import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ResourceType, useGame } from "@/context/GameContext";
import { useColors } from "@/hooks/useColors";

interface ShopItem {
  id: ResourceType;
  name: string;
  description: string;
  effect: string;
  cost: number;
  icon: string;
  color: string;
  bgColor: string;
  amount: number;
  stat: string;
}

const SHOP_ITEMS: ShopItem[] = [
  {
    id: "food",
    name: "宠物食物",
    description: "补充宠物的饥饿值",
    effect: "+30 饥饿值",
    cost: 5,
    icon: "food-apple",
    color: "#FF6B35",
    bgColor: "#FFE8E0",
    amount: 30,
    stat: "hunger",
  },
  {
    id: "water",
    name: "清凉饮水",
    description: "给宠物补充水分",
    effect: "+15 饥饿值",
    cost: 3,
    icon: "water",
    color: "#4ECDC4",
    bgColor: "#E0F8F7",
    amount: 15,
    stat: "hunger",
  },
  {
    id: "treat",
    name: "美味零食",
    description: "让宠物心情大好",
    effect: "+25 心情值",
    cost: 8,
    icon: "candy",
    color: "#FFD93D",
    bgColor: "#FFF5CC",
    amount: 25,
    stat: "happiness",
  },
  {
    id: "toy",
    name: "好玩玩具",
    description: "陪宠物一起玩耍",
    effect: "+20 心情值",
    cost: 6,
    icon: "gamepad-variant",
    color: "#A29BFE",
    bgColor: "#EEE8FF",
    amount: 20,
    stat: "happiness",
  },
  {
    id: "medicine",
    name: "健康药品",
    description: "恢复宠物的健康",
    effect: "+20 健康值",
    cost: 10,
    icon: "pill",
    color: "#2ED573",
    bgColor: "#DFFFF0",
    amount: 20,
    stat: "health",
  },
];

export default function ShopScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { points, inventory, buyItem } = useGame();
  const [lastBought, setLastBought] = useState<string | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleBuy = (item: ShopItem) => {
    if (points < item.cost) {
      Alert.alert(
        "积分不足",
        `购买 ${item.name} 需要 ${item.cost} 积分，你还有 ${points} 积分。\n完成更多任务来赚取积分吧！`,
        [{ text: "知道了" }]
      );
      return;
    }
    const success = buyItem(item.id, item.cost);
    if (success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setLastBought(item.id);
      setTimeout(() => setLastBought(null), 1500);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 4 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          宠物商店
        </Text>
        <View
          style={[
            styles.pointsBadge,
            { backgroundColor: colors.accent + "30" },
          ]}
        >
          <MaterialCommunityIcons name="star" size={20} color="#FFD93D" />
          <Text style={[styles.pointsValue, { color: colors.foreground }]}>
            {points}
          </Text>
          <Text style={[styles.pointsLabel, { color: colors.mutedForeground }]}>
            积分
          </Text>
        </View>
      </View>

      <Text style={[styles.subheading, { color: colors.mutedForeground }]}>
        完成任务赚积分，兑换道具照顾宠物
      </Text>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: bottomPad + 80,
          gap: 12,
        }}
        showsVerticalScrollIndicator={false}
      >
        {SHOP_ITEMS.map((item) => {
          const canAfford = points >= item.cost;
          const inStock = inventory[item.id];
          const justBought = lastBought === item.id;

          return (
            <View
              key={item.id}
              style={[
                styles.itemCard,
                {
                  backgroundColor: justBought ? item.bgColor : colors.card,
                  borderColor: justBought ? item.color : colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.itemIcon,
                  { backgroundColor: item.bgColor },
                ]}
              >
                <MaterialCommunityIcons
                  name={item.icon as never}
                  size={36}
                  color={item.color}
                />
              </View>

              <View style={styles.itemInfo}>
                <View style={styles.itemNameRow}>
                  <Text
                    style={[styles.itemName, { color: colors.foreground }]}
                  >
                    {item.name}
                  </Text>
                  <View
                    style={[
                      styles.stockBadge,
                      { backgroundColor: colors.muted },
                    ]}
                  >
                    <Text
                      style={[styles.stockText, { color: colors.mutedForeground }]}
                    >
                      库存 {inStock}
                    </Text>
                  </View>
                </View>
                <Text
                  style={[styles.itemDesc, { color: colors.mutedForeground }]}
                >
                  {item.description}
                </Text>
                <View
                  style={[
                    styles.effectBadge,
                    { backgroundColor: item.color + "18" },
                  ]}
                >
                  <Text style={[styles.effectText, { color: item.color }]}>
                    {item.effect}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={() => handleBuy(item)}
                activeOpacity={canAfford ? 0.8 : 0.5}
                style={[
                  styles.buyBtn,
                  {
                    backgroundColor: canAfford
                      ? item.color
                      : colors.muted,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name="star"
                  size={14}
                  color={canAfford ? "#fff" : colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.buyBtnText,
                    {
                      color: canAfford ? "#fff" : colors.mutedForeground,
                    },
                  ]}
                >
                  {item.cost}
                </Text>
              </TouchableOpacity>
            </View>
          );
        })}

        <View
          style={[
            styles.tipCard,
            {
              backgroundColor: colors.primary + "12",
              borderColor: colors.primary + "30",
            },
          ]}
        >
          <MaterialCommunityIcons
            name="lightbulb-on"
            size={20}
            color={colors.primary}
          />
          <Text style={[styles.tipText, { color: colors.mutedForeground }]}>
            完成学习、家务、锻炼任务可以赚取积分，用来在这里买道具喂养宠物！
          </Text>
        </View>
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
    paddingBottom: 4,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
  },
  pointsBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  pointsValue: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  pointsLabel: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  subheading: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  scroll: { flex: 1 },
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  itemIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  itemInfo: {
    flex: 1,
    gap: 4,
  },
  itemNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  itemName: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  stockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  stockText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  itemDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  effectBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 2,
  },
  effectText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  buyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  buyBtnText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  tipCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 4,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
});
