"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Lock, Mail } from "lucide-react";

interface PasswordResetClientProps {
  mode: "forgot" | "reset";
}

export default function PasswordResetClient({ mode }: PasswordResetClientProps) {
  const isReset = mode === "reset";
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) {
      return;
    }
    setError(null);
    setMessage(null);

    if (isReset) {
      if (!token) {
        setError("This reset link has no token. Request a new link.");
        return;
      }
      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }
      if (password !== confirm) {
        setError("The two passwords do not match.");
        return;
      }
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }

    setPending(true);
    try {
      const response = await fetch(
        isReset ? "/api/auth/reset-password" : "/api/auth/forgot-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            isReset
              ? { token, password }
              : { email: email.trim() },
          ),
        },
      );
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error ?? "Something went wrong. Please try again.");
        return;
      }
      if (isReset) {
        setDone(true);
      } else {
        setMessage(
          data?.message ??
            "If an account exists for that email, a reset link has been created.",
        );
        setDevResetUrl(data?.devResetUrl ?? null);
      }
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setPending(false);
    }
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
            <span>{isReset ? "Reset password" : "Forgot password"}</span>
          </nav>
          <p className="eyebrow mt-6 text-coral">
            {isReset ? "Choose a new password" : "Account help"}
          </p>
          <h1 className="section-title mt-3">
            {isReset ? "Set a new password." : "Forgot your password?"}
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-ink/70">
            {isReset
              ? "Enter a new password. You can log in with it right after."
              : "Enter the email on your account. We will create a reset link that works for 30 minutes."}
          </p>
        </div>
      </section>

      <div className="wrap pt-10 md:pt-12">
        <form
          className="mx-auto max-w-md space-y-5 rounded-[26px] border-2 border-ink bg-cream p-5 shadow-[4px_4px_0_var(--ink)] sm:p-7"
          onSubmit={handleSubmit}
          noValidate
        >
          {done ? (
            <>
              <p
                role="status"
                className="rounded-2xl border-2 border-ink bg-mint/50 px-3.5 py-3 text-sm font-semibold leading-snug"
              >
                Your password is updated. You can log in with the new password.
              </p>
              <Link href="/login" className="btn btn-primary w-full">
                Go to login
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </>
          ) : (
            <>
              {isReset ? (
                <>
                  <div>
                    <label htmlFor="reset-password" className="field-label">
                      New password
                    </label>
                    <div className="relative">
                      <Lock
                        size={17}
                        aria-hidden="true"
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/45"
                      />
                      <input
                        id="reset-password"
                        name="new-password"
                        type="password"
                        autoComplete="new-password"
                        className="field-input pl-11"
                        placeholder="At least 8 characters"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="reset-confirm" className="field-label">
                      Repeat new password
                    </label>
                    <div className="relative">
                      <Lock
                        size={17}
                        aria-hidden="true"
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/45"
                      />
                      <input
                        id="reset-confirm"
                        name="confirm-password"
                        type="password"
                        autoComplete="new-password"
                        className="field-input pl-11"
                        placeholder="Repeat your new password"
                        value={confirm}
                        onChange={(event) => setConfirm(event.target.value)}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div>
                  <label htmlFor="forgot-email" className="field-label">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail
                      size={17}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/45"
                    />
                    <input
                      id="forgot-email"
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
              )}

              {error && (
                <p
                  role="alert"
                  className="rounded-2xl border-2 border-ink bg-coral/15 px-3.5 py-3 text-sm font-semibold leading-snug text-[#9E3315]"
                >
                  {error}
                </p>
              )}

              {message && (
                <div
                  role="status"
                  className="space-y-3 rounded-2xl border-2 border-ink bg-mint/40 px-3.5 py-3 text-sm leading-snug"
                >
                  <p className="font-semibold">{message}</p>
                  {devResetUrl && (
                    <p className="text-xs text-ink/70">
                      Email is not set up yet. In development you can open the
                      reset link here:{" "}
                      <Link
                        href={devResetUrl}
                        className="font-bold break-all underline decoration-2 underline-offset-4"
                      >
                        Open reset link
                      </Link>
                    </p>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={pending}
              >
                {pending
                  ? isReset
                    ? "Saving…"
                    : "Creating link…"
                  : isReset
                    ? "Save new password"
                    : "Create reset link"}
                <ArrowRight size={18} aria-hidden="true" />
              </button>

              <p className="text-center text-sm text-ink/65">
                <Link
                  href="/login"
                  className="font-bold underline decoration-2 underline-offset-4 hover:text-cobalt"
                >
                  Back to login
                </Link>
              </p>
            </>
          )}
        </form>
      </div>
    </main>
  );
}
