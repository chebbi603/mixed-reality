import type { Metadata } from "next";
import { Host_Grotesk, Instrument_Serif, Inter } from "next/font/google";
import { withBasePath } from "@/lib/basePath";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const hostGrotesk = Host_Grotesk({
  subsets: ["latin"],
  weight: ["300", "800"],
  variable: "--font-host-grotesk",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mixed Reality | Mohamed Ayoub Chebbi — VR Class Blog",
  description:
    "Virtual & Mixed Reality course journal, experiments, and spatial interaction prototypes by Mohamed Ayoub Chebbi at IP Paris.",
};

const CLASH_DISPLAY_URL =
  "https://cdn.fontshare.com/wf/DK2FOA46SRWJ5HXWWU5TK4N4CMHYD236/FPEAXZZSH5L2K5MTJFRIWD2MC32IJMN3/THOOS4VOCKT7H2XEB27NQDYM2NYS4AAR.woff2";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const hostFontUrl = withBasePath("/fonts/host.ttf");

  return (
    <html
      lang="en"
      className={`${inter.variable} ${hostGrotesk.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
          href={CLASH_DISPLAY_URL}
        />
        <style>{`
          @font-face {
            font-family: "Clash Display";
            src: url("${CLASH_DISPLAY_URL}") format("woff2");
            font-weight: 200 700;
            font-display: swap;
            font-style: normal;
          }
          @font-face {
            font-family: "Host";
            src: url("${hostFontUrl}") format("truetype");
            font-display: swap;
            font-style: normal;
          }
        `}</style>
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
