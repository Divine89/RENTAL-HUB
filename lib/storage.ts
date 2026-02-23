import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Booking } from "./data";

const WISHLIST_KEY = "stayscape_wishlists";
const BOOKINGS_KEY = "stayscape_bookings";

export async function getWishlistedIds(): Promise<string[]> {
  const data = await AsyncStorage.getItem(WISHLIST_KEY);
  return data ? JSON.parse(data) : [];
}

export async function toggleWishlist(listingId: string): Promise<string[]> {
  const ids = await getWishlistedIds();
  const index = ids.indexOf(listingId);
  if (index > -1) {
    ids.splice(index, 1);
  } else {
    ids.push(listingId);
  }
  await AsyncStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
  return ids;
}

export async function getBookings(): Promise<Booking[]> {
  const data = await AsyncStorage.getItem(BOOKINGS_KEY);
  return data ? JSON.parse(data) : [];
}

export async function addBooking(booking: Booking): Promise<Booking[]> {
  const bookings = await getBookings();
  bookings.unshift(booking);
  await AsyncStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  return bookings;
}

export async function cancelBooking(bookingId: string): Promise<Booking[]> {
  const bookings = await getBookings();
  const updated = bookings.map((b) =>
    b.id === bookingId ? { ...b, status: "cancelled" as const } : b
  );
  await AsyncStorage.setItem(BOOKINGS_KEY, JSON.stringify(updated));
  return updated;
}
