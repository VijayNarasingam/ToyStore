"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatINR } from "@/lib/products";

interface StockRow {
  productId: string;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export default function AdminStockEditor({ items }: { items: StockRow[] }) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(items.map((item) => [item.productId, String(item.stock)])),
  );
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const save = async (productId: string) => {
    if (savingId) {
      return;
    }
    setError(null);
    setNotice(null);
    const stock = Number(values[productId]);
    if (!Number.isInteger(stock) || stock < 0) {
      setError("Enter a whole number of 0 or more.");
      return;
    }
    setSavingId(productId);
    try {
      const response = await fetch("/api/admin/stock", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, stock }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error ?? "Could not save the stock. Please try again.");
        return;
      }
      setNotice("Stock saved.");
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div>
      {error && (
        <p
          role="alert"
          className="mb-4 rounded-2xl border-2 border-ink bg-coral/15 px-4 py-3 text-sm font-semibold text-[#9E3315]"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="mb-4 rounded-2xl border-2 border-ink bg-mint/50 px-4 py-3 text-sm font-semibold"
        >
          {notice}
        </p>
      )}
      <div className="overflow-x-auto rounded-3xl border-2 border-ink bg-cream">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b-2 border-ink font-mono text-xs uppercase tracking-[0.08em]">
            <tr>
              <th className="px-4 py-3">Toy</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {items.map((item) => (
              <tr key={item.productId}>
                <td className="px-4 py-3 font-semibold">{item.name}</td>
                <td className="px-4 py-3 text-xs text-ink/60">{item.category}</td>
                <td className="px-4 py-3 font-mono">{formatINR(item.price)}</td>
                <td className="px-4 py-3">
                  <label htmlFor={`stock-${item.productId}`} className="sr-only">
                    Stock for {item.name}
                  </label>
                  <input
                    id={`stock-${item.productId}`}
                    type="number"
                    min={0}
                    step={1}
                    className="field-input max-w-[110px]"
                    value={values[item.productId] ?? ""}
                    onChange={(event) =>
                      setValues((previous) => ({
                        ...previous,
                        [item.productId]: event.target.value,
                      }))
                    }
                  />
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    className="btn btn-primary px-4 py-2 text-sm"
                    disabled={savingId === item.productId}
                    onClick={() => save(item.productId)}
                  >
                    {savingId === item.productId ? "Saving…" : "Save"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
