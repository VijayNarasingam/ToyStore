import { Suspense } from "react";
import type { Metadata } from "next";
import PasswordResetClient from "@/components/PasswordResetClient";

export const metadata: Metadata = {
  title: "Forgot password — ToyBox",
};

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={null}>
      <PasswordResetClient mode="forgot" />
    </Suspense>
  );
}
