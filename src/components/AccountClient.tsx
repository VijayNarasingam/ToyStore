"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LogOut, Package } from "lucide-react";
import { formatINR } from "@/lib/products";
import { useStore } from "./StoreProvider";

interface AccountOrder {
  id: string;
  createdAt: string;
  paymentMethod: string;
  items: { productId: string; name: string; quantity: number; lineTotal: number }[];
  summary: { itemCount: number; total: number };
}

const PAYMENT_LABELS: Record<string, string> = {
  cod: "Cash on Delivery",
  upi: "UPI on delivery",
  card: "Card on delivery",
};

export default function AccountClient() {
  const router = useRouter();
  const { user, authReady, logout } = useStore();
  const [result, setResult] = useState<{
    userId: string;
    orders: AccountOrder[];
    error: string | null;
  } | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!authReady || !user) {
      return;
    }

    let cancelled = false;
    const userId = user.id;

    const load = async () => {
      try {
        const response = await fetch("/api/orders");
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
            {orders.map((order) => (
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
                  <p className="font-mono text-xl font-bold">
                    {formatINR(order.summary.total)}
                  </p>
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
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
