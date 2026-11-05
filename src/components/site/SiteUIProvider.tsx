"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

// Global UI state shared by components that are far apart in the tree
// (e.g. the Navbar "Login" button opens the LoginDrawer).

type UIState = {
  loginOpen: boolean;
  openLogin: () => void;
  closeLogin: () => void;
};

const UIContext = createContext<UIState | null>(null);

export function SiteUIProvider({ children }: { children: React.ReactNode }) {
  const [loginOpen, setLoginOpen] = useState(false);
  const openLogin = useCallback(() => setLoginOpen(true), []);
  const closeLogin = useCallback(() => setLoginOpen(false), []);

  const value = useMemo(() => ({ loginOpen, openLogin, closeLogin }), [loginOpen, openLogin, closeLogin]);
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useSiteUI(): UIState {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useSiteUI must be used inside <SiteUIProvider>");
  return ctx;
}
