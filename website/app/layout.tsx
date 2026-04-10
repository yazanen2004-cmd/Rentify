import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, Tajawal } from "next/font/google";
import "./globals.css";
import GlobalEffects from "@/components/GlobalEffects";
import MobileNav from "@/components/MobileNav";
import StoreHydrationGate from "@/components/StoreHydrationGate";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-headline",
  weight: ["400","500","600","700","800"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400","500","600"],
  display: "swap",
});

const tajawal = Tajawal({
  subsets: ["arabic"],
  variable: "--font-tajawal",
  weight: ["400","500","700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rentify – Find your perfect place in Jordan",
  description: "Discover unique places to stay in Jordan. Rent apartments, villas, chalets and more on Rentify.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="light h-full">
      <head>
        <link rel="preconnect" href="http://localhost:5000" />
        <link rel="dns-prefetch" href="http://localhost:5000" />
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="preload" href="http://localhost:5000/api/public/properties" as="fetch" crossOrigin="anonymous" />
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
        />
      </head>
      <body
        className={`${plusJakarta.variable} ${inter.variable} ${tajawal.variable} min-h-full flex flex-col`}
      >
        <StoreHydrationGate>
          <GlobalEffects />
          {children}
          <MobileNav />
        </StoreHydrationGate>
      </body>
    </html>
  );
}
