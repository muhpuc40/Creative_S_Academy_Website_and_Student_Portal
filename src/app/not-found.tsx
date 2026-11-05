import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <p className="text-brand-gradient font-heading text-7xl font-bold">404</p>
      <h1 className="text-2xl font-bold text-ink">This page is not ready yet</h1>
      <p className="max-w-md text-muted">The page you are looking for does not exist or is coming soon.</p>
      <Link href="/" className={buttonClasses("primary", "lg")}>
        Back to home
      </Link>
    </div>
  );
}
