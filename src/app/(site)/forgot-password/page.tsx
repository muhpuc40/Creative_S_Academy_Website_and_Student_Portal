import { AuthPage } from "@/components/site/auth/AuthPage";
import { routes } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

/** /forgot-password : reset the password with a code sent to the verified email or phone. */
export const metadata = pageMetadata({
  title: "Reset your password",
  description: "Forgot your password? Get a code on your verified email or phone and set a new one.",
  path: routes.forgotPassword,
  noIndex: true,
});

export default function ForgotPasswordPage() {
  return <AuthPage mode="forgot" />;
}
