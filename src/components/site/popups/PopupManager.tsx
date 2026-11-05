"use client";

import { useCallback, useEffect, useState } from "react";
import { CornerPopup } from "./CornerPopup";
import { ModalPopup } from "./ModalPopup";
import { readFlag, setFlag, STORAGE_KEYS } from "@/lib/storage";
import type { HomeData } from "@/types/api";

type Props = HomeData["popups"];

const WELCOME_DELAY = 1200;
const PROMO_DELAY = 2500;
const CORNER_DELAY = 4000;

/**
 * Decides which popup to show. A popup without API data never shows.
 *
 * - Welcome: only on the very first visit (localStorage).
 * - Promo:   once per browser session (sessionStorage).
 *            Not shown in the same session as the welcome popup, so a new
 *            visitor never gets two modals in a row.
 * - Corner:  small image in the corner; once closed it stays hidden for the session.
 */
export function PopupManager({ welcome, promo, corner }: Props) {
  const [modal, setModal] = useState<"welcome" | "promo" | null>(null);
  const [cornerOpen, setCornerOpen] = useState(false);

  useEffect(() => {
    const timers: number[] = [];

    if (welcome && !readFlag("local", STORAGE_KEYS.welcomeSeen)) {
      timers.push(
        window.setTimeout(() => {
          setFlag("local", STORAGE_KEYS.welcomeSeen);
          setFlag("session", STORAGE_KEYS.promoSeen);
          setModal("welcome");
        }, WELCOME_DELAY),
      );
    } else if (promo && !readFlag("session", STORAGE_KEYS.promoSeen)) {
      timers.push(
        window.setTimeout(() => {
          setFlag("session", STORAGE_KEYS.promoSeen);
          setModal("promo");
        }, PROMO_DELAY),
      );
    }

    if (corner && !readFlag("session", STORAGE_KEYS.cornerClosed)) {
      timers.push(window.setTimeout(() => setCornerOpen(true), CORNER_DELAY));
    }

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [welcome, promo, corner]);

  const closeModal = useCallback(() => setModal(null), []);
  const closeCorner = useCallback(() => {
    setFlag("session", STORAGE_KEYS.cornerClosed);
    setCornerOpen(false);
  }, []);

  const activePopup = modal === "welcome" ? welcome : modal === "promo" ? promo : null;

  return (
    <>
      {activePopup && <ModalPopup popup={activePopup} label={modal === "welcome" ? "Welcome" : "Offer"} onClose={closeModal} />}
      {/* the corner popup waits until the modal is closed */}
      {corner && cornerOpen && !modal && <CornerPopup popup={corner} onClose={closeCorner} />}
    </>
  );
}
