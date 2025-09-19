import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "../components/providers/theme-provider";
import { ErrorProvider } from "../components/providers/error-provider";
import { AccessibilityProvider } from "../components/providers/accessibility-provider";
import { ErrorBoundary } from "../components/ui/error-boundary";
import { WebVitalsMonitor } from "../components/performance/WebVitalsMonitor";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ultimate Todo App",
  description: "究極でおしゃれなToDoアプリケーション",
  keywords: "todo, task management, productivity, タスク管理, 生産性",
  authors: [{ name: "Ultimate Todo Team" }],
  viewport: "width=device-width, initial-scale=1, viewport-fit=cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ErrorBoundary>
          <AccessibilityProvider>
            <ThemeProvider>
              <ErrorProvider>
                <WebVitalsMonitor />
                <main id="main-content" tabIndex={-1}>
                  {children}
                </main>
              </ErrorProvider>
            </ThemeProvider>
          </AccessibilityProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
