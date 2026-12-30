import Link from "next/link";
import AdminForbidden from "@/components/AdminForbidden";
import { getAdminPageUser, isOwner } from "@/lib/admin-page";
import { getAdminOrders } from "@/lib/store-data";
import { ORDER_STATUSES, ORDER_STATUS_LABELS, isOrderStatus } from "@/lib/order-status";
import { formatINR } from "@/lib/products";

export const dynamic = "force-dynamic";

interface OrdersPageProps {
  searchParams: Promise<{ status?: string; payment?: string }>;
}

export default async function AdminOrdersPage({ searchParams }: OrdersPageProps) {
  const user = await getAdminPageUser();
  if (!isOwner(user)) {
    return <AdminForbidden />;
  }

  const params = await searchParams;
  const status = params.status && isOrderStatus(params.status) ? params.status : "";
  const payment =
    params.payment && ["cod", "upi", "card"].includes(params.payment)
      ? params.payment
      : "";

  const orders = await getAdminOrders({
    status: status || undefined,
    payment: payment || undefined,
  });

  return (
    <main id="main-content">
      <h1 className="font-display text-4xl font-extrabold tracking-[-0.04em]">
        Orders
      </h1>

      <form className="mt-5 flex flex-wrap items-end gap-3" method="get">
        <div>
          <label htmlFor="filter-status" className="field-label">
            Status
          </label>
          <select
            id="filter-status"
            name="status"
            defaultValue={status}
            className="field-input"
          >
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((value) => (
              <option key={value} value={value}>
                {ORDER_STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filter-payment" className="field-label">
            Payment
          </label>
          <select
            id="filter-payment"
            name="payment"
            defaultValue={payment}
            className="field-input"
          >
            <option value="">All methods</option>
            <option value="cod">Cash on Delivery</option>
            <option value="upi">UPI</option>
            <option value="card">Card</option>
          </select>
        </div>
        <button type="submit" className="btn btn-primary">
          Apply filters
        </button>
        <Link href="/admin/orders" className="btn btn-outline">
          Clear
        </Link>
      </form>

      {orders.length === 0 ? (
        <p className="mt-6 text-sm text-ink/60">No orders match these filters.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-3xl border-2 border-ink bg-cream">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b-2 border-ink font-mono text-xs uppercase tracking-[0.08em]">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Placed</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3 font-mono font-bold">{order.id}</td>
                  <td className="px-4 py-3">
                    <span className="block font-semibold">{order.name}</span>
                    <span className="block text-xs text-ink/55">
                      {order.customerEmail}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink/60">
                    {new Date(order.createdAt).toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold">
                    {formatINR(order.summary.total)}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {order.paymentMethod === "cod"
                      ? "Cash on Delivery"
                      : order.paymentMethod}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full border border-ink/20 bg-sun/50 px-2.5 py-1 text-xs font-bold">
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-bold underline decoration-2 underline-offset-4"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
