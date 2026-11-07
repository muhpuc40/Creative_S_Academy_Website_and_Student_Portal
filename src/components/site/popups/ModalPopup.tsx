"use client";

import Image from "next/image";
import { Modal } from "@/components/ui/Modal";
import { SmartLink } from "@/components/ui/SmartLink";
import { buttonClasses } from "@/components/ui/Button";
import { trackCustomEvent } from "@/lib/pixel";
import type { ModalPopup as ModalData } from "@/types/api";

/** A modal in the middle of the page: image (optional) on top, then title, text and the button. */
export function ModalPopup({ popup, onClose }: { popup: ModalData; onClose: () => void }) {
  const onButton = () => {
    trackCustomEvent("PopupClick", { popup_id: popup.id, popup: popup.title });
    onClose();
  };

  return (
    <Modal open onClose={onClose} label={popup.title} className="max-w-lg animate-popup-in bg-white shadow-2xl motion-reduce:animate-none">
      {popup.image && (
        // admin images can be any shape: keep it, but never taller than about half the screen
        <Image
          src={popup.image}
          alt=""
          width={1080}
          height={1080}
          sizes="(min-width: 640px) 512px, 92vw"
          className="h-auto max-h-[45vh] w-full object-cover"
          preload
        />
      )}
      <div className="p-6 text-center sm:p-8">
        <h2 className="text-2xl font-bold text-ink">{popup.title}</h2>
        {popup.body && <p className="mt-3 whitespace-pre-line text-muted">{popup.body}</p>}
        {popup.button_text && popup.button_link && (
          <SmartLink href={popup.button_link} onClick={onButton} className={buttonClasses("primary", "lg", "mt-6")}>
            {popup.button_text}
          </SmartLink>
        )}
      </div>
    </Modal>
  );
}
