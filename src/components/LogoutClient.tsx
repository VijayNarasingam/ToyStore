"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, LogOut } from "lucide-react";
import { useStore } from "./StoreProvider";

export default function LogoutClient() {
  const { user, authReady, logout } = useStore();
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  const handleLogout = async () => {
    setPending(true);
    await logout();
    setPending(false);
    setDone(true);
  };

  return (
    <main id="main-content" className="bg-paper py-16 md:py-24">
      <div className="wrap">
        <div className="mx-auto flex max-w-xl flex-col items-center rounded-[28px] border-2 border-ink bg-cream px-6 py-14 text-center shadow-[4px_4px_0_var(--ink)]">
          <div className="grid h-24 w-24 place-items-center rounded-[30px] border-2 border-ink bg-sun">
            <LogOut size={42} aria-hidden="true" />
          </div>

          {done || (authReady && !user) ? (
            <>
              <h1 className="mt-6 font-display text-[2rem] font-extrabold leading-none tracking-[-0.04em]">
                You are logged out.
              </h1>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink/65">
                Your bag and wishlist are saved to your account for next time.
              </p>
              <Link href="/" className="btn btn-primary mt-6">
                Back to the shop
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </>
          ) : (
            <>
              <h1 className="mt-6 font-display text-[2rem] font-extrabold leading-none tracking-[-0.04em]">
                Log out of ToyBox?
              </h1>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink/65">
                You are logged in as {user?.email ?? "your account"}. Your saved
                bag, wishlist and orders stay safe in your account.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleLogout}
                  disabled={pending || !authReady}
                >
                  <LogOut size={17} aria-hidden="true" />
                  {pending ? "Logging out…" : "Log out"}
                </button>
                <Link href="/" className="btn btn-outline">
                  Stay logged in
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
