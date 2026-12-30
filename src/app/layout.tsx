import { Analytics } from "@vercel/analytics/next";
import { type Metadata, type Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "next-themes";
import { Noto_Sans_JP as NotoSansJP } from "next/font/google";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { type JSX, type ReactNode } from "react";
import "react-toggle/style.css";
import Layout from "./_components/Layout";

// Preloading covers the Latin file alone, and it does not even save that one:
// on Vercel the CSS comes out of the build cache with the `?dpl=` of an older
// deployment, so its URL differs from the preload's and the browser downloads
// the file twice. The Japanese files load from the CSS either way.
const notoSansJP = NotoSansJP({
  fallback: ["sans-serif"],
  preload: false,
  subsets: ["latin"],
});
const APP_NAME = "オモコロアーカイブ";
const APP_DEFAULT_TITLE = "オモコロアーカイブ";
const APP_TITLE_TEMPLATE = "%s | オモコロアーカイブ";
const SITE_URL = "https://omocoro-archive.kkweb.io";
const APP_DESCRIPTION = "オモコロの非公式アーカイブサイトです";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: APP_DEFAULT_TITLE,
    // startUpImage: [],
  },
  applicationName: APP_NAME,
  description: APP_DESCRIPTION,
  formatDetection: {
    telephone: false,
  },
  metadataBase: new URL(SITE_URL),
  openGraph: {
    description: APP_DESCRIPTION,
    siteName: APP_NAME,
    title: {
      default: APP_DEFAULT_TITLE,
      template: APP_TITLE_TEMPLATE,
    },
    type: "website",
    url: "/",
  },
  title: {
    default: APP_DEFAULT_TITLE,
    template: APP_TITLE_TEMPLATE,
  },
  twitter: {
    card: "summary_large_image",
    description: APP_DESCRIPTION,
    title: {
      default: APP_DEFAULT_TITLE,
      template: APP_TITLE_TEMPLATE,
    },
  },
};

export const viewport: Viewport = {
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>): JSX.Element {
  return (
    <html lang="ja" suppressHydrationWarning={true}>
      <body className={notoSansJP.className}>
        <ThemeProvider enableSystem={false}>
          <NuqsAdapter>
            <Layout>{children}</Layout>
          </NuqsAdapter>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
