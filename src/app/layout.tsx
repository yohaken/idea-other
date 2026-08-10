import type { Metadata } from "next";
import { Poppins, Sarabun } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { AuthProvider } from "@/components/LoginGuard";
import { AppShell } from "@/components/AppShell";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-heading",
  display: "swap",
});

const sarabun = Sarabun({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DeepSeek My Chat",
  description: "Chat with DeepSeek API — แชทอัจฉริยะพร้อมตั้งค่าแหล่งข้อมูลและภาษา",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={`${poppins.variable} ${sarabun.variable}`}>
      <body className="font-body bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <AuthProvider>
          <StoreProvider>
            <AppShell>{children}</AppShell>
          </StoreProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
