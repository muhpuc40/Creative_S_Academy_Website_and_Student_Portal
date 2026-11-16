import { AuthPage } from "@/components/site/auth/AuthPage";
import { routes } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

/** /register : create a student account (name, email, phone, password + a one-time code). */
export const metadata = pageMetadata({
  title: "Create an account",
  description: "Create your free student account to enroll in courses, join live classes and earn certificates.",
  path: routes.register,
  noIndex: true,
});

export default function RegisterPage() {
  return <AuthPage mode="register" />;
}
