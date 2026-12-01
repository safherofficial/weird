import type { Metadata, Viewport } from "next";
import { DM_Mono, Space_Grotesk } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import "./gazette.css";
import "./theme-system.css";
import "./components/theme-pointer.css";
import "./components/energy-scrollbar.css";
import "./components/scroll-to-top.css";
import { SITE_URL } from "./site-config";
import CircuitClickReveal from "./components/circuit-click-reveal";
import EnergyScrollbar from "./components/energy-scrollbar";
import ScrollToTop from "./components/scroll-to-top";
import { withBasePath } from "./lib/site-path";

const dmMono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], display: "swap", variable: "--font-dm-mono" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], weight: "variable", display: "swap", variable: "--font-space-grotesk" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  title: { default: "WEIRD — The Trenches Gazette", template: "%s | WEIRD — THE TRENCHES GAZETTE" },
  description: "An independent satirical newspaper covering crypto culture: breaking stories, KOL incentives, rug reports, launchpads, bagholder stories, market contradictions and the strange corners of the trenches.",
  icons: { icon: withBasePath("/icon.svg") },
  openGraph: {
    title: "WEIRD — THE TRENCHES GAZETTE",
    description: "Seven editorial desks. One very strange office. The market is a joke. We just report it.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "WEIRD — THE TRENCHES GAZETTE",
    description: "An independent satirical newspaper of crypto culture. Facts get sources. Fiction gets a label.",
    images: [withBasePath("/opengraph-image")],
  },
};

export const viewport: Viewport = { themeColor: "#090b09", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" id="page-scroll-region" data-theme="terminal" suppressHydrationWarning className={dmMono.variable + " " + spaceGrotesk.variable}>
      <head><Script src={withBasePath("/theme-init.js")} strategy="beforeInteractive" /></head>
      <body>
        {children}
        <CircuitClickReveal />
        <div role="region" aria-label="Page scroll controls"><EnergyScrollbar /></div>
        <ScrollToTop />
      </body>
    </html>
  );
}
