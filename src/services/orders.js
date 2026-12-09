import { createOrderItem } from "../features.js";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase.js";

export const STATUSES = ["Received", "Preparing", "Ready", "Collected"];

export async function placeOrders(user, cart, details, activeDiscount = null) {
  const byVendor = new Map();

  for (const line of cart) {
    const vendorId = line.item.vendorId;

    if (!vendorId) {
      throw new Error(`The item "${line.item.name}" has no vendor ID.`);
    }

    const lines = byVendor.get(vendorId) ?? [];
    byVendor.set(vendorId, [...lines, line]);
  }

  const batch = writeBatch(db);

  for (const [vendorId, lines] of byVendor) {
    const vendorSnapshot = await getDoc(doc(db, "vendors", vendorId));

    if (!vendorSnapshot.exists()) {
      throw new Error(`Vendor "${vendorId}" could not be found.`);
    }

    const vendor = vendorSnapshot.data();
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
    const finalTotal = Math.max(
      0,
      Math.round((subtotal - discountAmount) * 100) / 100,
    );

    batch.set(orderRef, {
      studentUid: user.uid,
      studentName: details.name,
      mahallah: details.mahallah,
      pickupTime: details.pickupTime,
      vendorId,
      vendorName: vendor.name ?? lines[0].item.vendorName ?? "Unknown vendor",
      vendorOwnerUid: vendor.ownerUid ?? null,
      items: lines.map(createOrderItem),
      subtotal,
      discountAmount,
      promoCode: appliesToThisVendor ? activeDiscount.code : null,
      total: finalTotal,
      status: "Received",
      createdAt: serverTimestamp(),
    });
  }

  await batch.commit();
}

export function subscribeToMyOrders(uid, onData, onError) {
  const ordersQuery = query(
    collection(db, "orders"),
    where("studentUid", "==", uid),
  );

  return onSnapshot(
    ordersQuery,
    (snapshot) => {
      const orders = snapshot.docs.map((orderDoc) => ({
        id: orderDoc.id,
        ...orderDoc.data(),
      }));

      orders.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0),
      );

      onData(orders);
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
