import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import GlobalCartDrawer from "@/components/GlobalCartDrawer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Meesho - Online Shopping: Lowest Prices, Best Quality Fashion & Home",
  description:
    "Shop sarees, kurtis, dresses, men fashion, electronics, and home essentials at wholesale prices with free delivery and Cash on Delivery.",
  icons: {
    icon: "/branding/app-icon-512.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F9F9F9] text-gray-900 font-sans">
        <CartProvider>
          {children}
          <GlobalCartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
