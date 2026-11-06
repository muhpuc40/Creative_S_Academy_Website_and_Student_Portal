"use client";

import { useEffect, useState } from "react";
import { LinkButton } from "@/components/ui/Button";
import { ArrowUpRightIcon, CheckIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { trackEvent } from "@/lib/pixel";
import type { CoursePrice } from "@/types/api";

type Props = { course: { id: number; title: string; price: CoursePrice | null } };

/** Enroll + Share buttons of the enroll card. Also sends the Meta Pixel "ViewContent" event once. */
export function EnrollActions({ course }: Props) {
  const [copied, setCopied] = useState(false);
  const value = course.price?.final ?? 0;

  useEffect(() => {
    trackEvent("ViewContent", { content_ids: [String(course.id)], content_name: course.title, content_type: "product", value, currency: "BDT" });
  }, [course.id, course.title, value]);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: course.title, url });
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
      <LinkButton
        href={routes.enroll(course)}
        size="lg"
        className="flex-1 uppercase tracking-wide"
        onClick={() => trackEvent("InitiateCheckout", { content_ids: [String(course.id)], content_name: course.title, value, currency: "BDT" })}
      >
        Enroll now
      </LinkButton>
      <button
        type="button"
        onClick={share}
        aria-label={copied ? "Link copied" : "Share this course"}
        title={copied ? "Link copied" : "Share this course"}
        className="grid size-12 shrink-0 place-items-center rounded-full border border-line text-ink transition hover:border-brand/40 hover:text-brand"
      >
        {copied ? <CheckIcon className="size-5 text-green-600" /> : <ArrowUpRightIcon className="size-5" />}
      </button>
    </div>
  );
}
