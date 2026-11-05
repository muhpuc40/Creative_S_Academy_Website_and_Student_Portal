"use client";

import Image from "next/image";
import { SmartLink } from "@/components/ui/SmartLink";
import { CloseIcon } from "@/components/ui/Icons";
import { trackCustomEvent } from "@/lib/pixel";
import type { CornerPopup as CornerPopupData } from "@/types/api";

/** Small image in the bottom-left corner. (WhatsApp sits bottom-right.) */
export function CornerPopup({ popup, onClose }: { popup: CornerPopupData; onClose: () => void }) {
  const image = (
    <Image src={popup.image} alt="Announcement" width={480} height={480} sizes="(min-width: 640px) 256px, 176px" className="h-auto w-full rounded-xl" />
  );

  return (
    <div
      className="fixed left-4 z-40 w-44 animate-corner-in drop-shadow-2xl sm:w-64"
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
        <SmartLink href={popup.link} onClick={() => trackCustomEvent("PopupClick", { popup: "Corner" })} className="block">
          {image}
        </SmartLink>
      ) : (
        image
      )}
    </div>
  );
}
