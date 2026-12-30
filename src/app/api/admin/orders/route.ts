import { handleRouteError } from "@/lib/api";
import { requireOwner } from "@/lib/auth";
import { isOrderStatus } from "@/lib/order-status";
import { getAdminOrders } from "@/lib/store-data";

export async function GET(request: Request) {
  try {
    await requireOwner(request);
    const url = new URL(request.url);
    const statusParam = url.searchParams.get("status") ?? "";
    const paymentParam = url.searchParams.get("payment") ?? "";
    const status = isOrderStatus(statusParam) ? statusParam : undefined;
    const payment = ["cod", "upi", "card"].includes(paymentParam)
      ? paymentParam
      : undefined;
    const orders = await getAdminOrders({ status, payment });
    return Response.json({ orders });
  } catch (error) {
    return handleRouteError(error);
  }
}
