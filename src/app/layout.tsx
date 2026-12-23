import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ApartmentProvider } from "@/context/ApartmentContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NestWise AI — AI-Powered Apartment Hunting for India",
  description:
    "Find your perfect rental apartment in Indian cities like Bengaluru, Mumbai, Pune and Hyderabad with AI-powered match scores, insights and comparison tools.",
  keywords: ["apartment hunting", "rental", "India", "Bengaluru", "Mumbai", "AI", "NestWise"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased">
        <ApartmentProvider>{children}</ApartmentProvider>
      </body>
    </html>
  );
}
