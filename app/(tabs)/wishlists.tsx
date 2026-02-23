import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Platform,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, router } from "expo-router";
import Colors from "@/constants/colors";
import ListingCard from "@/components/ListingCard";
import { listings } from "@/lib/data";
import { getWishlistedIds, toggleWishlist } from "@/lib/storage";
import { Ionicons } from "@expo/vector-icons";

export default function WishlistsScreen() {
  const insets = useSafeAreaInsets();
  const [wishlistedIds, setWishlistedIds] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadWishlists = useCallback(async () => {
    const ids = await getWishlistedIds();
    setWishlistedIds(ids);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadWishlists();
    }, [loadWishlists])
  );

  const wishlistedListings = listings.filter((l) =>
    wishlistedIds.includes(l.id)
  );

  const handleToggleWishlist = async (id: string) => {
    const updated = await toggleWishlist(id);
    setWishlistedIds(updated);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadWishlists();
    setRefreshing(false);
  }, [loadWishlists]);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={styles.container}>
      <FlatList
        data={wishlistedListings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: insets.top + 16 + webTopInset,
            paddingBottom: Platform.OS === "web" ? 84 : 100,
          },
          wishlistedListings.length === 0 && styles.emptyList,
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
          <View style={styles.header}>
            <Text style={styles.title}>Wishlists</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="heart-outline" size={56} color={Colors.lightGray} />
            <Text style={styles.emptyTitle}>No wishlists yet</Text>
            <Text style={styles.emptyText}>
              Tap the heart on any listing to save it here
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cardContainer}>
            <ListingCard
              listing={item}
              isWishlisted={true}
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
    paddingTop: 16,
  },
  emptyList: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: Colors.dark,
  },
  cardContainer: {
    paddingHorizontal: 20,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark,
    textAlign: "center",
  },
  emptyText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
    textAlign: "center",
  },
});
