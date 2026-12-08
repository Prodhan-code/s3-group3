// Feature: Opening hours and sold out
// Owner: 2411147
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase.js";

export function isItemSoldOut(item) {
  // Keep compatibility with menu items created before the soldOut field existed.
  return item.soldOut === true || item.available === false;
}

export function updateShopHours(vendorId, openHours) {
  return updateDoc(doc(db, "vendors", vendorId), {
    openHours: openHours.trim(),
  });
}

export function updateItemSoldOut(vendorId, itemId, soldOut) {
  return updateDoc(doc(db, "vendors", vendorId, "menu", itemId), {
    soldOut,
    // Keep the existing cart/menu availability field in sync.
    available: !soldOut,
  });
}