import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Privacy policy — ToyBox" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="28 December 2026">
      <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
        What we collect
      </h2>
      <p>
        We store your name, email, a hashed password, your bag, your wishlist
        and your orders. This data helps you use your ToyBox account.
      </p>
      <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
        How we use it
      </h2>
      <p>
        We use your name, phone and address only to deliver your order. We do
        not sell your data. We do not take card details.
      </p>
      <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
        Your choices
      </h2>
      <p>
        To ask for a copy of your data or to delete your account, contact the
        ToyBox team.
      </p>
    </LegalPage>
  );
}
