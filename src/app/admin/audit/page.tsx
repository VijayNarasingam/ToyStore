import AdminForbidden from "@/components/AdminForbidden";
import { getAdminPageUser, isOwner } from "@/lib/admin-page";
import { listAuditLog } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  const user = await getAdminPageUser();
  if (!isOwner(user)) {
    return <AdminForbidden />;
  }

  const entries = await listAuditLog(100);

  return (
    <main id="main-content">
      <h1 className="font-display text-4xl font-extrabold tracking-[-0.04em]">
        Audit log
      </h1>
      <p className="mt-2 text-sm text-ink/65">
        Every owner action on orders and stock.
      </p>

      {entries.length === 0 ? (
        <p className="mt-5 text-sm text-ink/60">No admin actions yet.</p>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-3xl border-2 border-ink bg-cream">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b-2 border-ink font-mono text-xs uppercase tracking-[0.08em]">
              <tr>
                <th className="px-4 py-3">When</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-ink/60">
                    {new Date(entry.createdAt).toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-xs">{entry.actorEmail}</td>
                  <td className="px-4 py-3 font-mono text-xs font-bold">
                    {entry.action}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {entry.targetType} {entry.targetId}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-ink/65">
                    {JSON.stringify(entry.details)}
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
