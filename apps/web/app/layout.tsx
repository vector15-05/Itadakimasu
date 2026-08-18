import type { Metadata } from "next";
import { Inter, Fraunces, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/src/components/layout/Navbar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["opsz", "wght"],
  display: "swap",
  style: ["italic", "normal"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Itadakimasu — AI Anime Food Recipes",
  description:
    "Upload anime food screenshots and receive AI-generated enriched recipes.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${fraunces.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <Navbar />
        {/* Spacer for fixed navbar */}
        <div style={{ height: "56px" }} aria-hidden="true" />
        <main>
          <div
            style={{
              maxWidth: "720px",
              margin: "0 auto",
              padding: "0 24px",
            }}
          >
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
