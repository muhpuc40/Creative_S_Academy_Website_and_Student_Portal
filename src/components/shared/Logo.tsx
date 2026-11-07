import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export function Logo() {
  return (
    <Link href="/" aria-label={`${siteConfig.name} home`} className="inline-flex shrink-0">
      <Image src="/logo.png" alt={siteConfig.name} width={720} height={197} className="h-9 w-auto sm:h-10" preload />
    </Link>
  );
}
