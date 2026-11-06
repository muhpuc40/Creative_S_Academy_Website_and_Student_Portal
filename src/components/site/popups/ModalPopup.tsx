"use client";

import Image from "next/image";
import { Modal } from "@/components/ui/Modal";
import { SmartLink } from "@/components/ui/SmartLink";
import { buttonClasses } from "@/components/ui/Button";
import { trackCustomEvent } from "@/lib/pixel";
import type { Popup } from "@/types/api";

/** Used by both the Welcome and the Promo popup. */
export function ModalPopup({ popup, label, onClose }: { popup: Popup; label: string; onClose: () => void }) {
  const onClick = () => {
    trackCustomEvent("PopupClick", { popup: label });
    onClose();
  };

  return (
    <Modal open onClose={onClose} label={label} className={popup.type === "image" ? "max-w-xl bg-transparent" : "max-w-lg bg-white shadow-2xl"}>
      {popup.type === "image" ? <ImageOnly popup={popup} onClick={onClick} /> : <Designed popup={popup} onClick={onClick} onClose={onClose} />}
    </Modal>
  );
}

/** Image only: the whole image is the content (and the link, if any). */
function ImageOnly({ popup, onClick }: { popup: Popup; onClick: () => void }) {
  const img = <PopupImage src={popup.image!} alt={popup.title ?? "Announcement"} className="rounded-2xl" />;
  if (!popup.link) return img;
  return (
    <SmartLink href={popup.link} onClick={onClick} className="block">
      {img}
    </SmartLink>
  );
}

/** Design: optional image on top, then title, text and a button. */
function Designed({ popup, onClick, onClose }: { popup: Popup; onClick: () => void; onClose: () => void }) {
  return (
    <div>
      {popup.image && <PopupImage src={popup.image} alt={popup.title ?? ""} />}
      <div className="p-6 text-center sm:p-8">
        {popup.title && <h2 className="text-2xl font-bold text-ink">{popup.title}</h2>}
        {popup.body && <p className="mt-3 whitespace-pre-line text-muted">{popup.body}</p>}
        <div className="mt-6 flex justify-center">
          {popup.link ? (
            <SmartLink href={popup.link} onClick={onClick} className={buttonClasses("primary", "lg")}>
              {popup.button_text ?? "Learn more"}
            </SmartLink>
          ) : (
            <button type="button" onClick={onClose} className={buttonClasses("primary", "lg")}>
              {popup.button_text ?? "Got it"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Admin images can be any size, so keep the natural aspect ratio. */
function PopupImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return <Image src={src} alt={alt} width={1080} height={1080} sizes="(min-width: 640px) 576px, 92vw" className={`h-auto w-full ${className ?? ""}`} />;
}
