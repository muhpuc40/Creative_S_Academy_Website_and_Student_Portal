"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { ChevronLeftIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { nextUrl, postAuth, type FieldErrors } from "@/lib/auth/client";
import type { ActiveDevice, AuthResult, CodeOption } from "@/types/auth";
import { AuthField, AuthNotice } from "./AuthField";
import {
  ChannelStep,
  CodeStep,
  DeviceStep,
  NewPasswordStep,
} from "./AuthSteps";

export type AuthMode = "login" | "register" | "forgot";

type Step =
  | { name: "form" }
  | { name: "devices"; limit: number; devices: ActiveDevice[] }
  | { name: "channel"; challengeId: string; options: CodeOption[] }
  | {
      name: "code";
      challengeId: string;
      options: CodeOption[];
      channel: CodeOption["channel"];
      sentTo: string;
      debugCode?: string;
    }
  | { name: "newPassword"; challengeId: string };

type Notice = { tone: "error" | "info" | "success"; text: string } | null;

type SendResponse = {
  sent_to: string;
  resend_after: number;
  debug_code?: string;
};

const EMPTY = { login: "", password: "", name: "", email: "", phone: "" };

const PAGE: Record<AuthMode, string> = {
  login: routes.login,
  register: routes.register,
  forgot: routes.forgotPassword,
};

const TEXT: Record<
  AuthMode,
  { title: string; subtitle: string; submit: string }
> = {
  login: {
    title: "Welcome back",
    subtitle: "Log in to continue learning.",
    submit: "Log in",
  },
  register: {
    title: "Create your account",
    subtitle: "It takes a minute. You can finish your profile later.",
    submit: "Create account",
  },
  forgot: {
    title: "Reset your password",
    subtitle: "Enter your email or phone and we'll send you a otp.",
    submit: "Send code",
  },
};

/**
 * Student login, sign-up and password reset, used by the login sidebar and the
 * /login, /register and /forgot-password pages.
 *
 *   login:    email/phone + password -> (known device: straight in) or OTP -> dashboard
 *   register: name, email, phone, password -> OTP (account is created when the code is right) -> dashboard
 *   forgot:   email/phone -> code to the verified email/phone -> new password -> log in again
 *
 * One countdown (`cooldownUntil`) covers every "send a code": after a code is sent, or the server
 * says "please wait", nothing can request another until it reaches 0.
 * In the sidebar (`inDrawer`) switching modes happens in place; on the pages it's a link.
 */
