import type { Metadata, Viewport } from "next";
import { Noto_Sans_SC, Noto_Serif_SC, Nunito } from "next/font/google";
import { LocaleLang } from "@/components/LocaleLang";
import { RegisterSW } from "@/components/RegisterSW";
import { Shell } from "@/components/Shell";
import { AccountProvider } from "@/lib/account";
import { ProgressProvider } from "@/lib/progress";
import { SITE_URL } from "@/lib/site";
import { THEME_BOOT } from "@/lib/theme";
import "./globals.css";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito" });
// Chinese glyphs ship as many small unicode-range files; only the ones on screen are fetched.
const notoSC = Noto_Sans_SC({ weight: ["400", "500", "700"], variable: "--font-noto-sc", preload: false, display: "swap" });
const notoSerifSC = Noto_Serif_SC({ weight: "500", variable: "--font-noto-serif-sc", preload: false, display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Hanlu", template: "%s · Hanlu" },
  applicationName: "Hanlu",
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#6e2821",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${nunito.variable} ${notoSC.variable} ${notoSerifSC.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body className="min-h-full">
        <ProgressProvider>
          <AccountProvider>
            <LocaleLang />
            <RegisterSW />
            <Shell>{children}</Shell>
          </AccountProvider>
        </ProgressProvider>
      </body>
    </html>
  );
}
