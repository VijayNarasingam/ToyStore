import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Shipping policy — ToyBox" };

export default function ShippingPage() {
  return (
    <LegalPage title="Shipping policy" updated="28 December 2026">
      <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
        Charges
      </h2>
      <p>
        Delivery is free for orders of ₹999 or more. Orders below ₹999 pay a
        flat ₹79.
      </p>
      <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
        Time to ship
      </h2>
      <p>
        We pack and send orders within 24 hours after we accept them. The
        tracking number shows on your account page after we ship the order.
      </p>
      <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
        Delivery
      </h2>
      <p>
        We deliver to the address you enter at checkout. Please check your
        phone number and PIN code before you place the order.
      </p>
    </LegalPage>
  );
}
