"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export default function AdminLogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <button
      type="button"
      className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-cream px-4 py-2 text-sm font-bold"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        try {
          await fetch("/api/auth/logout", { method: "POST" });
        } catch {
          // Go to login even when the network call fails.
        }
        router.push("/login?next=/admin");
        router.refresh();
      }}
    >
      <LogOut size={16} aria-hidden="true" />
      {pending ? "Logging out…" : "Log out"}
    </button>
  );
}
