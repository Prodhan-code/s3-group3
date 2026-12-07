import { useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth } from "../firebase.js";
import { ensureUserProfile, subscribeToProfile } from "../services/users.js";
import { AuthContext } from "./auth-context.js";

const googleProvider = new GoogleAuthProvider();

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let stopProfile = () => {};

    const stopAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      stopProfile();
      setUser(firebaseUser);

      if (!firebaseUser) {
        setProfile(null);
        setLoading(false);
        return;
      }

      // Wait for the role profile before rendering role-based pages.
      setLoading(true);

      try {
        await ensureUserProfile(firebaseUser);
      } catch (err) {
        console.error("Could not create or load the user profile:", err);
      }

      stopProfile = subscribeToProfile(
        firebaseUser.uid,
        (userProfile) => {
          setProfile(userProfile);
          setLoading(false);
        },
        (err) => {
          console.error("Could not subscribe to the user profile:", err);
          setLoading(false);
        },
      );
    });

    // Clean up both Firebase listeners.
    return () => {
      stopAuth();
      stopProfile();
    };
  }, []);

  async function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  async function register(name, email, password) {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );

    await updateProfile(credential.user, {
      displayName: name,
    });

    await ensureUserProfile(credential.user, name);

    return credential;
  }

  async function loginWithGoogle() {
    return signInWithPopup(auth, googleProvider);
  }

  async function logout() {
    return signOut(auth);
  }

  const normalizedRole =
    typeof profile?.role === "string"
      ? profile.role.trim().toLowerCase()
      : null;

  const value = {
    user,
    profile,
    role: normalizedRole,
    loading,
    login,
    register,
    loginWithGoogle,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
