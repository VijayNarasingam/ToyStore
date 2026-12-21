import type { Metadata } from "next";
import CheckoutClient from "@/components/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout — ToyBox",
  description:
    "Enter your delivery details and pick a payment method to place your ToyBox order.",
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
