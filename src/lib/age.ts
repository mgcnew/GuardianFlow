/** Idade em anos completos a partir da data de nascimento. */
export function calculateAge(dateOfBirth: string): number {
    const elapsed = new Date(Date.now() - new Date(dateOfBirth).getTime());
    return Math.abs(elapsed.getUTCFullYear() - 1970);
}
