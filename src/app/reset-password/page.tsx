import { Suspense } from "react";
import type { Metadata } from "next";
import PasswordResetClient from "@/components/PasswordResetClient";

export const metadata: Metadata = {
  title: "Reset password — ToyBox",
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <PasswordResetClient mode="reset" />
    </Suspense>
  );
}
