import React, { useState, useCallback, useEffect } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  Platform,
  RefreshControl,
  StatusBar,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import SearchBar from "@/components/SearchBar";
import CategoryFilter from "@/components/CategoryFilter";
import ListingCard from "@/components/ListingCard";
import { listings } from "@/lib/data";
import { getWishlistedIds, toggleWishlist } from "@/lib/storage";

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [wishlistedIds, setWishlistedIds] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadWishlists = useCallback(async () => {
    const ids = await getWishlistedIds();
    setWishlistedIds(ids);
  }, []);

  useEffect(() => {
    loadWishlists();
  }, [loadWishlists]);

  const filteredListings =
    selectedCategory === "all"
      ? listings
      : listings.filter((l) => l.category === selectedCategory);

  const handleToggleWishlist = async (id: string) => {
    const updated = await toggleWishlist(id);
    setWishlistedIds(updated);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await loadWishlists();
    setRefreshing(false);
  }, [loadWishlists]);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <FlatList
        data={filteredListings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: insets.top + 12 + webTopInset,
            paddingBottom: Platform.OS === "web" ? 84 : 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }
        ListHeaderComponent={
          <View>
            <SearchBar />
            <CategoryFilter
              selected={selectedCategory}
              onSelect={setSelectedCategory}
            />
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cardContainer}>
            <ListingCard
              listing={item}
              isWishlisted={wishlistedIds.includes(item.id)}
              onPress={() => router.push(`/listing/${item.id}`)}
              onToggleWishlist={() => handleToggleWishlist(item.id)}
            />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  listContent: {
    paddingTop: 12,
  },
  cardContainer: {
    paddingHorizontal: 20,
  },
});
