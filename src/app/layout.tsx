import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { AppHeader } from "@/components/app-header";
import { BottomBar } from "@/components/bottom-bar";
import { PwaSetup } from "@/components/pwa/pwa-setup";
import { SessionBootstrap } from "@/components/session-bootstrap";
import { TasksProvider } from "@/components/tasks/tasks-provider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext", "cyrillic"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: { default: "StudShelve", template: "%s · StudShelve" },
  description: "Say what's due. See what's today.",
  icons: {
    icon: [
      { url: "/brand/studshelve-icon.svg", type: "image/svg+xml" },
      { url: "/brand/png/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/brand/png/apple-touch-icon.png",
  },
  // iPhone "Add to Home Screen": open full-screen with a light status bar.
  appleWebApp: { capable: true, title: "StudShelve", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  colorScheme: "light",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} antialiased`}>
      <body className="min-h-dvh bg-bg text-ink">
        <TasksProvider>
          <AppHeader />
          <main className="mx-auto w-full max-w-md px-4 pt-4 pb-[calc(11rem+env(safe-area-inset-bottom))]">
            {children}
          </main>
          <BottomBar />
        </TasksProvider>
        <SessionBootstrap />
        <PwaSetup />
      </body>
    </html>
  );
}
