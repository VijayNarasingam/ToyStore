import type { Metadata } from "next";
import AccountClient from "@/components/AccountClient";

export const metadata: Metadata = {
  title: "Your account — ToyBox",
  description: "See your ToyBox account and your saved orders.",
};

export default function AccountPage() {
  return <AccountClient />;
}
