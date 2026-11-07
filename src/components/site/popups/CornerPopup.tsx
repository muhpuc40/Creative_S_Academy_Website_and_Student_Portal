"use client";

import Image from "next/image";
import { SmartLink } from "@/components/ui/SmartLink";
import { CloseIcon } from "@/components/ui/Icons";
import { trackCustomEvent } from "@/lib/pixel";
import type { CornerPopup as CornerData } from "@/types/api";

/**
 * Small image in the bottom-left corner (the WhatsApp button sits bottom-right).
 * It moves up above the course page's bottom Enroll bar (--sticky-bar-h).
 */
export function CornerPopup({ popup, onClose }: { popup: CornerData; onClose: () => void }) {
  const image = <Image src={popup.image} alt="Announcement" width={480} height={480} sizes="(min-width: 640px) 256px, 176px" className="h-auto w-full rounded-xl" />;

  return (
    <aside
      aria-label="Announcement"
      className="fixed left-4 z-40 w-44 animate-corner-in drop-shadow-2xl motion-reduce:animate-none sm:w-64"
      style={{ bottom: "calc(1.25rem + var(--sticky-bar-h, 0px))" }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute -right-2 -top-2 z-10 grid size-7 place-items-center rounded-full bg-ink text-white shadow hover:bg-brand"
      >
        <CloseIcon className="size-4" />
      </button>
      {popup.link ? (
        <SmartLink href={popup.link} onClick={() => trackCustomEvent("PopupClick", { popup_id: popup.id, popup: "Corner" })} className="block">
          {image}
        </SmartLink>
      ) : (
        image
      )}
    </aside>
  );
}
