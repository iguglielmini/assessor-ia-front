import { ViewTransition } from "react";

/**
 * Transição entre as páginas do painel. O template é recriado a cada navegação (o layout não), então
 * a página antiga sai e a nova entra; o menu lateral, que fica no layout, não se mexe. Navegação do
 * Next é uma transition, e é isso que dispara a animação. Navegador sem View Transitions só troca a
 * página, como antes. O CSS das classes está em globals.css.
 */
export default function AppTemplate({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="pagina-entra" exit="pagina-sai" default="none">
      {children}
    </ViewTransition>
  );
}
