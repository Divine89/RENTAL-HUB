import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Pressable,
  Platform,
  Alert,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, router } from "expo-router";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { listings, type Booking } from "@/lib/data";
import { getBookings, cancelBooking } from "@/lib/storage";

function BookingCard({ booking }: { booking: Booking }) {
  const listing = listings.find((l) => l.id === booking.listingId);
  if (!listing) return null;

  const statusColor =
    booking.status === "upcoming"
      ? Colors.success
      : booking.status === "cancelled"
      ? Colors.error
      : Colors.gray;

  const statusLabel =
    booking.status === "upcoming"
      ? "Upcoming"
      : booking.status === "cancelled"
      ? "Cancelled"
      : "Completed";

  return (
    <Pressable
      style={styles.bookingCard}
      onPress={() => router.push(`/listing/${listing.id}`)}
    >
      <Image
        source={{ uri: listing.images[0] }}
        style={styles.bookingImage}
        contentFit="cover"
        transition={200}
      />
      <View style={styles.bookingInfo}>
        <Text style={styles.bookingLocation} numberOfLines={1}>
          {listing.location}
        </Text>
        <Text style={styles.bookingHost}>
          Hosted by {listing.hostName}
        </Text>
        <Text style={styles.bookingDates}>
          {booking.checkIn} - {booking.checkOut}
        </Text>
        <View style={styles.statusRow}>
          <View
            style={[styles.statusDot, { backgroundColor: statusColor }]}
          />
          <Text style={[styles.statusText, { color: statusColor }]}>
            {statusLabel}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function TripsScreen() {
  const insets = useSafeAreaInsets();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadBookings = useCallback(async () => {
    const data = await getBookings();
    setBookings(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadBookings();
    }, [loadBookings])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadBookings();
    setRefreshing(false);
  }, [loadBookings]);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={styles.container}>
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: insets.top + 16 + webTopInset,
            paddingBottom: Platform.OS === "web" ? 84 : 100,
          },
          bookings.length === 0 && styles.emptyList,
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
            <Text style={styles.title}>Trips</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="airplane-outline" size={56} color={Colors.lightGray} />
            <Text style={styles.emptyTitle}>No trips yet</Text>
            <Text style={styles.emptyText}>
              When you book a stay, it will appear here
            </Text>
            <Pressable
              style={styles.exploreButton}
              onPress={() => router.push("/")}
            >
              <Text style={styles.exploreButtonText}>Start exploring</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => <BookingCard booking={item} />}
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
  bookingCard: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: Colors.white,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  bookingImage: {
    width: 110,
    height: 120,
  },
  bookingInfo: {
    flex: 1,
    padding: 12,
    justifyContent: "center",
    gap: 3,
  },
  bookingLocation: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark,
  },
  bookingHost: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
  },
  bookingDates: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.darkGray,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 2,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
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
  exploreButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 8,
  },
  exploreButtonText: {
    color: Colors.white,
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
});
