/** Formato de erro que combinamos com o FastAPI: { code, message, details? }. */
export type ApiErrorBody = {
  code?: string;
  message?: string;
  detail?: unknown; // padrão do FastAPI em erros de validação
  details?: unknown;
};

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, body: ApiErrorBody = {}) {
    super(body.message ?? defaultMessage(status));
    this.name = "ApiError";
    this.status = status;
    this.code = body.code ?? `http_${status}`;
    this.details = body.details ?? body.detail;
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  get isForbidden() {
    return this.status === 403;
  }
}

function defaultMessage(status: number) {
  if (status === 401) return "Sua sessão expirou. Entre novamente.";
  if (status === 403) return "Você não tem permissão para esta ação.";
  if (status === 404) return "Não encontramos o que você procurou.";
  if (status === 409) return "Esta informação mudou enquanto você editava. Atualize e tente de novo.";
  if (status >= 500) return "O servidor não conseguiu concluir agora. Tente de novo em instantes.";
  return "Não foi possível concluir a ação.";
}

/** Mensagem segura para mostrar ao usuário a partir de qualquer erro. */
export function errorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.name === "AbortError") return "A requisição foi cancelada.";
  return "Algo deu errado. Tente de novo.";
}
