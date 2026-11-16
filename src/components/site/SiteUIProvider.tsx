"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { AuthMode } from "@/components/site/auth/AuthForm";

// Global UI state shared by components that are far apart in the tree
// (e.g. the Navbar "Login" button opens the LoginDrawer).

type UIState = {
  loginOpen: boolean;
  /** What the login sidebar shows: log in, or create an account. */
  loginMode: AuthMode;
  openLogin: (mode?: AuthMode) => void;
  setLoginMode: (mode: AuthMode) => void;
  closeLogin: () => void;
};

const UIContext = createContext<UIState | null>(null);

export function SiteUIProvider({ children }: { children: React.ReactNode }) {
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginMode, setLoginMode] = useState<AuthMode>("login");
  const openLogin = useCallback((mode: AuthMode = "login") => {
    setLoginMode(mode);
    setLoginOpen(true);
  }, []);
  const closeLogin = useCallback(() => setLoginOpen(false), []);

  const value = useMemo(
    () => ({ loginOpen, loginMode, openLogin, setLoginMode, closeLogin }),
    [loginOpen, loginMode, openLogin, closeLogin],
  );
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useSiteUI(): UIState {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useSiteUI must be used inside <SiteUIProvider>");
  return ctx;
}
