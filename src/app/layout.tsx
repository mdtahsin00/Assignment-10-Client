import type { Metadata } from "next";
import { AppProviders } from "@/components/providers/AppProviders";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GroceryAiWidget } from "@/components/ai/GroceryAiWidget";
import "./globals.css";

export const metadata: Metadata = {
  title: "GreenBasket – Smart Grocery Marketplace & Delivery",
  description: "Fresh local groceries with smart AI meal recommendations and fast delivery.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <AppProviders>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <GroceryAiWidget />
        </AppProviders>
      </body>
    </html>
  );
}