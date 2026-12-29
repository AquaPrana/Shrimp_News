import type { Metadata } from "next";
import { LanguageProvider } from "@/context/language-context";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { GoogleTagManager } from "@/components/analytics/google-tag-manager";
import { SiteFrame } from "@/components/layout/site-frame";
import "./publication-fonts.css";
import "./globals.css";
import "./shrimp-site.css";
import "./publication-layout.css";
import "./reference-match.css";

export const metadata: Metadata = {
  title: "Shrimp.News | India shrimp intelligence and industry news",
  description:
    "Shrimp.News is an India-focused platform for shrimp consumption, prices, markets, farming, health, and technology.",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body
        id="top"
        className="flex min-h-full flex-col overflow-x-clip bg-white text-slate-800"
      >
        <GoogleTagManager />
        <GoogleAnalytics />
        <LanguageProvider initialLanguage="en">
          <SiteFrame header={<SiteHeader />} footer={<SiteFooter />}>
            {children}
          </SiteFrame>
        </LanguageProvider>
      </body>
    </html>
  );
}
