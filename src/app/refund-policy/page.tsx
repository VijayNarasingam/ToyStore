import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Refund and return policy — ToyBox" };

export default function RefundPolicyPage() {
  return (
    <LegalPage title="Refund and return policy" updated="28 December 2026">
      <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
        Cancel an order
      </h2>
      <p>
        You can cancel your order for free from your account while its status
        is Placed. After we accept it, please contact us.
      </p>
      <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
        Returns
      </h2>
      <p>
        You can ask for a return within 7 days after delivery if a toy arrives
        damaged or is not what you ordered. The toy must be unused and in its
        box.
      </p>
      <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
        Refunds
      </h2>
      <p>
        For Cash on Delivery orders, we send a refund after we get the toy
        back. The timing depends on your bank or payment method.
      </p>
    </LegalPage>
  );
}
