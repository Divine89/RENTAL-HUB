import React from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { categories } from "@/lib/data";

interface CategoryFilterProps {
  selected: string;
  onSelect: (id: string) => void;
}

export default function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  const handlePress = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelect(id);
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {categories.map((cat) => {
        const isActive = selected === cat.id;
        return (
          <Pressable
            key={cat.id}
            style={[styles.item, isActive && styles.itemActive]}
            onPress={() => handlePress(cat.id)}
          >
            <Ionicons
              name={cat.icon as any}
              size={22}
              color={isActive ? Colors.dark : Colors.gray}
            />
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {cat.label}
            </Text>
            {isActive && <View style={styles.indicator} />}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    gap: 20,
    paddingBottom: 12,
  },
  item: {
    alignItems: "center",
    gap: 4,
    paddingBottom: 8,
    position: "relative",
    minWidth: 56,
  },
  itemActive: {},
  label: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray,
  },
  labelActive: {
    color: Colors.dark,
  },
  indicator: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: Colors.dark,
    borderRadius: 1,
  },
});
