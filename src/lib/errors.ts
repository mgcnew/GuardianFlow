/** Extrai a mensagem de um erro capturado; os erros do Supabase podem ser objetos simples, não `Error`. */
export function getErrorMessage(error: unknown): string {
    if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string') {
        return error.message;
    }
    return typeof error === 'string' ? error : '';
}
