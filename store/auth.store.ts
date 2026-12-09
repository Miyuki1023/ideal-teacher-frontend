import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserProfile } from "@/types/api";

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  hasHydrated: boolean;
  setAuth: (user: UserProfile, token: string) => void;
  setUser: (user: UserProfile | null) => void;
  setHasHydrated: (hydrated: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      hasHydrated: false,
      setAuth: (user, token) => set({ user, token }),
      setUser: (user) => set({ user }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      logout: () => set({ user: null, token: null }),
    }),
    {
      name: "ideal-teacher-auth",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
