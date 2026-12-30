import Link from "next/link";
import { notFound } from "next/navigation";
import AdminForbidden from "@/components/AdminForbidden";
import AdminOrderActions from "@/components/AdminOrderActions";
import { getAdminPageUser, isOwner } from "@/lib/admin-page";
import { getAdminOrder } from "@/lib/store-data";
import { ORDER_STATUS_LABELS } from "@/lib/order-status";
import { formatINR } from "@/lib/products";

export const dynamic = "force-dynamic";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminOrderDetailPage({ params }: OrderDetailPageProps) {
  const user = await getAdminPageUser();
  if (!isOwner(user)) {
    return <AdminForbidden />;
  }

  const { id } = await params;
  const order = await getAdminOrder(id);
  if (!order) {
    notFound();
  }

  return (
    <main id="main-content">
      <Link
        href="/admin/orders"
        className="text-sm font-bold underline decoration-2 underline-offset-4"
      >
        Back to orders
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-coral">Order</p>
          <h1 className="mt-1 font-mono text-3xl font-bold">{order.id}</h1>
        </div>
        <span className="rounded-full border-2 border-ink bg-sun/60 px-3 py-1.5 text-sm font-bold">
          {ORDER_STATUS_LABELS[order.status]}
        </span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-3xl border-2 border-ink bg-cream p-5">
            <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
              Customer
            </h2>
            <p className="mt-2 font-bold">{order.name}</p>
            <p className="text-sm text-ink/70">{order.customerEmail}</p>
            <p className="text-sm text-ink/70">{order.phone}</p>
            <p className="mt-3 text-sm text-ink/70">
              {order.address}, {order.city}, {order.state} {order.pincode}
            </p>
            <p className="mt-2 text-xs text-ink/50">
              Placed {new Date(order.createdAt).toLocaleString("en-IN")}
            </p>
          </section>

          <section className="rounded-3xl border-2 border-ink bg-cream p-5">
            <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
              Items
            </h2>
            <ul className="mt-3 divide-y-2 divide-dashed divide-ink/15">
              {order.items.map((item) => (
                <li key={item.productId} className="flex justify-between gap-3 py-2 text-sm">
                  <span>
                    {item.quantity}× {item.name}
                  </span>
                  <span className="font-mono font-bold">
                    {formatINR(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 space-y-1 border-t-2 border-ink pt-3 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono">{formatINR(order.summary.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Discount</span>
                <span className="font-mono">−{formatINR(order.summary.discount)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery</span>
                <span className="font-mono">
                  {order.summary.shipping === 0
                    ? "Free"
                    : formatINR(order.summary.shipping)}
                </span>
              </div>
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span className="font-mono">{formatINR(order.summary.total)}</span>
              </div>
              <p className="pt-2 text-xs text-ink/60">
                Payment: {order.paymentMethod === "cod" ? "Cash on Delivery" : order.paymentMethod}{" "}
                ({order.paymentStatus})
              </p>
            </div>
          </section>

          <section className="rounded-3xl border-2 border-ink bg-cream p-5">
            <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
              History
            </h2>
            <ol className="mt-3 space-y-2 border-l-2 border-ink/20 pl-3">
              {order.timeline.map((entry, index) => (
                <li key={`${entry.status}-${index}`} className="text-sm">
                  <span className="font-bold">
                    {ORDER_STATUS_LABELS[entry.status] ?? entry.status}
                  </span>
                  <span className="block text-xs text-ink/55">
                    {new Date(entry.createdAt).toLocaleString("en-IN")}
                    {entry.note ? ` · ${entry.note}` : ""}
                  </span>
                </li>
              ))}
            </ol>
            {order.cancelReason && (
              <p className="mt-3 text-sm text-ink/70">
                <span className="font-bold">Cancel reason:</span> {order.cancelReason}
              </p>
            )}
          </section>
        </div>

        <AdminOrderActions
          orderId={order.id}
          status={order.status}
          trackingNumber={order.trackingNumber}
        />
      </div>
    </main>
  );
}
