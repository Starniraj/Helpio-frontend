import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { getUserProfile, saveUserProfile, clearUserProfile } from './storage';
import type { UserProfile, Profession } from './types';
import { generateId } from './storage';

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  login: (name: string, phone: string, profession: Profession) => Promise<void>;
  logout: () => Promise<void>;
  updateProfession: (profession: Profession) => Promise<void>;
  updateUser: (updates: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const profile = await getUserProfile();
      setUser(profile);
    } catch (e) {
      console.error('Failed to load user:', e);
    } finally {
      setIsLoading(false);
    }
  }

  async function login(name: string, phone: string, profession: Profession) {
    const profile: UserProfile = {
      id: generateId(),
      name,
      phone,
      profession,
      isVerified: true,
      trustScore: 85,
      totalHelps: 0,
      rating: 0,
      earnings: 0,
    };
    await saveUserProfile(profile);
    setUser(profile);
  }

  async function logout() {
    await clearUserProfile();
    setUser(null);
  }

  async function updateProfession(profession: Profession) {
    if (user) {
      const updated = { ...user, profession };
      await saveUserProfile(updated);
      setUser(updated);
    }
  }

  async function updateUser(updates: Partial<UserProfile>) {
    if (user) {
      const updated = { ...user, ...updates };
      await saveUserProfile(updated);
      setUser(updated);
    }
  }

  const value = useMemo(() => ({
    user,
    isLoading,
    isLoggedIn: !!user,
    login,
    logout,
    updateProfession,
    updateUser,
  }), [user, isLoading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
