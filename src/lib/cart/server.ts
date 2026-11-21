// Server only (next/headers): the visitor's cart, for rendering /checkout. Call inside <Suspense>.
import { cookies } from "next/headers";
import { CART_COOKIE, parseCart, type Cart } from "./core";

export async function readCart(): Promise<Cart> {
  return parseCart((await cookies()).get(CART_COOKIE)?.value);
}
