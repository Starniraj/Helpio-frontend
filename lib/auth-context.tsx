import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  ReactNode,
} from "react";

import {
  getUserProfile,
  saveUserProfile,
  clearUserProfile,
} from "./storage";

import type { UserProfile, Profession } from "./types";
import { generateId } from "./storage";

import { auth } from "./firebase";
import {
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  login: (
    name: string,
    phone: string,
    email: string,
    profession: Profession
  ) => Promise<void>;
  logout: () => Promise<void>;
  updateProfession: (profession: Profession) => Promise<void>;
  updateUser: (updates: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ⭐⭐⭐ MOST IMPORTANT PART
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log("[AUTH] Firebase state changed:", firebaseUser?.email);

      if (!firebaseUser) {
        // USER LOGGED OUT
        await clearUserProfile();
        setUser(null);
        setIsLoading(false);
        return;
      }

      // USER EXISTS
      const profile = await getUserProfile();
      setUser(profile);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  async function login(
    name: string,
    phone: string,
    email: string,
    profession: Profession
  ) {
    const profile: UserProfile = {
      id: generateId(),
      name,
      phone,
      email,
      profession,
      isVerified: true,
      isEmailVerified: true,
      trustScore: 85,
      totalHelps: 0,
      rating: 0,
      earnings: 0,
    };

    await saveUserProfile(profile);
    setUser(profile);
  }

  async function logout() {
    console.log("[AUTH] Logout called");

    await clearUserProfile();
    setUser(null);

    await signOut(auth);

    console.log("[AUTH] Logout complete");
  }

  async function updateProfession(profession: Profession) {
    if (!user) return;
    const updated = { ...user, profession };
    await saveUserProfile(updated);
    setUser(updated);
  }

  async function updateUser(updates: Partial<UserProfile>) {
    if (!user) return;
    const updated = { ...user, ...updates };
    await saveUserProfile(updated);
    setUser(updated);
  }

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isLoggedIn: !!user,
      login,
      logout,
      updateProfession,
      updateUser,
    }),
    [user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}