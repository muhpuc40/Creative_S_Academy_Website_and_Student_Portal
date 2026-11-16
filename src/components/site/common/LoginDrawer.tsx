"use client";

import { createPortal } from "react-dom";
import { Logo } from "@/components/shared/Logo";
import { AuthForm } from "@/components/site/auth/AuthForm";
import { CloseIcon } from "@/components/ui/Icons";
import { useSiteUI } from "@/components/site/SiteUIProvider";
import { useOverlay } from "@/hooks/useOverlay";

/**
 * Login / sign-up panel that slides in from the right (opened from the navbar).
 * Same form as the /login and /register pages; after signing in the student lands on the dashboard.
 */
export function LoginDrawer() {
  const { loginOpen, loginMode, closeLogin } = useSiteUI();

  useOverlay(loginOpen, closeLogin);

  if (!loginOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[80]">
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]" onClick={closeLogin} aria-hidden />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={loginMode === "login" ? "Log in" : "Create an account"}
        className="absolute inset-y-0 right-0 flex w-full max-w-md animate-drawer-in flex-col bg-white shadow-2xl"
      >
        {/* same height, line and side padding as the navbar, so the logo sits exactly where the navbar logo is */}
        <div className="box-content flex h-16 shrink-0 items-center justify-between border-b border-line px-4 sm:h-[4.5rem] sm:px-6">
          <Logo />
          <button type="button" onClick={closeLogin} aria-label="Close" className="grid size-10 place-items-center rounded-full hover:bg-soft">
            <CloseIcon />
          </button>
        </div>

        <div className="scrollbar-slim flex-1 overflow-y-auto px-4 py-8 sm:px-6">
          {/* key: opening in another mode starts a fresh form; switching inside it is handled by the form */}
          <AuthForm key={loginMode} initialMode={loginMode} inDrawer />
        </div>
      </aside>
    </div>,
    document.body,
  );
}
