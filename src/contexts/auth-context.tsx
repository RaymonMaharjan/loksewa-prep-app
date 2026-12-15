'use client';

import { createContext, useContext, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

// Authentication is disabled: every visitor is treated as a guest user.
// To re-enable Firebase auth, restore this file from git history.
export interface GuestUser {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

const GUEST_USER: GuestUser = {
  uid: 'guest',
  displayName: 'Guest',
  email: 'guest@local',
  photoURL: null,
};

interface AuthContextType {
  user: GuestUser | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();

  const signInWithGoogle = async () => {
    router.push('/dashboard');
  };

  const signOut = async () => {
    router.push('/');
  };

  return (
    <AuthContext.Provider value={{ user: GUEST_USER, loading: false, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
