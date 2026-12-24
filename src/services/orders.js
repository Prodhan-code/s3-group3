import { createOrderItem } from "../features.js";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase.js";

export const STATUSES = ["Received", "Preparing", "Ready", "Collected"];

// Feature: Offline student orders · Owner: 2411147
export function placeOrders(user, cart, details, activeDiscount = null) {
  if (!user?.uid) {
    throw new Error("You must be logged in to place an order.");
  }

  if (!cart.length) {
    throw new Error("Your cart is empty.");
  }

  const byVendor = new Map();

  for (const line of cart) {
    const vendorId = line.item.vendorId;

    if (!vendorId) {
      throw new Error(`"${line.item.name}" is missing its vendor ID.`);
    }

    const lines = byVendor.get(vendorId) ?? [];
    byVendor.set(vendorId, [...lines, line]);
  }

  const batch = writeBatch(db);

  for (const [vendorId, lines] of byVendor) {
    const firstItem = lines[0].item;
    const vendorOwnerUid = firstItem.vendorOwnerUid;

    if (!vendorOwnerUid) {
      throw new Error(
        `Shop details for "${firstItem.vendorName ?? "this vendor"}" are missing. Open that vendor page while online, then add the item again.`,
      );
    }

    if (lines.some((line) => line.item.vendorOwnerUid !== vendorOwnerUid)) {
      throw new Error("The cart has inconsistent shop owner details.");
    }

    const orderRef = doc(collection(db, "orders"));
    const subtotal = lines.reduce(
      (sum, { item, qty }) => sum + item.price * qty,
      0,
    );

    const appliesToThisVendor =
      activeDiscount && activeDiscount.vendorId === vendorId;
    const discountAmount = appliesToThisVendor
      ? Math.min(subtotal, Number(activeDiscount.discountAmount) || 0)
      : 0;
    const total = Math.max(
      0,
      Math.round((subtotal - discountAmount) * 100) / 100,
    );

    batch.set(orderRef, {
      studentUid: user.uid,
      studentName: details.name,
      mahallah: details.mahallah,
      pickupTime: details.pickupTime,
      vendorId,
      vendorName: firstItem.vendorName ?? "Unknown vendor",
      vendorOwnerUid,
      items: lines.map(createOrderItem),
      subtotal,
      discountAmount,
      promoCode: appliesToThisVendor ? activeDiscount.code : null,
      total,
      status: "Received",
      createdAt: serverTimestamp(),
    });
  }

  // Feature: Offline student orders · Owner: 2411147
  // Return now; Firestore applies the batch locally and syncs it when online.
  const syncPromise = batch.commit();

  return { syncPromise };
}

export function subscribeToMyOrders(uid, onData, onError) {
  const ordersQuery = query(
    collection(db, "orders"),
    where("studentUid", "==", uid),
  );

  return onSnapshot(
    ordersQuery,
    { includeMetadataChanges: true },
    (snapshot) => {
      const orders = snapshot.docs.map((orderDoc) => ({
        id: orderDoc.id,
        ...orderDoc.data(),
        pending: orderDoc.metadata.hasPendingWrites,
      }));

      orders.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0),
      );

      onData(orders, {
        fromCache: snapshot.metadata.fromCache,
      });
    },
    onError,
  );
}

export function subscribeToVendorOrders(ownerUid, onData, onError) {
  const ordersQuery = query(
    collection(db, "orders"),
    where("vendorOwnerUid", "==", ownerUid),
  );

  return onSnapshot(
    ordersQuery,
    (snapshot) => {
      const orders = snapshot.docs.map((orderDoc) => ({
        id: orderDoc.id,
        ...orderDoc.data(),
      }));

      onData(orders);
    },
    onError,
  );
}

export function updateOrderStatus(orderId, status) {
  return updateDoc(doc(db, "orders", orderId), { status });
}

export function changePickupTime(orderId, pickupTime) {
  return updateDoc(doc(db, "orders", orderId), { pickupTime });
}

export function cancelOrder(orderId) {
  return deleteDoc(doc(db, "orders", orderId));
}
