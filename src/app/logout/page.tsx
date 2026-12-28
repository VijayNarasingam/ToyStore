import type { Metadata } from "next";
import LogoutClient from "@/components/LogoutClient";

export const metadata: Metadata = {
  title: "Log out — ToyBox",
  description: "Log out of your ToyBox account.",
};

export default function LogoutPage() {
  return <LogoutClient />;
}
