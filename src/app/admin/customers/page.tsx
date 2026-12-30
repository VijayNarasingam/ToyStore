import AdminForbidden from "@/components/AdminForbidden";
import { getAdminPageUser, isOwner } from "@/lib/admin-page";
import { listCustomers } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const user = await getAdminPageUser();
  if (!isOwner(user)) {
    return <AdminForbidden />;
  }

  const customers = await listCustomers();

  return (
    <main id="main-content">
      <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em]">
        Customers
      </h1>
      <p className="mt-2 text-sm text-ink/65">
        Registered customer accounts and their order totals.
      </p>

      {customers.length === 0 ? (
        <p className="mt-6 text-sm text-ink/60">No customers yet.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-3xl border-2 border-ink bg-cream">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b-2 border-ink font-mono text-xs uppercase tracking-[0.08em]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Total spent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td className="px-4 py-3 font-semibold">{customer.name}</td>
                  <td className="px-4 py-3">{customer.email}</td>
                  <td className="px-4 py-3 text-xs text-ink/60">
                    {new Date(customer.createdAt).toLocaleDateString("en-IN")}
                  </td>
                  <td className="px-4 py-3 font-mono">{customer.orderCount}</td>
                  <td className="px-4 py-3 font-mono">
                    {customer.totalSpentLabel}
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
