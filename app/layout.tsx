import type { Metadata } from "next";
import { Host_Grotesk, Instrument_Serif, Inter } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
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

// Host: the footer signature only (as in MAC_Portfolio)
const host = localFont({ src: "./fonts/host.ttf", variable: "--font-host", display: "swap" });

export const metadata: Metadata = {
  title: "HCI for Mixed Reality | Mohamed Ayoub Chebbi",
  description:
    "Course journal for CSC_5IG01_TP, Human-Computer Interaction for Mixed Reality, by Mohamed Ayoub Chebbi at IP Paris.",
};

const CLASH_DISPLAY_URL =
  "https://cdn.fontshare.com/wf/DK2FOA46SRWJ5HXWWU5TK4N4CMHYD236/FPEAXZZSH5L2K5MTJFRIWD2MC32IJMN3/THOOS4VOCKT7H2XEB27NQDYM2NYS4AAR.woff2";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${hostGrotesk.variable} ${instrumentSerif.variable} ${host.variable}`}>
      <head>
        <link rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href={CLASH_DISPLAY_URL} />
        <style>{`
          @font-face {
            font-family: "Clash Display";
            src: url("${CLASH_DISPLAY_URL}") format("woff2");
            font-weight: 200 700;
            font-display: swap;
          }
        `}</style>
        <noscript>
          <style>{`[data-reveal] { visibility: visible !important; } .preloader-container { display: none; }`}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
