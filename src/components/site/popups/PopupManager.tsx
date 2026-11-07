"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CornerPopup } from "./CornerPopup";
import { ModalPopup } from "./ModalPopup";
import { canShow, markShown, waitFor } from "@/lib/popups";
import type { PopupsData } from "@/types/api";

type Kind = "modal" | "corner";
/** A popup whose delay is over on this page, waiting for its turn on screen. */
type Due = { kind: Kind; id: number; path: string };

/**
 * Shows the admin's popups (Website > Popups) on every page of the site.
 *
 * Every popup follows its own rules: on a page it lists, and if it may show again
 * (once ever / once per visit / once a day / every page load), it appears when its delay is over.
 * The delay counts from the visitor's arrival on the site, so moving to another page does not restart it.
 *
 * Only one modal and one corner popup are on screen at a time. One whose time comes while
 * another of its kind is open waits, and appears once that one is closed (in the order their
 * times came). The corner popup also waits while a modal is open.
 * A popup counts as seen when it appears. Leaving the page drops the ones still waiting.
 */
export function PopupManager({ modals, corners }: PopupsData) {
  const pathname = usePathname();
  const [due, setDue] = useState<Due[]>([]);

  useEffect(() => {
    const timers: number[] = [];
    const plan = (kind: Kind, list: PopupsData["modals"] | PopupsData["corners"]) => {
      for (const popup of list) {
        if (!canShow(popup, pathname)) continue;
        const ready = () => setDue((prev) => [...prev.filter((d) => d.path === pathname), { kind, id: popup.id, path: pathname }]);
        timers.push(window.setTimeout(ready, waitFor(popup)));
      }
    };
    plan("modal", modals);
    plan("corner", corners);
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [pathname, modals, corners]);

  const first = (kind: Kind) => due.find((d) => d.kind === kind && d.path === pathname)?.id;
  const openModal = modals.find((p) => p.id === first("modal")) ?? null;
  const openCorner = openModal ? null : (corners.find((p) => p.id === first("corner")) ?? null);

  const close = (kind: Kind, id: number) => setDue((prev) => prev.filter((d) => !(d.kind === kind && d.id === id)));

  useEffect(() => {
    if (openModal) markShown(openModal);
  }, [openModal]);
  useEffect(() => {
    if (openCorner) markShown(openCorner);
  }, [openCorner]);

  return (
    <>
      {openModal && <ModalPopup popup={openModal} onClose={() => close("modal", openModal.id)} />}
      {openCorner && <CornerPopup popup={openCorner} onClose={() => close("corner", openCorner.id)} />}
    </>
  );
}
