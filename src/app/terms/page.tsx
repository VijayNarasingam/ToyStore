import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Terms of use — ToyBox" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated="28 December 2026">
      <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
        Using ToyBox
      </h2>
      <p>
        You must give true details when you create an account and place an
        order. Keep your password private.
      </p>
      <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
        Orders and prices
      </h2>
      <p>
        Prices are in Indian rupees. We can cancel an order if a toy is out of
        stock. If we cancel, we return the stock and tell you the reason.
      </p>
      <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
        Payment
      </h2>
      <p>
        Cash on Delivery is the only payment method now. UPI and Card payments
        are coming soon.
      </p>
    </LegalPage>
  );
}
