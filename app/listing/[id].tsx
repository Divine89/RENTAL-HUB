import React, { useState, useCallback, useRef } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Dimensions,
  Platform,
  FlatList,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Share,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  interpolate,
  withSpring,
} from "react-native-reanimated";
import Colors from "@/constants/colors";
import { listings } from "@/lib/data";
import { getWishlistedIds, toggleWishlist } from "@/lib/storage";
import { useFocusEffect } from "expo-router";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const IMAGE_HEIGHT = SCREEN_WIDTH * 0.75;

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const scrollY = useSharedValue(0);

  const listing = listings.find((l) => l.id === id);

  const loadWishlistState = useCallback(async () => {
    const ids = await getWishlistedIds();
    setIsWishlisted(ids.includes(id || ""));
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      loadWishlistState();
    }, [loadWishlistState])
  );

  if (!listing) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Listing not found</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.goBack}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const handleToggleWishlist = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await toggleWishlist(listing.id);
    setIsWishlisted((prev) => !prev);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out ${listing.title} in ${listing.location} on StayScape!`,
      });
    } catch {}
  };

  const handleImageScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setActiveImageIndex(index);
  };

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 120 + (Platform.OS === "web" ? 34 : insets.bottom),
        }}
      >
        <View style={styles.imageContainer}>
          <FlatList
            data={listing.images}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={handleImageScroll}
            scrollEventThrottle={16}
            keyExtractor={(_, i) => i.toString()}
            renderItem={({ item }) => (
              <Image
                source={{ uri: item }}
                style={styles.image}
                contentFit="cover"
                transition={300}
              />
            )}
          />
          <View style={styles.imagePagination}>
            {listing.images.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.imageDot,
                  i === activeImageIndex
                    ? styles.imageDotActive
                    : styles.imageDotInactive,
                ]}
              />
            ))}
          </View>
          <View
            style={[
              styles.headerActions,
              { top: insets.top + 10 + webTopInset },
            ]}
          >
            <Pressable
              style={styles.headerButton}
              onPress={() => router.back()}
            >
              <Ionicons name="chevron-back" size={22} color={Colors.dark} />
            </Pressable>
            <View style={styles.headerRight}>
              <Pressable style={styles.headerButton} onPress={handleShare}>
                <Ionicons
                  name="share-outline"
                  size={20}
                  color={Colors.dark}
                />
              </Pressable>
              <Pressable
                style={styles.headerButton}
                onPress={handleToggleWishlist}
              >
                <Ionicons
                  name={isWishlisted ? "heart" : "heart-outline"}
                  size={22}
                  color={isWishlisted ? Colors.primary : Colors.dark}
                />
              </Pressable>
            </View>
          </View>
          <View style={styles.imageCounter}>
            <Text style={styles.imageCounterText}>
              {activeImageIndex + 1}/{listing.images.length}
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{listing.title}</Text>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="star" size={16} color={Colors.dark} />
              <Text style={styles.statText}>
                {listing.rating} ({listing.reviewCount})
              </Text>
            </View>
            {listing.isSuperhost && (
              <View style={styles.statItem}>
                <Ionicons
                  name="shield-checkmark"
                  size={16}
                  color={Colors.dark}
                />
                <Text style={styles.statText}>Superhost</Text>
              </View>
            )}
            <Text style={styles.locationText}>{listing.location}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.hostSection}>
            <View style={styles.hostAvatar}>
              <Ionicons name="person" size={24} color={Colors.gray} />
            </View>
            <View style={styles.hostInfo}>
              <Text style={styles.hostType}>{listing.type}</Text>
              <Text style={styles.hostName}>
                Hosted by {listing.hostName}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailsRow}>
            <View style={styles.detailItem}>
              <Ionicons name="people-outline" size={20} color={Colors.darkGray} />
              <Text style={styles.detailText}>
                {listing.maxGuests} guests
              </Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="bed-outline" size={20} color={Colors.darkGray} />
              <Text style={styles.detailText}>
                {listing.bedrooms} bedrooms
              </Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="resize-outline" size={20} color={Colors.darkGray} />
              <Text style={styles.detailText}>{listing.beds} beds</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="water-outline" size={20} color={Colors.darkGray} />
              <Text style={styles.detailText}>
                {listing.bathrooms} baths
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>About this place</Text>
          <Text style={styles.description}>{listing.description}</Text>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>What this place offers</Text>
          <View style={styles.amenitiesGrid}>
            {listing.amenities.map((amenity, i) => (
              <View key={i} style={styles.amenityItem}>
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color={Colors.secondary}
                />
                <Text style={styles.amenityText}>{amenity}</Text>
              </View>
            ))}
          </View>

          <View style={styles.divider} />

          <View style={styles.reviewsSection}>
            <View style={styles.reviewsHeader}>
              <Ionicons name="star" size={18} color={Colors.dark} />
              <Text style={styles.reviewsTitle}>
                {listing.rating} · {listing.reviewCount} reviews
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.bookingBar,
          {
            paddingBottom:
              Platform.OS === "web" ? 34 : Math.max(insets.bottom, 16),
          },
        ]}
      >
        <View style={styles.priceInfo}>
          <Text style={styles.bookingPrice}>${listing.price}</Text>
          <Text style={styles.bookingPriceLabel}> night</Text>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.reserveButton,
            pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
          ]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push(`/booking/${listing.id}`);
          }}
        >
          <Text style={styles.reserveText}>Reserve</Text>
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
    gap: 12,
  },
  notFoundText: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark,
  },
  goBack: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.primary,
  },
  imageContainer: {
    position: "relative",
  },
  image: {
    width: SCREEN_WIDTH,
    height: IMAGE_HEIGHT,
  },
  imagePagination: {
    position: "absolute",
    bottom: 16,
    flexDirection: "row",
    alignSelf: "center",
    gap: 6,
  },
  imageDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  imageDotActive: {
    backgroundColor: Colors.white,
  },
  imageDotInactive: {
    backgroundColor: "rgba(255,255,255,0.5)",
  },
  headerActions: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerRight: {
    flexDirection: "row",
    gap: 10,
  },
  imageCounter: {
    position: "absolute",
    bottom: 16,
    right: 16,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  imageCounterText: {
    color: Colors.white,
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: Colors.dark,
    lineHeight: 30,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
    flexWrap: "wrap",
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark,
  },
  locationText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.darkGray,
    textDecorationLine: "underline",
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.lightGray,
    marginVertical: 20,
  },
  hostSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  hostAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.backgroundGray,
    alignItems: "center",
    justifyContent: "center",
  },
  hostInfo: {
    flex: 1,
  },
  hostType: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark,
  },
  hostName: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
    marginTop: 2,
  },
  detailsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  detailText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.darkGray,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark,
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.darkGray,
    lineHeight: 24,
  },
  amenitiesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  amenityItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: "47%",
    paddingVertical: 6,
  },
  amenityText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.darkGray,
  },
  reviewsSection: {
    marginBottom: 20,
  },
  reviewsHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  reviewsTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark,
  },
  bookingBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 16,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  priceInfo: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  bookingPrice: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.dark,
  },
  bookingPriceLabel: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.dark,
  },
  reserveButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 10,
  },
  reserveText: {
    color: Colors.white,
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
