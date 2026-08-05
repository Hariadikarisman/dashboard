import type { Metadata } from "next";
import { Lato } from "next/font/google";
import "./globals.css";
import { AppStoreProvider } from "@/lib/store";

const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  style: ["normal"],
});

export const metadata: Metadata = {
  title: "Dizimon Direct",
  description: "Dizimon Direct treasury & payments dashboard",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${lato.variable} h-full antialiased`}>
      <body className="min-h-full font-sans text-ink">
        <AppStoreProvider>{children}</AppStoreProvider>
      </body>
    </html>
  );
}
