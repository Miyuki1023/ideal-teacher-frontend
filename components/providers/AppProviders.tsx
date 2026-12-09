"use client";

import { useEffect } from "react";
import { getMeRequest } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { ToastContainer } from "@/components/ui/ToastContainer";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const { token, hasHydrated, setUser, logout } = useAuthStore();

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("ideal-teacher-theme");
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else if (savedTheme === "light") {
      document.documentElement.classList.remove("dark");
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      document.documentElement.classList.add("dark");
    }
  }, []);

  useEffect(() => {
    if (!hasHydrated || !token) return;
    let active = true;

    getMeRequest()
      .then((res) => {
        if (active) setUser(res.data);
      })
      .catch(() => {
        if (active) logout();
      });

    return () => {
      active = false;
    };
  }, [hasHydrated, token, setUser, logout]);

  return (
    <>
      {children}
      <ToastContainer />
    </>
  );
}
