import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Outfit } from "next/font/google";
import "./globals.css";
import "./nycnow.css";
import NycNowBar from "@/components/NycNowBar";

const body = Plus_Jakarta_Sans({ variable: "--font-body", subsets: ["latin"] });
const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://nycnow.app"),
  title: "NYC Crowd Radar — Street Fairs, Parades & Road Closures Today",
  description:
    "See why your NYC neighborhood or subway station is packed today: live permitted street fairs, parades, block parties, and road closures.",
  // This app also answers on its own domains. nycnow.app is the address search engines should index.
  alternates: { canonical: "https://nycnow.app/crowd" },
  openGraph: {
    type: "website",
    siteName: "NYC Now",
    url: "https://nycnow.app/crowd",
    locale: "en_US",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${body.variable} ${outfit.variable} min-h-screen antialiased`}
      >
        <NycNowBar current="crowd" />
        {children}
      </body>
    </html>
  );
}
