import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { QueryProvider } from "@/context/query-provider";
import { lookScript } from "@/lib/theme";
import "./globals.css";

const arriveeSans = localFont({
  src: "./fonts/arrivee-sans.woff2",
  variable: "--font-arrivee-sans",
  weight: "300 900",
});

export const metadata: Metadata = {
  title: "Arrivee",
  description: "Admissions, visitors and fees in one app",
};

export const viewport: Viewport = { themeColor: "#0e2346" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${arriveeSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: lookScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
