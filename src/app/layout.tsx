import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "My TV — Sri Lanka Live IPTV",
  description:
    "Smart TV friendly Sri Lankan Live IPTV player with IR remote control support.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#0b0d14] text-zinc-100">
        {children}
      </body>
    </html>
  );
}
