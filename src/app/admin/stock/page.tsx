import AdminForbidden from "@/components/AdminForbidden";
import AdminStockEditor from "@/components/AdminStockEditor";
import { getAdminPageUser, isOwner } from "@/lib/admin-page";
import { listStock } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function AdminStockPage() {
  const user = await getAdminPageUser();
  if (!isOwner(user)) {
    return <AdminForbidden />;
  }

  const items = await listStock();

  return (
    <main id="main-content">
      <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em]">
        Stock
      </h1>
      <p className="mt-2 text-sm text-ink/65">
        Edit the stock for each toy. Orders reduce stock when placed, and
        cancelled or returned orders add it back.
      </p>
      <div className="mt-6">
        <AdminStockEditor items={items} />
      </div>
    </main>
  );
}
