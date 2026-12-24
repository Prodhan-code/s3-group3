import { initializeApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDulZ3vatjxgFNnUbnYOuOukLQObQKDm2M",
  authDomain: "capstone-team-alpha.firebaseapp.com",
  projectId: "capstone-team-alpha",
  storageBucket: "capstone-team-alpha.firebasestorage.app",
  messagingSenderId: "685951387776",
  appId: "1:685951387776:web:59fed3bfbcc9f1132e3e65",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager(),
  }),
});

if (import.meta.env.VITE_USE_EMULATORS === "true") {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", {
    disableWarnings: true,
  });
}
