import Link from "next/link";
import AdminForbidden from "@/components/AdminForbidden";
import { getAdminPageUser, isOwner } from "@/lib/admin-page";
import { getDashboardStats, listAuditLog } from "@/lib/admin";
import { formatINR } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await getAdminPageUser();
  if (!isOwner(user)) {
    return <AdminForbidden />;
  }

  const [stats, audit] = await Promise.all([
    getDashboardStats(),
    listAuditLog(8),
  ]);

  return (
    <main id="main-content">
      <h1 className="font-display text-4xl font-extrabold tracking-[-0.04em]">
        Dashboard
      </h1>
      <p className="mt-2 text-sm text-ink/65">
        Orders and sales for today (India time).
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border-2 border-ink bg-sun/60 p-5 shadow-[4px_4px_0_var(--ink)]">
          <p className="eyebrow text-ink/55">Today&apos;s orders</p>
          <p className="mt-2 font-mono text-4xl font-bold">{stats.todayOrders}</p>
        </div>
        <div className="rounded-3xl border-2 border-ink bg-cream p-5 shadow-[4px_4px_0_var(--ink)]">
          <p className="eyebrow text-ink/55">Today&apos;s sales</p>
          <p className="mt-2 font-mono text-4xl font-bold">
            {stats.todaySalesLabel}
          </p>
        </div>
        <div className="rounded-3xl border-2 border-ink bg-mint/60 p-5 shadow-[4px_4px_0_var(--ink)]">
          <p className="eyebrow text-ink/55">Waiting to accept</p>
          <p className="mt-2 font-mono text-4xl font-bold">{stats.pendingCount}</p>
          <Link
            href="/admin/orders?status=placed"
            className="mt-2 inline-block text-sm font-bold underline decoration-2 underline-offset-4"
          >
            Open placed orders
          </Link>
        </div>
        <div className="rounded-3xl border-2 border-ink bg-cream p-5 shadow-[4px_4px_0_var(--ink)]">
          <p className="eyebrow text-ink/55">All time</p>
          <p className="mt-2 font-mono text-3xl font-bold">
            {stats.totalOrders} orders
          </p>
          <p className="mt-1 text-sm font-semibold text-ink/70">
            {stats.totalSalesLabel} in sales
          </p>
        </div>
      </div>

      <section className="mt-10">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em]">
            Recent admin activity
          </h2>
          <Link
            href="/admin/audit"
            className="text-sm font-bold underline decoration-2 underline-offset-4"
          >
            Full audit log
          </Link>
        </div>
        {audit.length === 0 ? (
          <p className="mt-3 text-sm text-ink/60">No admin actions yet.</p>
        ) : (
          <ul className="mt-4 divide-y-2 divide-dashed divide-ink/15 rounded-3xl border-2 border-ink bg-cream px-4">
            {audit.map((entry) => (
              <li key={entry.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                <span className="font-bold">{entry.action}</span>
                <span className="text-ink/60">
                  {entry.targetType} {entry.targetId}
                </span>
                <span className="text-xs text-ink/50">
                  {entry.actorEmail} ·{" "}
                  {new Date(entry.createdAt).toLocaleString("en-IN")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mt-8 text-xs text-ink/50">
        Sample prices are shown in Indian rupees. Total sales exclude cancelled
        and returned orders ({formatINR(0)} minimum).
      </p>
    </main>
  );
}
