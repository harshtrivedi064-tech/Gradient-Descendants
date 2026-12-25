import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { ScrollProgress } from "@/components/effects/ScrollProgress";
import { CustomCursor } from "@/components/effects/CustomCursor";
import { LoadingScreen } from "@/components/effects/LoadingScreen";
import { PageTransition } from "@/components/effects/PageTransition";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getSiteSettingsMap } from "@/lib/settings";

export const metadata: Metadata = {
  title: {
    default: "GRADIENT DESCENDANTS — We Don't Follow the Future. We Engineer It.",
    template: "%s | GRADIENT DESCENDANTS",
  },
  description:
    "Official technology & innovation collective platform for Gradient Descendants — Software Development, Artificial Intelligence, Cybersecurity, Research, and Hackathons.",
  keywords: [
    "Gradient Descendants",
    "Harsh Trivedi",
    "Ayush Saxena",
    "AI",
    "Cybersecurity",
    "Software Development",
    "Hackathons",
    "Innovation Lab",
  ],
};

export const dynamic = "force-dynamic";

const INTRO_BOOT_SCRIPT = `try{var p=location.pathname||'';var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!rm&&p.indexOf('/admin')!==0){document.documentElement.dataset.gdIntro='pending';}}catch(e){}`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettingsMap();

  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Space+Grotesk:wght@400;500;600;700&family=Syne:wght@700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-violet-500/40">
        <div
          id="gd-intro-boot-veil"
          aria-hidden="true"
          className="fixed inset-0 z-[99] bg-[#03040a]"
        />
        <ThemeProvider>
          <LoadingScreen />
          <ScrollProgress />
          <CustomCursor />
          <Navbar commandStatus={settings.commandStatus || "OPERATIONAL"} />
          <PageTransition>{children}</PageTransition>
          <Footer contactEmail={settings.contactEmail} />
        </ThemeProvider>
      </body>
    </html>
  );
}
