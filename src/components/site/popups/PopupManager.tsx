"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CornerPopup } from "./CornerPopup";
import { ModalPopup } from "./ModalPopup";
import { canShow, markShown, waitFor } from "@/lib/popups";
import type { CornerPopup as CornerData, ModalPopup as ModalData, PopupRules, PopupsData } from "@/types/api";

type Planned<T> = { popup: T; path: string } | null;

/**
 * Shows the admin's popups (Website > Popups) on every page of the site.
 *
 * On each page: the first modal and the first corner popup (in the admin's order) that
 *  - list this page, and
 *  - may show again (once ever / once per visit / once a day / every page load)
 * appear when their delay is over. The delay counts from the visitor's arrival on the site,
 * so moving to another page does not restart it.
 * One modal at a time; the corner popup waits while a modal is open.
 * A popup counts as seen when it appears.
 */
export function PopupManager({ modals, corners }: PopupsData) {
  const pathname = usePathname();
  const [modal, setModal] = useState<Planned<ModalData>>(null);
  const [corner, setCorner] = useState<Planned<CornerData>>(null);

  useEffect(() => {
    const timers: number[] = [];
    const plan = <T extends PopupRules>(list: T[], show: (planned: Planned<T>) => void) => {
      const popup = list.find((p) => canShow(p, pathname));
      if (popup) timers.push(window.setTimeout(() => show({ popup, path: pathname }), waitFor(popup)));
    };
    plan(modals, setModal);
    plan(corners, setCorner);
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [pathname, modals, corners]);

  // a popup belongs to the page it was planned for: after a page change it is gone
  const openModal = modal?.path === pathname ? modal.popup : null;
  const openCorner = corner?.path === pathname && !openModal ? corner.popup : null;

  useEffect(() => {
    if (openModal) markShown(openModal);
  }, [openModal]);
  useEffect(() => {
    if (openCorner) markShown(openCorner);
  }, [openCorner]);

  return (
    <>
      {openModal && <ModalPopup popup={openModal} onClose={() => setModal(null)} />}
      {openCorner && <CornerPopup popup={openCorner} onClose={() => setCorner(null)} />}
    </>
  );
}
