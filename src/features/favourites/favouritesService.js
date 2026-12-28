// Feature 9: favourites
// Owner: 2416015

import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase"; // Adjust path if your firebase config is in src/lib/firebase or src/services/firebase

export function subscribeToFavourites(uid, callback, onError) {
  if (!uid) {
    callback([], { fromCache: false });
    return () => {};
  }

  const favColRef = collection(db, "users", uid, "favourites");
  return onSnapshot(
    favColRef,
    { includeMetadataChanges: true },
    (snapshot) => {
      const items = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
        pending: docSnap.metadata.hasPendingWrites,
      }));
      callback(items, { fromCache: snapshot.metadata.fromCache });
    },
    (error) => {
      console.error("Failed to load favourites:", error);
      if (onError) onError(error);
    },
  );
}

export function toggleFavouriteItem(uid, item, isCurrentlyFavourited) {
  if (!uid || !item?.id) return Promise.resolve();

  const favDocRef = doc(db, "users", uid, "favourites", String(item.id));

  if (isCurrentlyFavourited) {
    return deleteDoc(favDocRef);
  }

  return setDoc(favDocRef, {
    menuItemId: String(item.id),
    shopId: item.shopId || "",
    shopName: item.shopName || "Vendor",
    name: item.name || "Unnamed Dish",
    price: Number(item.price || 0),
    imageUrl: item.imageUrl || item.image || "",
    createdAt: serverTimestamp(),
    vendorOwnerUid: item.vendorOwnerUid || "",
  });
}
