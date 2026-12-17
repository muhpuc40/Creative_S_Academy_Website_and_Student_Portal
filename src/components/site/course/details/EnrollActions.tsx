"use client";

import { useEffect, useState } from "react";
import { EnrollLink } from "@/components/site/cart/EnrollLink";
import { ShareIcon, CheckIcon } from "@/components/ui/Icons";
import type { Offer } from "@/lib/offer";
import { trackEvent } from "@/lib/pixel";

/** Enroll + Share buttons of a course's or a combo's card. Also sends the Meta Pixel "ViewContent" event once. */
export function EnrollActions({ offer }: { offer: Offer }) {
  const [copied, setCopied] = useState(false);
  const value = offer.price?.final ?? 0;

  useEffect(() => {
    trackEvent("ViewContent", {
      content_ids: [offer.pixelId],
      content_name: offer.title,
      content_type: "product",
      value,
      currency: "BDT",
    });
  }, [offer.pixelId, offer.title, value]);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: offer.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // the visitor closed the share sheet, or the browser blocked the clipboard: nothing to do
    }
  };

  return (
    <div className="flex gap-2">
      <EnrollLink
        item={offer.item}
        size="lg"
        className="flex-1 uppercase tracking-wide"
        onClick={() =>
          trackEvent("InitiateCheckout", {
            content_ids: [offer.pixelId],
            content_name: offer.title,
            value,
            currency: "BDT",
          })
        }
      />
      <button
        type="button"
        onClick={share}
        aria-label={copied ? "Link copied" : "Share this page"}
        title={copied ? "Link copied" : "Share this page"}
        className="grid size-12 shrink-0 place-items-center rounded-full border border-line text-ink transition hover:border-brand/40 hover:text-brand">
        {copied ? (
          <CheckIcon className="size-5 text-green-600" />
        ) : (
          <ShareIcon className="size-5" />
        )}
      </button>
    </div>
  );
}
