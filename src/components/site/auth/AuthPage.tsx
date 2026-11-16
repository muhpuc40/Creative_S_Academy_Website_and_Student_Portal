import { BackgroundGlow } from "@/components/site/landing/hero/BackgroundGlow";
import { Container } from "@/components/ui/Container";
import { AuthForm, type AuthMode } from "./AuthForm";

/** /login, /register and /forgot-password: the same form as the login sidebar, centred on a soft background. */
export function AuthPage({ mode }: { mode: AuthMode }) {
  return (
    <section className="relative overflow-hidden bg-soft pb-8 pt-[calc(var(--nav-h)+1.5rem)] sm:pb-12 sm:pt-[calc(var(--nav-h)+2rem)]">
      <BackgroundGlow />
      <Container className="relative">
        <div className="mx-auto max-w-md rounded-2xl border border-line bg-white p-6 shadow-xl shadow-brand/5 sm:p-8">
          <AuthForm initialMode={mode} />
        </div>
      </Container>
    </section>
  );
}
