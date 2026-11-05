"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/Button";
import { CloseIcon } from "@/components/ui/Icons";
import { useSiteUI } from "@/components/site/SiteUIProvider";
import { useOverlay } from "@/hooks/useOverlay";

/**
 * Login panel that slides in from the right.
 * UI only for now: auth is not connected yet (submit does nothing).
 * When auth is built, call the login route handler from onSubmit.
 */
export function LoginDrawer() {
  const { loginOpen, closeLogin } = useSiteUI();
  const firstInput = useRef<HTMLInputElement>(null);

  useOverlay(loginOpen, closeLogin);

  useEffect(() => {
    if (loginOpen) firstInput.current?.focus();
  }, [loginOpen]);

  if (!loginOpen) return null;

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // TODO(auth): POST to /api/auth/login (Next route handler) -> Laravel, store token in an httpOnly cookie.
  };

  return createPortal(
    <div className="fixed inset-0 z-[80]">
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]" onClick={closeLogin} aria-hidden />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Login"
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
          <h2 className="text-2xl font-bold text-ink">Welcome back</h2>
          <p className="mt-1 text-sm text-muted">Log in to continue learning.</p>

          <form onSubmit={onSubmit} className="mt-8 space-y-5">
            <Field label="Email or phone" name="login" type="text" autoComplete="username" inputRef={firstInput} />
            <Field label="Password" name="password" type="password" autoComplete="current-password" />

            <div className="flex justify-end">
              <button type="button" className="text-sm font-medium text-brand hover:underline">
                Forgot password?
              </button>
            </div>

            <Button type="submit" size="lg" className="w-full">
              Log in
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-muted">
            New here?{" "}
            <button type="button" className="font-semibold text-brand hover:underline">
              Create an account
            </button>
          </p>
        </div>
      </aside>
    </div>,
    document.body,
  );
}

type FieldProps = {
  label: string;
  name: string;
  type: string;
  autoComplete?: string;
  inputRef?: React.Ref<HTMLInputElement>;
};

function Field({ label, name, type, autoComplete, inputRef }: FieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink">{label}</span>
      <input
        ref={inputRef}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required
        className="mt-1.5 block h-12 w-full rounded-xl border border-line px-4 text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
      />
    </label>
  );
}
