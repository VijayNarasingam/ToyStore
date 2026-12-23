import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";
import "@fontsource/space-mono/400.css";
import "@fontsource/space-mono/700.css";
import "./globals.css";
import StoreProvider from "@/components/StoreProvider";
import SiteShell from "@/components/SiteShell";

export const metadata: Metadata = {
  title: "ToyBox — Toys worth five more minutes",
  description:
    "ToyBox is a playful toy shop for curious kids aged 0–12. Shop educational toys, outdoor kits, puzzles, plush pals, RC racers and board games.",
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFE06A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-body antialiased">
        <StoreProvider>
          <SiteShell>{children}</SiteShell>
        </StoreProvider>
      </body>
    </html>
  );
}
