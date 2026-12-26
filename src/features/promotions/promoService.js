// Feature: Promotions
// Owner: 2417377

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  getDocsFromCache,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../../firebase.js";

export function subscribeToVendorPromos(vendorId, onData, onError) {
  const promosQuery = query(
    collection(db, "promos"),
    where("vendorId", "==", vendorId),
  );

  return onSnapshot(
    promosQuery,
    { includeMetadataChanges: true },
    (snapshot) => {
      const promos = snapshot.docs.map((promoDoc) => ({
        id: promoDoc.id,
        ...promoDoc.data(),
        pending: promoDoc.metadata.hasPendingWrites,
      }));

      promos.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0),
      );

      onData(promos, snapshot.metadata.fromCache);
    },
    onError,
  );
}

export function validatePromoFields({
  code,
  discountType,
  discountValue,
  minSpend = 0,
}) {
  const normalizedCode = code.trim().toUpperCase();

  if (normalizedCode.length < 3) {
    throw new Error("Promo code must be at least 3 characters.");
  }

  const numericDiscount = Number(discountValue);
  if (Number.isNaN(numericDiscount) || numericDiscount <= 0) {
    throw new Error("Discount value must be greater than 0.");
  }

  if (discountType === "percent" && numericDiscount > 100) {
    throw new Error("Percentage discount cannot exceed 100%.");
  }

  const numericMinSpend = Math.max(0, Number(minSpend) || 0);
  return { normalizedCode, numericDiscount, numericMinSpend };
}

export async function createPromo({
  vendorId,
  vendorName,
  ownerUid,
  code,
  discountType,
  discountValue,
  minSpend = 0,
  expiresAt = "",
  checkDuplicate = true,
}) {
  const { normalizedCode, numericDiscount, numericMinSpend } =
    validatePromoFields({ code, discountType, discountValue, minSpend });

  if (checkDuplicate) {
    // Prevent duplicate promo codes for the same vendor while online
    const existingSnap = await getDocs(
      query(collection(db, "promos"), where("code", "==", normalizedCode)),
    );
    const duplicate = existingSnap.docs.some(
      (d) => d.data().vendorId === vendorId,
    );
    if (duplicate) {
      throw new Error(`You already have a promo code named "${normalizedCode}".`);
    }
  }

  return addDoc(collection(db, "promos"), {
    vendorId,
    vendorName,
    ownerUid,
    code: normalizedCode,
    discountType, // "percent" | "fixed"
    discountValue: numericDiscount,
    minSpend: numericMinSpend,
    expiresAt: expiresAt.trim(),
    active: true,
    createdAt: serverTimestamp(),
  });
}

export function togglePromoActive(promoId, active) {
  return updateDoc(doc(db, "promos", promoId), { active });
}

export function deletePromo(promoId) {
  return deleteDoc(doc(db, "promos", promoId));
}

export function isPromoExpired(promo) {
  if (!promo?.expiresAt) return false;
  const endOfDay = new Date(`${promo.expiresAt}T23:59:59`);
  return !Number.isNaN(endOfDay.getTime()) && endOfDay < new Date();
}

export function computeDiscountForCart(promo, cart) {
  if (!promo) {
    return { eligible: false, discountAmount: 0, reason: "" };
  }

  if (!promo.active) {
    return {
      eligible: false,
      discountAmount: 0,
      reason: "This promo code is currently paused.",
    };
  }

  if (isPromoExpired(promo)) {
    return {
      eligible: false,
      discountAmount: 0,
      reason: "This promo code has expired.",
    };
  }

  const vendorLines = cart.filter(
    (line) => line.item.vendorId === promo.vendorId,
  );

  if (vendorLines.length === 0) {
    return {
      eligible: false,
      discountAmount: 0,
      reason: `Add items from ${promo.vendorName ?? "the participating vendor"} to use ${promo.code}.`,
    };
  }

  const vendorSubtotal = vendorLines.reduce(
    (sum, line) => sum + line.item.price * line.qty,
    0,
  );

  const minSpend = Number(promo.minSpend) || 0;
  if (vendorSubtotal < minSpend) {
    return {
      eligible: false,
      discountAmount: 0,
      reason: `Minimum spend of RM ${minSpend.toFixed(2)} at ${promo.vendorName} required.`,
    };
  }

  const rawDiscount =
    promo.discountType === "percent"
      ? vendorSubtotal * (Number(promo.discountValue) / 100)
      : Number(promo.discountValue);

  const discountAmount = Math.min(
    vendorSubtotal,
    Math.round(rawDiscount * 100) / 100,
  );

  return {
    eligible: discountAmount > 0,
    discountAmount,
    reason: "",
  };
}

export async function validateAndLookupPromo(
  rawCode,
  cart,
  { online = navigator.onLine } = {},
) {
  const normalizedCode = rawCode.trim().toUpperCase();
  if (!normalizedCode) {
    throw new Error("Enter a promo code first.");
  }

  const promoQuery = query(
    collection(db, "promos"),
    where("code", "==", normalizedCode),
  );
  const snap = online
    ? await getDocs(promoQuery)
    : await getDocsFromCache(promoQuery);

  if (snap.empty) {
    throw new Error(
      online
        ? "Promo code not found."
        : "Promo code not found in saved offline data. Connect to check new codes.",
    );
  }

  const matchingPromos = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

  // Prefer a promo matching a vendor currently in the student's cart
  const vendorPromo =
    matchingPromos.find((p) =>
      cart.some((line) => line.item.vendorId === p.vendorId),
    ) ?? matchingPromos[0];

  const check = computeDiscountForCart(vendorPromo, cart);
  if (!check.eligible) {
    throw new Error(check.reason || "Promo code cannot be applied.");
  }

  return vendorPromo;
}