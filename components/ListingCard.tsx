import React, { useRef, useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Dimensions,
  FlatList,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import type { Listing } from "@/lib/data";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH - 40;
const CARD_IMAGE_HEIGHT = CARD_WIDTH * 0.65;

interface ListingCardProps {
  listing: Listing;
  isWishlisted: boolean;
  onPress: () => void;
  onToggleWishlist: () => void;
}

export default function ListingCard({
  listing,
  isWishlisted,
  onPress,
  onToggleWishlist,
}: ListingCardProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / CARD_WIDTH);
    setActiveIndex(index);
  };

  const handleWishlist = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggleWishlist();
  };

  return (
    <Pressable style={styles.container} onPress={onPress}>
      <View style={styles.imageContainer}>
        <FlatList
          data={listing.images}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          keyExtractor={(_, i) => i.toString()}
          renderItem={({ item }) => (
            <Image
              source={{ uri: item }}
              style={styles.image}
              contentFit="cover"
              transition={200}
            />
          )}
        />
        <View style={styles.pagination}>
          {listing.images.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === activeIndex ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>
        <Pressable
          style={styles.heartButton}
          onPress={handleWishlist}
          hitSlop={10}
        >
          <Ionicons
            name={isWishlisted ? "heart" : "heart-outline"}
            size={26}
            color={isWishlisted ? Colors.primary : Colors.white}
          />
        </Pressable>
        {listing.isSuperhost && (
          <View style={styles.superhostBadge}>
            <Text style={styles.superhostText}>Superhost</Text>
          </View>
        )}
      </View>
      <View style={styles.info}>
        <View style={styles.titleRow}>
          <Text style={styles.location} numberOfLines={1}>
            {listing.location}
          </Text>
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={14} color={Colors.dark} />
            <Text style={styles.rating}>{listing.rating}</Text>
          </View>
        </View>
        <Text style={styles.distance} numberOfLines={1}>
          {listing.distance}
        </Text>
        <Text style={styles.dates}>{listing.dates}</Text>
        <Text style={styles.price}>
          <Text style={styles.priceAmount}>${listing.price}</Text> night
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  imageContainer: {
    borderRadius: 16,
    overflow: "hidden",
    position: "relative",
  },
  image: {
    width: CARD_WIDTH,
    height: CARD_IMAGE_HEIGHT,
  },
  pagination: {
    position: "absolute",
    bottom: 12,
    flexDirection: "row",
    alignSelf: "center",
    gap: 5,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  dotActive: {
    backgroundColor: Colors.white,
  },
  dotInactive: {
    backgroundColor: "rgba(255,255,255,0.5)",
  },
  heartButton: {
    position: "absolute",
    top: 14,
    right: 14,
  },
  superhostBadge: {
    position: "absolute",
    top: 14,
    left: 14,
    backgroundColor: Colors.white,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  superhostText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark,
  },
  info: {
    marginTop: 10,
    paddingHorizontal: 2,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  location: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark,
    flex: 1,
    marginRight: 8,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  rating: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.dark,
  },
  distance: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
    marginTop: 2,
  },
  dates: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
    marginTop: 2,
  },
  price: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.dark,
    marginTop: 4,
  },
  priceAmount: {
    fontFamily: "Inter_600SemiBold",
  },
});
