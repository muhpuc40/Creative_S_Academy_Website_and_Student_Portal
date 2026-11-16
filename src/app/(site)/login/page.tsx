import { AuthPage } from "@/components/site/auth/AuthPage";
import { routes } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

/** /login : student login (also opens as a sidebar from the navbar). Already signed in -> /dashboard (proxy.ts). */
export const metadata = pageMetadata({
  title: "Log in",
  description: "Log in to your student account to join live classes, watch lessons and track your progress.",
  path: routes.login,
  noIndex: true,
});

export default function LoginPage() {
  return <AuthPage mode="login" />;
}
