import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase.js";

// Feature: Opening hours and sold out
// Owner: 2411147
function vendorFromDoc(vendorDoc) {
  return {
    id: vendorDoc.id,
    ...vendorDoc.data(),
    pending: vendorDoc.metadata.hasPendingWrites,
  };
}

export function subscribeToVendors(onData, onError) {
  const q = query(collection(db, "vendors"), where("approved", "==", true));

  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snapshot) => {
      onData(snapshot.docs.map(vendorFromDoc), {
        fromCache: snapshot.metadata.fromCache,
      });
    },
    onError,
  );
}

export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, "vendors", vendorId),
    { includeMetadataChanges: true },
    (snapshot) => {
      onData(snapshot.exists() ? vendorFromDoc(snapshot) : null, {
        fromCache: snapshot.metadata.fromCache,
      });
    },
    onError,
  );
}

export function subscribeToMenu(vendorId, onData, onError) {
  return onSnapshot(
    collection(db, "vendors", vendorId, "menu"),
    { includeMetadataChanges: true },
    (snapshot) => {
      const menu = snapshot.docs.map((menuDoc) => ({
        id: menuDoc.id,
        vendorId,
        ...menuDoc.data(),
        pending: menuDoc.metadata.hasPendingWrites,
      }));

      onData(menu, { fromCache: snapshot.metadata.fromCache });
    },
    onError,
  );
}

export async function seedDemoData(vendors) {
  const batch = writeBatch(db);

  for (const { menu = [], id, ...vendor } of vendors) {
    batch.set(doc(db, "vendors", id), vendor);

    for (const { id: itemId, ...item } of menu) {
      batch.set(doc(db, "vendors", id, "menu", itemId), item);
    }
  }

  await batch.commit();
}

export function subscribeToMyVendor(uid, onData, onError) {
  if (!uid) {
    onData(null, { fromCache: false });
    return () => {};
  }

  const q = query(
    collection(db, "vendors"),
    where("ownerUid", "==", uid),
    limit(1),
  );

  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snapshot) => {
      onData(snapshot.empty ? null : vendorFromDoc(snapshot.docs[0]), {
        fromCache: snapshot.metadata.fromCache,
      });
    },
    onError,
  );
}

export async function applyAsVendor(user, values) {
  return addDoc(collection(db, "vendors"), {
    ownerUid: user.uid,
    name: values.name.trim(),
    location: values.location.trim(),
    openHours: values.openHours.trim(),
    approved: false,
    rejected: false,
    isOpen: false,
    createdAt: serverTimestamp(),
  });
}

export function resubmitVendorApplication(
  vendor,
  { name, location, openHours },
) {
  return updateDoc(doc(db, "vendors", vendor.id), {
    name: name.trim(),
    location: location.trim(),
    openHours: openHours.trim(),
    rejected: false,
    rejectedAt: null,
  });
}

export function subscribeToPendingVendors(onData, onError) {
  const q = query(collection(db, "vendors"), where("approved", "==", false));

  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snapshot) => {
      const pending = snapshot.docs
        .map(vendorFromDoc)
        .filter((vendor) => !vendor.rejected);

      onData(pending, { fromCache: snapshot.metadata.fromCache });
    },
    onError,
  );
}

export function approveVendor(vendor) {
  return updateDoc(doc(db, "vendors", vendor.id), {
    approved: true,
    rejected: false,
  });
}

export function rejectVendor(vendor) {
  return updateDoc(doc(db, "vendors", vendor.id), {
    rejected: true,
    rejectedAt: serverTimestamp(),
  });
}

export function setVendorOpen(vendorId, isOpen) {
  return updateDoc(doc(db, "vendors", vendorId), { isOpen });
}

export function addMenuItem(vendorId, item) {
  return addDoc(collection(db, "vendors", vendorId, "menu"), {
    ...item,
    available: true,
  });
}

export function setItemAvailable(vendorId, itemId, available) {
  return updateDoc(doc(db, "vendors", vendorId, "menu", itemId), {
    available,
  });
}

export function deleteMenuItem(vendorId, itemId) {
  return deleteDoc(doc(db, "vendors", vendorId, "menu", itemId));
}
