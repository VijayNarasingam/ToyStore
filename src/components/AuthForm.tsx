"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Lock, Mail, User } from "lucide-react";
import { useStore } from "./StoreProvider";
import { safeNextPath } from "@/lib/redirect";

interface AuthFormProps {
  mode: "login" | "signup";
}

export default function AuthForm({ mode }: AuthFormProps) {
  const isSignup = mode === "signup";
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, signup } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const nextPath = safeNextPath(searchParams.get("next"));
  const nextQuery = nextPath === "/" ? "" : `?next=${encodeURIComponent(nextPath)}`;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) {
      return;
    }
    setError(null);

    if (isSignup && name.trim().length < 2) {
      setError("Enter your name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    if (isSignup && password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (!isSignup && password.length === 0) {
      setError("Enter your password.");
      return;
    }

    setPending(true);
    const result = isSignup
      ? await signup(name.trim(), email.trim(), password)
      : await login(email.trim(), password);
    setPending(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    const destination =
      result.role === "owner" && nextPath === "/" ? "/admin" : nextPath;
    router.push(destination);
    router.refresh();
  };

  return (
    <main id="main-content" className="bg-paper pb-16">
      <section className="subpage-header border-b-2 border-ink py-10 md:py-14">
        <div className="wrap relative z-10">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 font-mono text-[0.68rem] font-bold uppercase tracking-[0.1em] text-ink/55"
          >
            <Link href="/" className="transition-colors hover:text-cobalt">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span>{isSignup ? "Create account" : "Log in"}</span>
          </nav>
          <p className="eyebrow mt-6 text-coral">
            {isSignup ? "Join ToyBox" : "Welcome back"}
          </p>
          <h1 className="section-title mt-3">
            {isSignup ? "Create your account." : "Log in to your account."}
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-ink/70">
            {isSignup
              ? "Save your bag, keep a wishlist and see your orders on any device."
              : "Your saved bag, wishlist and orders are waiting for you."}
          </p>
        </div>
      </section>

      <div className="wrap pt-10 md:pt-12">
        <form
          className="mx-auto max-w-md space-y-5 rounded-[26px] border-2 border-ink bg-cream p-5 shadow-[4px_4px_0_var(--ink)] sm:p-7"
          onSubmit={handleSubmit}
          noValidate
        >
          {isSignup && (
            <div>
              <label htmlFor="auth-name" className="field-label">
                Full name
              </label>
              <div className="relative">
                <User
                  size={17}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/45"
                />
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  className="field-input pl-11"
                  placeholder="Ananya Sharma"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="field-label">
              Email address
            </label>
            <div className="relative">
              <Mail
                size={17}
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/45"
              />
              <input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                className="field-input pl-11"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-password" className="field-label">
              Password
            </label>
            <div className="relative">
              <Lock
                size={17}
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/45"
              />
              <input
                id="auth-password"
                name="password"
                type="password"
                autoComplete={isSignup ? "new-password" : "current-password"}
                className="field-input pl-11"
                placeholder={isSignup ? "At least 8 characters" : "Your password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
            {isSignup && (
              <p className="mt-2 text-xs text-ink/55">
                Use 8 or more characters. Passwords are stored only as a secure hash.
              </p>
            )}
            {!isSignup && (
              <p className="mt-2 text-right text-xs">
                <Link
                  href="/forgot-password"
                  className="font-bold underline decoration-2 underline-offset-4 hover:text-cobalt"
                >
                  Forgot password?
                </Link>
              </p>
            )}
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-2xl border-2 border-ink bg-coral/15 px-3.5 py-3 text-sm font-semibold leading-snug text-[#9E3315]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn btn-primary w-full"
            disabled={pending}
          >
            {pending
              ? isSignup
                ? "Creating account…"
                : "Logging in…"
              : isSignup
                ? "Create account"
                : "Log in"}
            <ArrowRight size={18} aria-hidden="true" />
          </button>

          <p className="text-center text-sm text-ink/65">
            {isSignup ? (
              <>
                Already have an account?{" "}
                <Link
                  href={`/login${nextQuery}`}
                  className="font-bold underline decoration-2 underline-offset-4 hover:text-cobalt"
                >
                  Log in
                </Link>
              </>
            ) : (
              <>
                New to ToyBox?{" "}
                <Link
                  href={`/signup${nextQuery}`}
                  className="font-bold underline decoration-2 underline-offset-4 hover:text-cobalt"
                >
                  Create an account
                </Link>
              </>
            )}
          </p>
        </form>
      </div>
    </main>
  );
}
