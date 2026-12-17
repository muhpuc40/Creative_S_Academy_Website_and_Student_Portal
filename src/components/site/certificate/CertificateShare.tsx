"use client";

import { useState, useSyncExternalStore } from "react";
import { CheckIcon, CopyIcon } from "@/components/ui/Icons";
import {
  FacebookIcon,
  LinkedinIcon,
  WhatsappIcon,
  PinterestIcon,
} from "@/components/ui/SocialIcons";

type Props = { url: string; course: string; issuer: string };

const iconButton =
  "inline-flex size-11 items-center justify-center rounded-full border border-line bg-white text-ink transition hover:border-brand-purple hover:bg-soft hover:text-brand-purple";

/** Share buttons: LinkedIn, Facebook, WhatsApp, copy link, and the phone's own share menu. */
export function CertificateShare({ url, course, issuer }: Props) {
  const [copied, setCopied] = useState(false);
  // the phone's share menu, where the browser has one (never on the server)
  const canShare = useSyncExternalStore(
    noChange,
    () => "share" in navigator,
    () => false,
  );

  const links = [
    {
      label: "Share on LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      Icon: LinkedinIcon,
    },
    {
      label: "Share on Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      Icon: FacebookIcon,
    },
    {
      label: "Share on WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`I completed ${course} at ${issuer}! ${url}`)}`,
      Icon: WhatsappIcon,
    },
    {
      label: "Share on Pinterest",
      href: `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&description=${encodeURIComponent(`${course} certificate from ${issuer}`)}`,
      Icon: PinterestIcon,
    },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this link:", url);
    }
  };

  return (
    <div className="mt-6 border-t border-line pt-5">
      <p className="text-sm text-muted">Share this certificate</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {links.map(({ label, href, Icon }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={iconButton}
            title={label}
            aria-label={label}>
            <Icon width={18} height={18} />
          </a>
        ))}
        <button
          type="button"
          onClick={copy}
          className={iconButton}
          title="Copy link"
          aria-label="Copy link">
          {copied ? (
            <CheckIcon width={18} height={18} />
          ) : (
            <CopyIcon width={18} height={18} />
          )}
        </button>
        {canShare && (
          <button
            type="button"
            onClick={() =>
              navigator
                .share({ title: `${course} certificate`, url })
                .catch(() => {})
            }
            className={iconButton}
            title="More ways to share"
            aria-label="More ways to share">
            <svg
              width={18}
              height={18}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden>
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
            </svg>
          </button>
        )}
      </div>
      <p
        className="mt-2 h-5 text-xs text-emerald-600"
        role="status"
        aria-live="polite">
        {copied ? "Link copied" : ""}
      </p>
    </div>
  );
}

/** navigator.share never comes or goes while the page is open. */
const noChange = () => () => {};
