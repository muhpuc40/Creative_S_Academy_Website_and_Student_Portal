import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/format";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label={`${siteConfig.name} home`} className={cn("inline-flex shrink-0", className)}>
      <Image src="/logo.png" alt={siteConfig.name} width={720} height={197} className="h-9 w-auto sm:h-10" preload />
    </Link>
  );
}
