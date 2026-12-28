"use client";

import { useEffect, type ReactNode } from "react";
import { useAuthContext } from "@/context/auth-provider";
import { usePreferences } from "@/hooks/use-preferences";
import { applyLook, followLook, LOOK_STORAGE_KEY } from "@/lib/theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { data: auth } = useAuthContext();
  const { data: preferences } = usePreferences();

  useEffect(() => {
    if (!auth || !preferences) return;
    localStorage.setItem(LOOK_STORAGE_KEY, JSON.stringify(preferences));
    return followLook(preferences);
  }, [auth, preferences]);

  // The sign-in page always uses the default look.
  useEffect(
    () => () => {
      applyLook({ theme: "light", accent: "" });
      localStorage.removeItem(LOOK_STORAGE_KEY);
    },
    [],
  );

  return children;
}
