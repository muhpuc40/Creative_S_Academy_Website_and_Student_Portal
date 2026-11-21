"use client";

import { LinkButton } from "@/components/ui/Button";
import { routes } from "@/config/site";
import { cart } from "@/lib/cart/client";

export type CartItem = { kind: "course" | "combo"; slug: string };

/**
 * "Enroll now": puts the course (or combo) in the cart and opens /checkout.
 * A logged-out visitor is sent to log in first and comes back to the same checkout (the cart is a
 * cookie, so nothing is lost on the way).
 */
export function EnrollLink({
  item,
  onClick,
  children = "Enroll now",
  ...props
}: Omit<React.ComponentProps<typeof LinkButton>, "href" | "onClick"> & { item: CartItem; onClick?: () => void }) {
  return (
    <LinkButton
      {...props}
      href={routes.checkout}
      onClick={() => {
        if (item.kind === "combo") cart.setCombo(item.slug);
        else cart.addCourse(item.slug);
        onClick?.();
      }}
    >
      {children}
    </LinkButton>
  );
}
