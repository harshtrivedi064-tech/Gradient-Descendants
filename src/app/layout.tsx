import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { ScrollProgress } from "@/components/effects/ScrollProgress";
import { CustomCursor } from "@/components/effects/CustomCursor";
import { LoadingScreen } from "@/components/effects/LoadingScreen";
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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettingsMap();

  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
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
        <ThemeProvider>
          <LoadingScreen />
          <ScrollProgress />
          <CustomCursor />
          <Navbar commandStatus={settings.commandStatus || "OPERATIONAL"} />
          {children}
          <Footer contactEmail={settings.contactEmail} />
        </ThemeProvider>
      </body>
    </html>
  );
}
