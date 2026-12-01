/**
 * Liga a API simulada para o arquivo de teste que importar este módulo.
 *
 * O jest.setup.ts deixa NEXT_PUBLIC_API_MOCK=false (o padrão dos testes de unidade), e o
 * src/config/env.ts lê a variável quando é carregado. Por isso este import precisa ser o
 * primeiro do arquivo: assim as telas sobem falando com src/lib/api/mock.
 */
process.env.NEXT_PUBLIC_API_MOCK = "true";

export {};
