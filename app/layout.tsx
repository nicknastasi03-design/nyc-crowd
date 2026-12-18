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
  title: "NYC Crowds Today | Street Fairs, Parades & Road Closures",
  description:
    "Why is NYC so crowded today? See permitted street fairs, parades, block parties, races and road closures near you, updated live.",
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
