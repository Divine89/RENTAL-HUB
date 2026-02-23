import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Crypto from "expo-crypto";
import Colors from "@/constants/colors";
import { listings, type Booking } from "@/lib/data";
import { addBooking } from "@/lib/storage";

const CHECK_IN_OPTIONS = [
  { label: "Mar 15", value: "Mar 15" },
  { label: "Apr 1", value: "Apr 1" },
  { label: "May 10", value: "May 10" },
  { label: "Jun 5", value: "Jun 5" },
];

const STAY_DURATIONS = [
  { label: "3 nights", value: 3 },
  { label: "5 nights", value: 5 },
  { label: "7 nights", value: 7 },
];

export default function BookingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [guests, setGuests] = useState(1);
  const [selectedDate, setSelectedDate] = useState(0);
  const [selectedDuration, setSelectedDuration] = useState(1);
  const [isBooking, setIsBooking] = useState(false);

  const listing = listings.find((l) => l.id === id);

  if (!listing) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Listing not found</Text>
      </View>
    );
  }

  const nights = STAY_DURATIONS[selectedDuration].value;
  const subtotal = listing.price * nights;
  const serviceFee = Math.round(subtotal * 0.12);
  const total = subtotal + serviceFee;

  const handleBook = async () => {
    setIsBooking(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const checkIn = CHECK_IN_OPTIONS[selectedDate].value;
    const booking: Booking = {
      id: Crypto.randomUUID(),
      listingId: listing.id,
      checkIn,
      checkOut: `${checkIn} + ${nights}d`,
      guests,
      totalPrice: total,
      status: "upcoming",
    };

    await addBooking(booking);

    setTimeout(() => {
      setIsBooking(false);
      Alert.alert(
        "Booking Confirmed!",
        `Your stay at ${listing.location} has been booked.`,
        [
          {
            text: "View Trips",
            onPress: () => {
              router.dismiss();
              setTimeout(() => router.push("/(tabs)/trips"), 300);
            },
          },
          {
            text: "OK",
            onPress: () => router.dismiss(),
          },
        ]
      );
    }, 800);
  };

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + 10 + webTopInset },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.closeButton}>
          <Ionicons name="close" size={24} color={Colors.dark} />
        </Pressable>
        <Text style={styles.headerTitle}>Confirm reservation</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={{
          paddingBottom: 120 + (Platform.OS === "web" ? 34 : insets.bottom),
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.listingPreview}>
          <Image
            source={{ uri: listing.images[0] }}
            style={styles.previewImage}
            contentFit="cover"
            transition={200}
          />
          <View style={styles.previewInfo}>
            <Text style={styles.previewTitle} numberOfLines={2}>
              {listing.title}
            </Text>
            <Text style={styles.previewLocation}>{listing.location}</Text>
            <View style={styles.previewRating}>
              <Ionicons name="star" size={13} color={Colors.dark} />
              <Text style={styles.previewRatingText}>
                {listing.rating} ({listing.reviewCount})
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Check-in date</Text>
          <View style={styles.optionsRow}>
            {CHECK_IN_OPTIONS.map((opt, i) => (
              <Pressable
                key={i}
                style={[
                  styles.optionChip,
                  selectedDate === i && styles.optionChipActive,
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelectedDate(i);
                }}
              >
                <Text
                  style={[
                    styles.optionChipText,
                    selectedDate === i && styles.optionChipTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Duration</Text>
          <View style={styles.optionsRow}>
            {STAY_DURATIONS.map((opt, i) => (
              <Pressable
                key={i}
                style={[
                  styles.optionChip,
                  selectedDuration === i && styles.optionChipActive,
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelectedDuration(i);
                }}
              >
                <Text
                  style={[
                    styles.optionChipText,
                    selectedDuration === i && styles.optionChipTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Guests</Text>
          <View style={styles.guestSelector}>
            <Pressable
              onPress={() => {
                if (guests > 1) {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setGuests((g) => g - 1);
                }
              }}
              style={[
                styles.guestButton,
                guests <= 1 && styles.guestButtonDisabled,
              ]}
            >
              <Ionicons
                name="remove"
                size={20}
                color={guests <= 1 ? Colors.lightGray : Colors.dark}
              />
            </Pressable>
            <Text style={styles.guestCount}>{guests}</Text>
            <Pressable
              onPress={() => {
                if (guests < listing.maxGuests) {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setGuests((g) => g + 1);
                }
              }}
              style={[
                styles.guestButton,
                guests >= listing.maxGuests && styles.guestButtonDisabled,
              ]}
            >
              <Ionicons
                name="add"
                size={20}
                color={
                  guests >= listing.maxGuests ? Colors.lightGray : Colors.dark
                }
              />
            </Pressable>
          </View>
          <Text style={styles.guestMax}>
            Maximum {listing.maxGuests} guests
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Price details</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>
              ${listing.price} x {nights} nights
            </Text>
            <Text style={styles.priceValue}>${subtotal}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Service fee</Text>
            <Text style={styles.priceValue}>${serviceFee}</Text>
          </View>
          <View style={[styles.priceRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>${total}</Text>
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          {
            paddingBottom:
              Platform.OS === "web" ? 34 : Math.max(insets.bottom, 16),
          },
        ]}
      >
        <Pressable
          style={({ pressed }) => [
            styles.confirmButton,
            pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
            isBooking && { opacity: 0.7 },
          ]}
          onPress={handleBook}
          disabled={isBooking}
        >
          <Text style={styles.confirmText}>
            {isBooking ? "Confirming..." : `Reserve · $${total}`}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  notFoundText: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  closeButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark,
  },
  scrollContent: {
    flex: 1,
  },
  listingPreview: {
    flexDirection: "row",
    padding: 20,
    gap: 14,
  },
  previewImage: {
    width: 110,
    height: 90,
    borderRadius: 12,
  },
  previewInfo: {
    flex: 1,
    justifyContent: "center",
    gap: 3,
  },
  previewTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark,
  },
  previewLocation: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
  },
  previewRating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  previewRatingText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.dark,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.lightGray,
    marginHorizontal: 20,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark,
    marginBottom: 14,
  },
  optionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  optionChip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: Colors.lightGray,
    backgroundColor: Colors.white,
  },
  optionChipActive: {
    borderColor: Colors.dark,
    backgroundColor: Colors.dark,
  },
  optionChipText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark,
  },
  optionChipTextActive: {
    color: Colors.white,
  },
  guestSelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  guestButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: Colors.lightGray,
    alignItems: "center",
    justifyContent: "center",
  },
  guestButtonDisabled: {
    borderColor: Colors.border,
  },
  guestCount: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark,
    minWidth: 24,
    textAlign: "center",
  },
  guestMax: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
    marginTop: 8,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  priceLabel: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.darkGray,
  },
  priceValue: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.dark,
  },
  totalRow: {
    marginTop: 10,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.lightGray,
  },
  totalLabel: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: Colors.dark,
  },
  totalValue: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: Colors.dark,
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 16,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  confirmButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  confirmText: {
    color: Colors.white,
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
});
