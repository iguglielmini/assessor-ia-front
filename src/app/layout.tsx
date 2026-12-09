import type { Metadata } from "next";
import localFont from "next/font/local";

import { themeScript } from "@/lib/theme";

import { Providers } from "./providers";
import "./globals.css";

// Fontes servidas localmente (pacotes @fontsource), sem depender do Google Fonts no build.
// Archivo com os eixos de peso e largura: a largura expandida desenha os títulos (ver globals.css).
const archivo = localFont({
  src: "../../node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2",
  variable: "--font-archivo",
  display: "swap",
  weight: "100 900",
  // Sem isto o navegador não usa o eixo de largura e `font-stretch` não muda nada.
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

export const metadata: Metadata = {
  title: {
    default: "AssessorIA",
    template: "%s · AssessorIA",
  },
  description: "Assessor de atendimento com IA para qualquer tipo de empresa.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: o script do tema põe a classe "dark" no <html> antes de o React hidratar.
    <html lang="pt-BR" className={`${archivo.variable} h-full`} suppressHydrationWarning>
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
