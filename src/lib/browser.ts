/**
 * Navegação de página inteira, fora do React.
 * Fica num módulo próprio para os testes trocarem por um falso (o jsdom não navega).
 */
export function navigateTo(url: string) {
  window.location.assign(url);
}
