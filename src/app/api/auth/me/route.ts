import { handleRouteError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getCart, getWishlist } from "@/lib/store-data";

export async function GET(request: Request) {
  try {
    const user = await requireUser(request);
    const [cart, wishlist] = await Promise.all([
      getCart(user.id),
      getWishlist(user.id),
    ]);
    return Response.json({ user, cart, wishlist });
  } catch (error) {
    return handleRouteError(error);
  }
}
