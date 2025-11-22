// T021: Create root layout with global styles
// T102: Add service worker registration
import type { Metadata } from "next";
import "./globals.css";
import Script from "next/script";
import { SkipLink } from "@/src/components/ui/SkipLink";
import { TopNav } from "@/src/components/ui/TopNav";
import { AccessibilityProvider } from "@/src/contexts/AccessibilityContext";
import { ThemeProvider } from "@/src/components/theme-provider";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  title: "Financial & Tax Planner",
  description:
    "All-in-one financial tracking, tax optimization, and retirement planning tool",
  manifest: "/manifest.json",
  themeColor: "#10b981",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "FinTracker",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#10b981" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="FinTracker" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=5"
        />
      </head>
      <body className="antialiased">
        <Analytics />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {/* Skip links for keyboard navigation (WCAG 2.4.1) */}
          <SkipLink href="#main-content">Skip to main content</SkipLink>

          {/* Accessibility context provider */}
          <AccessibilityProvider>
            {/* Top navigation bar */}
            <TopNav />

            {children}
          </AccessibilityProvider>
        </ThemeProvider>

        {/* Service Worker Registration */}
        <Script id="sw-registration" strategy="afterInteractive">
          {`
            if ('serviceWorker' in navigator) {
              window.addEventListener('load', () => {
                navigator.serviceWorker.register('/sw.js')
                  .then((registration) => {
                    console.log('[SW] Service Worker registered:', registration.scope);
                  })
                  .catch((error) => {
                    console.log('[SW] Service Worker registration failed:', error);
                  });
              });
            }
          `}
        </Script>
      </body>
    </html>
  );
}
