"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ORDER_STATUS_LABELS,
  ownerNextStatuses,
  type OrderStatus,
} from "@/lib/order-status";

interface AdminOrderActionsProps {
  orderId: string;
  status: OrderStatus;
  trackingNumber: string | null;
}

export default function AdminOrderActions({
  orderId,
  status,
  trackingNumber,
}: AdminOrderActionsProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [nextStatus, setNextStatus] = useState("");
  const [note, setNote] = useState("");
  const [tracking, setTracking] = useState(trackingNumber ?? "");

  const nextOptions = ownerNextStatuses(status);

  const send = async (
    body: Record<string, string>,
    successMessage: string,
  ) => {
    if (pending) {
      return;
    }
    setError(null);
    setNotice(null);
    setPending(true);
    try {
      const response = await fetch(
        `/api/admin/orders/${encodeURIComponent(orderId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error ?? "Could not update this order. Please try again.");
        return;
      }
      setNotice(successMessage);
      setReason("");
      setNote("");
      setNextStatus("");
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <p
          role="alert"
          className="rounded-2xl border-2 border-ink bg-coral/15 px-4 py-3 text-sm font-semibold text-[#9E3315]"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="rounded-2xl border-2 border-ink bg-mint/50 px-4 py-3 text-sm font-semibold"
        >
          {notice}
        </p>
      )}

      {status === "placed" && (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="btn btn-primary"
            disabled={pending}
            onClick={() => send({ action: "accept" }, "Order accepted.")}
          >
            {pending ? "Working…" : "Accept order"}
          </button>
        </div>
      )}

      {nextOptions.length > 0 && (
        <div className="rounded-3xl border-2 border-ink bg-cream p-5">
          <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
            Change status
          </h2>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <div>
              <label htmlFor="admin-next-status" className="field-label">
                Move to
              </label>
              <select
                id="admin-next-status"
                className="field-input"
                value={nextStatus}
                onChange={(event) => setNextStatus(event.target.value)}
              >
                <option value="">Choose status</option>
                {nextOptions.map((option) => (
                  <option key={option} value={option}>
                    {ORDER_STATUS_LABELS[option]}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-[200px] flex-1">
              <label htmlFor="admin-status-note" className="field-label">
                Note (optional)
              </label>
              <input
                id="admin-status-note"
                type="text"
                className="field-input"
                value={note}
                maxLength={300}
                onChange={(event) => setNote(event.target.value)}
              />
            </div>
            <button
              type="button"
              className="btn btn-primary"
              disabled={pending || nextStatus === ""}
              onClick={() =>
                send(
                  {
                    action: "status",
                    status: nextStatus,
                    ...(note.trim() ? { note: note.trim() } : {}),
                  },
                  "Order status updated.",
                )
              }
            >
              Save status
            </button>
          </div>
        </div>
      )}

      {status === "placed" && (
        <div className="rounded-3xl border-2 border-ink bg-cream p-5">
          <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
            Reject order
          </h2>
          <p className="mt-1 text-xs text-ink/60">
            Rejecting cancels the order and returns the stock.
          </p>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <div className="min-w-[200px] flex-1">
              <label htmlFor="admin-reject-reason" className="field-label">
                Reason
              </label>
              <input
                id="admin-reject-reason"
                type="text"
                className="field-input"
                value={reason}
                maxLength={300}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Out of stock or other reason"
              />
            </div>
            <button
              type="button"
              className="btn btn-outline"
              disabled={pending || reason.trim().length < 3}
              onClick={() =>
                send(
                  { action: "reject", reason: reason.trim() },
                  "Order rejected and stock returned.",
                )
              }
            >
              Reject order
            </button>
          </div>
        </div>
      )}

      <div className="rounded-3xl border-2 border-ink bg-cream p-5">
        <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
          Tracking number
        </h2>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <div className="min-w-[200px] flex-1">
            <label htmlFor="admin-tracking" className="field-label">
              Tracking number
            </label>
            <input
              id="admin-tracking"
              type="text"
              className="field-input"
              value={tracking}
              maxLength={80}
              onChange={(event) => setTracking(event.target.value)}
              placeholder="Courier tracking ID"
            />
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={pending || tracking.trim().length === 0}
            onClick={() =>
              send(
                { action: "tracking", trackingNumber: tracking.trim() },
                "Tracking number saved.",
              )
            }
          >
            Save tracking
          </button>
        </div>
      </div>
    </div>
  );
}
