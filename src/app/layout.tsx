import type { Metadata } from "next";
import localFont from "next/font/local";

import { themeScript } from "@/lib/theme";

import { Providers } from "./providers";
import "./globals.css";

// Fontes servidas localmente (pacotes @fontsource), sem depender do Google Fonts no build.
const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = localFont({
  src: "../../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "AssessorIA",
    template: "%s · AssessorIA",
  },
  description: "Agentes de atendimento com IA para qualquer tipo de empresa.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: o script do tema põe a classe "dark" no <html> antes de o React hidratar.
    <html lang="pt-BR" className={`${inter.variable} ${spaceGrotesk.variable} h-full`} suppressHydrationWarning>
      <head>
        {/* Aplica o tema salvo antes da primeira pintura (sem piscar claro antes do escuro). */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
