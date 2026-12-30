import type { Metadata } from "next";
import Link from "next/link";
import AdminForbidden from "@/components/AdminForbidden";
import AdminLogoutButton from "@/components/AdminLogoutButton";
import { getAdminPageUser, isOwner } from "@/lib/admin-page";

export const metadata: Metadata = {
  title: "Owner admin — ToyBox",
};

const NAV_LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/stock", label: "Stock" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/audit", label: "Audit log" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAdminPageUser();
  if (!isOwner(user)) {
    return <AdminForbidden />;
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b-2 border-ink bg-ink text-paper">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="font-display text-2xl font-extrabold leading-none tracking-[-0.05em]"
            >
              toybox<span className="text-coral">.</span>{" "}
              <span className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-sun">
                Owner admin
              </span>
            </Link>
          </div>
          <nav aria-label="Admin navigation" className="flex flex-wrap items-center gap-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full px-3 py-1.5 text-sm font-bold text-paper/80 hover:bg-paper/10 hover:text-paper"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/"
              className="rounded-full px-3 py-1.5 text-sm font-bold text-paper/80 hover:bg-paper/10 hover:text-paper"
            >
              View shop
            </Link>
            <AdminLogoutButton />
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <p className="mb-6 text-xs text-ink/55">
          Signed in as <span className="font-bold text-ink">{user.email}</span>
        </p>
        {children}
      </div>
    </div>
  );
}