export function AuthForm({
  initialMode,
  inDrawer = false,
}: {
  initialMode: AuthMode;
  inDrawer?: boolean;
}) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [step, setStep] = useState<Step>({ name: "form" });
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState<Notice>(null);
  const [codeError, setCodeError] = useState<string>();
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState(false); // hides the "session ended" note after the first try
  const search = useSyncExternalStore(
    noSubscribe,
    () => window.location.search,
    () => "",
  );
  const sessionEnded =
    !touched && mode === "login" && new URLSearchParams(search).has("expired");
  const switchQuery = keepNext(search);
  const flow = mode === "forgot" ? "forgot/" : ""; // route prefix for send-code / verify

  const set =
    (field: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setValues((v) => ({ ...v, [field]: e.target.value }));
      if (errors[field]) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[field];
          return next;
        });
      }
    };

  const startOver = (text?: string) => {
    setStep({ name: "form" });
    setCodeError(undefined);
    setErrors({});
    setNotice(text ? { tone: "error", text } : null);
  };

  /** Switch login / sign-up / reset inside the form (sidebar, and after a password reset). */
  const switchMode = (next: AuthMode, message: Notice = null) => {
    setMode(next);
    setStep({ name: "form" });
    setErrors({});
    setCodeError(undefined);
    setCooldownUntil(0);
    setNotice(message);
    setValues((v) => ({ ...EMPTY, login: v.login }));
  };

  /* --------------------------------------------------------------- actions */

  const handleResult = async (result: AuthResult) => {
    if (result.status === "signed_in") {
      window.location.assign(nextUrl()); // full load: navbar and dashboard read the new cookie
      return true;
    }
    if (result.status === "device_limit") {
      setStep({
        name: "devices",
        limit: result.limit,
        devices: result.devices,
      });
      return false;
    }
    await chooseChannel(result.challenge_id, result.options);
    return false;
  };

  /** One option (password reset always): send right away. Several: let the student pick. */
  async function chooseChannel(challengeId: string, options: CodeOption[]) {
    if (options.length === 1)
      await sendCode(challengeId, options, options[0].channel);
    else setStep({ name: "channel", challengeId, options });
  }

  const submitForm = async (revokeDeviceId?: number) => {
    setBusy(true);
    setTouched(true);
    setErrors({});
    setNotice(null);

    if (mode === "forgot") {
      const res = await postAuth<{
        challenge_id: string;
        options: CodeOption[];
      }>("forgot/start", { login: values.login });
      if (!res.ok) {
        setErrors(res.errors);
        if (Object.keys(res.errors).length === 0)
          setNotice({ tone: "error", text: res.message });
      } else if (res.data.options.length === 0) {
        setNotice({
          tone: "error",
          text: "We couldn't find a verified account with that email or phone. Please check and try again.",
        });
      } else {
        await chooseChannel(res.data.challenge_id, res.data.options);
      }
      setBusy(false);
      return;
    }

    const body =
      mode === "login"
        ? {
            login: values.login,
            password: values.password,
            revoke_device_id: revokeDeviceId,
          }
        : {
            name: values.name,
            email: values.email,
            phone: values.phone,
            password: values.password,
          };
    const res = await postAuth<AuthResult>(mode, body);

    if (!res.ok) {
      setStep({ name: "form" });
      setErrors(res.errors);
      if (Object.keys(res.errors).length === 0)
        setNotice({ tone: "error", text: res.message });
      setBusy(false);
      return;
    }
    const leaving = await handleResult(res.data);
    if (!leaving) setBusy(false);
  };

  async function sendCode(
    challengeId: string,
    options: CodeOption[],
    channel: CodeOption["channel"],
  ) {
    setBusy(true);
    setCodeError(undefined);
    setNotice(null);
    const res = await postAuth<SendResponse>(`${flow}send-code`, {
      challenge_id: challengeId,
      channel,
    });
    setBusy(false);

    if (res.ok) {
      const { sent_to, resend_after, debug_code } = res.data;
      setCooldownUntil(Date.now() + resend_after * 1000);
      setStep({
        name: "code",
        challengeId,
        options,
        channel,
        sentTo: sent_to,
        debugCode: debug_code,
      });
      return;
    }
    if (/start again/i.test(res.message)) return startOver(res.message);
    if (res.retryAfter) {
      // "please wait": block every resend button until then, counting down live (no frozen message)
      setCooldownUntil(Date.now() + res.retryAfter * 1000);
      if (step.name !== "code" && step.name !== "channel")
        setStep({ name: "channel", challengeId, options });
      return;
    }
    if (step.name === "code") setCodeError(res.message);
    else setNotice({ tone: "error", text: res.message });
  }

  const verify = async (challengeId: string, code: string) => {
    setBusy(true);
    setCodeError(undefined);
    const res = await postAuth<AuthResult>(`${flow}verify`, {
      challenge_id: challengeId,
      code,
    });

    if (!res.ok) {
      setBusy(false);
      if (/start again/i.test(res.message)) return startOver(res.message);
      setCodeError(res.message);
      return;
    }
    if (mode === "forgot") {
      setBusy(false);
      setStep({ name: "newPassword", challengeId });
      return;
    }
    const leaving = await handleResult(res.data);
    if (!leaving) setBusy(false);
  };

  const saveNewPassword = async (
    challengeId: string,
    password: string,
    confirmation: string,
  ) => {
    setBusy(true);
    setErrors({});
    setNotice(null);
    const res = await postAuth("forgot/complete", {
      challenge_id: challengeId,
      password,
      password_confirmation: confirmation,
    });
    setBusy(false);

    if (!res.ok) {
      if (/start again|expired/i.test(res.message))
        return startOver(res.message);
      setErrors(res.errors);
      if (Object.keys(res.errors).length === 0)
        setNotice({ tone: "error", text: res.message });
      return;
    }
    switchMode("login", {
      tone: "success",
      text: "Password changed. Please log in with your new password.",
    });
    if (!inDrawer) window.history.replaceState(null, "", routes.login); // the page now shows the login form
  };

  /* --------------------------------------------------------------- view */

  const title =
    step.name === "devices"
      ? "Device limit reached"
      : step.name === "newPassword"
        ? "Set a new password"
        : step.name !== "form"
          ? "Verify it's you"
          : TEXT[mode].title;
  const subtitle =
    step.name === "form"
      ? TEXT[mode].subtitle
      : step.name === "newPassword"
        ? "Choose a new password for your account."
        : null;

  /** A link to another mode: in place in the sidebar, a page link elsewhere. */
  const modeLink = (
    target: AuthMode,
    label: string,
    className = "font-semibold text-brand hover:underline",
  ) =>
    inDrawer ? (
      <button
        type="button"
        onClick={() => switchMode(target)}
        className={className}>
        {label}
      </button>
    ) : (
      <Link href={`${PAGE[target]}${switchQuery}`} className={className}>
        {label}
      </Link>
    );

  return (
    <div>
      {step.name !== "form" && (
        <button
          type="button"
          onClick={() => startOver()}
          className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-brand">
          <ChevronLeftIcon className="size-4" /> Back
        </button>
      )}

      <div className="text-center">
        <h2 className="text-2xl font-bold text-ink">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>

      <div className="mt-6 space-y-5">
        {notice && <AuthNotice tone={notice.tone}>{notice.text}</AuthNotice>}
        {!notice && sessionEnded && (
          <AuthNotice tone="info">
            Your session has ended. Please log in again.
          </AuthNotice>
        )}

        {step.name === "form" && (
          <form
            // POST, never GET: if someone submits before the page's JavaScript loads, the password
            // must not end up in the URL (browser history, server logs).
            method="post"
            onSubmit={(e) => {
              e.preventDefault();
              submitForm();
            }}
            className="space-y-5">
            {mode === "register" && (
              <>
                <AuthField
                  label="Full name"
                  name="name"
                  autoComplete="name"
                  required
                  autoFocus
                  value={values.name}
                  onChange={set("name")}
                  error={errors.name}
                />
                <AuthField
                  label="Email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={values.email}
                  onChange={set("email")}
                  error={errors.email}
                />
                <AuthField
                  label="Phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  pattern="(\+?88)?01[3-9][0-9]{8}"
                  title="Bangladeshi mobile number, e.g. 01818173025 or +8801818173025"
                  required
                  value={values.phone}
                  onChange={set("phone")}
                  error={errors.phone}
                />
              </>
            )}

            {mode !== "register" && (
              <AuthField
                label="Email or phone"
                name="login"
                autoComplete="username"
                required
                autoFocus
                value={values.login}
                onChange={set("login")}
                error={errors.login}
              />
            )}

            {mode !== "forgot" && (
              <div>
                <AuthField
                  label="Password"
                  name="password"
                  type="password"
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  minLength={mode === "register" ? 8 : undefined}
                  required
                  value={values.password}
                  onChange={set("password")}
                  error={errors.password}
                />
                {mode === "login" && (
                  <div className="mt-2 text-right text-sm">
                    {modeLink(
                      "forgot",
                      "Forgot password?",
                      "font-medium text-brand hover:underline",
                    )}
                  </div>
                )}
              </div>
            )}

            {mode === "register" && (
              <label className="flex items-start gap-2.5 text-sm text-muted">
                <input type="checkbox" name="agree" required className="mt-0.5 size-4 shrink-0 accent-brand" />
                <span>
                  I agree to the{" "}
                  <Link href={routes.terms} target="_blank" className="font-medium text-brand hover:underline">
                    Terms of Service
                  </Link>{" "}
                  and accept the{" "}
                  <Link href={routes.privacy} target="_blank" className="font-medium text-brand hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              {busy ? "Please wait…" : TEXT[mode].submit}
            </Button>
          </form>
        )}

        {step.name === "devices" && (
          <DeviceStep
            limit={step.limit}
            devices={step.devices}
            busy={busy}
            onReplace={(id) => submitForm(id)}
          />
        )}

        {step.name === "channel" && (
          <ChannelStep
            key={cooldownUntil}
            options={step.options}
            busy={busy}
            cooldownUntil={cooldownUntil}
            onPick={(channel) =>
              sendCode(step.challengeId, step.options, channel)
            }
          />
        )}

        {step.name === "code" && (
          <CodeStep
            key={cooldownUntil}
            sentTo={step.sentTo}
            debugCode={step.debugCode}
            busy={busy}
            error={codeError}
            cooldownUntil={cooldownUntil}
            canChangeMethod={step.options.length > 1}
            onVerify={(code) => verify(step.challengeId, code)}
            onResend={() =>
              sendCode(step.challengeId, step.options, step.channel)
            }
            onChangeMethod={() =>
              setStep({
                name: "channel",
                challengeId: step.challengeId,
                options: step.options,
              })
            }
            onTyping={() => setCodeError(undefined)}
          />
        )}

        {step.name === "newPassword" && (
          <NewPasswordStep
            busy={busy}
            errors={errors}
            onSave={(password, confirmation) =>
              saveNewPassword(step.challengeId, password, confirmation)
            }
          />
        )}
      </div>

      {step.name === "form" && (
        <p className="mt-8 text-center text-sm text-muted">
          {mode === "login" && (
            <>New here? {modeLink("register", "Create an account")}</>
          )}
          {mode === "register" && (
            <>Already have an account? {modeLink("login", "Log in")}</>
          )}
          {mode === "forgot" && (
            <>Remembered it? {modeLink("login", "Log in")}</>
          )}
        </p>
      )}
    </div>
  );
}

/** location.search never changes while this form is open (switching pages remounts it). */
const noSubscribe = () => () => {};

/** Only ?next=... travels between the auth pages (not ?expired=1 etc.). */
function keepNext(search: string): string {
  const next = new URLSearchParams(search).get("next");
  return next ? `?${new URLSearchParams({ next })}` : "";
}
