"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LogOut, Package } from "lucide-react";
import { formatINR } from "@/lib/products";
import {
  canCustomerCancel,
  DELIVERY_FLOW,
  ORDER_STATUS_LABELS,
  type OrderStatus,
} from "@/lib/order-status";
import { useStore } from "./StoreProvider";

interface TimelineEntry {
  status: OrderStatus;
  note: string | null;
  createdAt: string;
}

interface AccountOrder {
  id: string;
  createdAt: string;
  paymentMethod: string;
  status: OrderStatus;
  trackingNumber: string | null;
  cancelReason: string | null;
  items: { productId: string; name: string; quantity: number; lineTotal: number }[];
  summary: { itemCount: number; total: number };
  timeline: TimelineEntry[];
}

const PAYMENT_LABELS: Record<string, string> = {
  cod: "Cash on Delivery",
  upi: "UPI",
  card: "Card",
};

function formatDate(value: string): string {
  return new Date(value).toLocaleString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusTone(status: OrderStatus): string {
  if (status === "cancelled" || status === "returned") {
    return "bg-coral/15 text-[#9E3315]";
  }
  if (status === "delivered") {
    return "bg-mint/60 text-ink";
  }
  return "bg-sun/60 text-ink";
}

export default function AccountClient() {
  const router = useRouter();
  const { user, authReady, logout } = useStore();
  const [result, setResult] = useState<{
    userId: string;
    orders: AccountOrder[];
    error: string | null;
  } | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user) {
      return;
    }

    let cancelled = false;
    const userId = user.id;

    const load = async () => {
      try {
        const response = await fetch("/api/orders", { cache: "no-store" });
        if (cancelled) {
          return;
        }
        if (!response.ok) {
          setResult({
            userId,
            orders: [],
            error:
              response.status === 401
                ? "Your session has ended. Please log in again."
                : "Could not load your orders. Please try again.",
          });
          return;
        }
        const data = await response.json();
        if (!cancelled) {
          setResult({
            userId,
            orders: Array.isArray(data.orders) ? (data.orders as AccountOrder[]) : [],
            error: null,
          });
        }
      } catch {
        if (!cancelled) {
          setResult({
            userId,
            orders: [],
            error: "Could not load your orders. Check your connection and try again.",
          });
        }
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const current = user && result?.userId === user.id ? result : null;
  const loading = Boolean(user) && !current;
  const orders = current?.orders ?? [];
  const error = current?.error ?? null;

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    router.push("/");
    router.refresh();
  };

  const handleCancel = async (orderId: string) => {
    if (cancellingId) {
      return;
    }
    setActionError(null);
    setCancellingId(orderId);
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(orderId)}/cancel`, {
        method: "POST",
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setActionError(data?.error ?? "Could not cancel this order. Please try again.");
        return;
      }
      const updated = data.order as AccountOrder;
      setResult((previous) =>
        previous
          ? {
              ...previous,
              orders: previous.orders.map((order) =>
                order.id === updated.id ? updated : order,
              ),
            }
          : previous,
      );
    } catch {
      setActionError("Could not reach the server. Check your connection and try again.");
    } finally {
      setCancellingId(null);
    }
  };

  if (!authReady) {
    return (
      <main id="main-content" className="bg-paper py-16 md:py-24">
        <div className="wrap">
          <p className="mx-auto max-w-md text-center text-sm text-ink/65">
            Checking your account…
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main id="main-content" className="bg-paper py-16 md:py-24">
        <div className="wrap">
          <div className="mx-auto flex max-w-xl flex-col items-center rounded-[28px] border-2 border-ink bg-cream px-6 py-14 text-center shadow-[4px_4px_0_var(--ink)]">
            <h1 className="font-display text-[2rem] font-extrabold leading-none tracking-[-0.04em]">
              You are not logged in.
            </h1>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink/65">
              Log in to see your account and your orders.
            </p>
            <Link href="/login?next=/account" className="btn btn-primary mt-6">
              Log in
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main id="main-content" className="bg-paper pb-16">
      <section className="subpage-header border-b-2 border-ink py-10 md:py-14">
        <div className="wrap relative z-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-coral">Your account</p>
              <h1 className="section-title mt-3">Hi, {user.name.split(" ")[0]}.</h1>
              <p className="mt-3 text-sm text-ink/65">{user.email}</p>
            </div>
            <button
              type="button"
              className="btn btn-outline self-start sm:self-auto"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              <LogOut size={17} aria-hidden="true" />
              {loggingOut ? "Logging out…" : "Log out"}
            </button>
          </div>
        </div>
      </section>

      <div className="wrap pt-10 md:pt-12">
        <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em]">
          Your orders
        </h2>

        {actionError && (
          <p
            role="alert"
            className="mt-4 max-w-xl rounded-2xl border-2 border-ink bg-coral/15 px-4 py-3 text-sm font-semibold text-[#9E3315]"
          >
            {actionError}
          </p>
        )}

        {loading && (
          <p className="mt-4 text-sm text-ink/60">Loading your orders…</p>
        )}

        {error && (
          <p
            role="alert"
            className="mt-4 max-w-xl rounded-2xl border-2 border-ink bg-coral/15 px-4 py-3 text-sm font-semibold text-[#9E3315]"
          >
            {error}
          </p>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="mt-5 max-w-xl rounded-[26px] border-2 border-dashed border-ink/30 bg-cream px-6 py-10 text-center">
            <Package size={36} aria-hidden="true" className="mx-auto text-ink/50" />
            <p className="mt-3 font-display text-xl font-bold">No orders yet.</p>
            <Link href="/#shop" className="btn btn-primary mt-5">
              Browse toys
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        )}

        {!loading && orders.length > 0 && (
          <ul className="mt-5 grid gap-5 lg:grid-cols-2">
            {orders.map((order) => {
              const status = order.status ?? "placed";
              const timeline =
                order.timeline && order.timeline.length > 0
                  ? order.timeline
                  : [
                      {
                        status,
                        note: null,
                        createdAt: order.createdAt,
                      },
                    ];
              const reachable = new Set(timeline.map((entry) => entry.status));
              const showFlow =
                status !== "cancelled" && status !== "returned";

              return (
                <li
                  key={order.id}
                  className="rounded-[26px] border-2 border-ink bg-cream p-5 shadow-[4px_4px_0_var(--ink)] sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="eyebrow text-ink/50">Order</p>
                      <p className="mt-1 font-mono text-lg font-bold">{order.id}</p>
                      <p className="mt-1 text-xs text-ink/55">
                        {new Date(order.createdAt).toLocaleDateString("en-IN", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}{" "}
                        · {PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <p className="font-mono text-xl font-bold">
                        {formatINR(order.summary.total)}
                      </p>
                      <span
                        className={`rounded-full border border-ink/20 px-2.5 py-1 text-xs font-bold ${statusTone(status)}`}
                      >
                        {ORDER_STATUS_LABELS[status] ?? status}
                      </span>
                    </div>
                  </div>

                  <ul className="mt-4 divide-y-2 divide-dashed divide-ink/15 border-t-2 border-ink pt-2">
                    {order.items.map((item) => (
                      <li
                        key={item.productId}
                        className="flex items-start justify-between gap-3 py-2 text-sm"
                      >
                        <span className="font-medium">
                          <span className="font-mono text-xs font-bold text-ink/50">
                            {item.quantity}×
                          </span>{" "}
                          {item.name}
                        </span>
                        <span className="font-mono font-bold">
                          {formatINR(item.lineTotal)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {order.trackingNumber && (
                    <p className="mt-3 rounded-2xl border-2 border-ink bg-sun/35 px-3.5 py-2.5 text-sm">
                      <span className="eyebrow block text-ink/55">Tracking number</span>
                      <span className="mt-1 block font-mono font-bold">
                        {order.trackingNumber}
                      </span>
                    </p>
                  )}

                  {order.cancelReason && (
                    <p className="mt-3 text-sm text-ink/70">
                      <span className="font-bold">Reason:</span> {order.cancelReason}
                    </p>
                  )}

                  <div className="mt-4 border-t-2 border-dashed border-ink/20 pt-4">
                    <p className="eyebrow text-ink/50">Order status</p>
                    {showFlow && (
                      <ol className="mt-2 flex flex-wrap gap-1.5 text-[0.68rem] font-bold">
                        {DELIVERY_FLOW.map((step) => {
                          const done = reachable.has(step);
                          return (
                            <li
                              key={step}
                              className={`rounded-full border px-2 py-1 ${
                                done
                                  ? "border-ink bg-sun/60 text-ink"
                                  : "border-ink/20 text-ink/40"
                              }`}
                            >
                              {ORDER_STATUS_LABELS[step]}
                            </li>
                          );
                        })}
                      </ol>
                    )}
                    <ol className="mt-3 space-y-2 border-l-2 border-ink/20 pl-3">
                      {timeline.map((entry, index) => (
                        <li key={`${entry.status}-${index}`} className="text-sm">
                          <span className="font-bold">
                            {ORDER_STATUS_LABELS[entry.status] ?? entry.status}
                          </span>
                          <span className="block text-xs text-ink/55">
                            {formatDate(entry.createdAt)}
                            {entry.note ? ` · ${entry.note}` : ""}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {canCustomerCancel(status) && (
                    <button
                      type="button"
                      className="btn btn-outline mt-4 w-full"
                      onClick={() => handleCancel(order.id)}
                      disabled={cancellingId === order.id}
                    >
                      {cancellingId === order.id
                        ? "Cancelling…"
                        : "Cancel this order"}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}
