import { addDays, format } from 'date-fns';

/*
 * Datas no fuso do usuário. `toISOString()` devolve UTC: no horário de Brasília,
 * depois das 21h ela já traz o dia seguinte.
 */

/** yyyy-MM-dd, para colunas `date` e <input type="date"> */
export function localDate(date = new Date()): string {
    return format(date, 'yyyy-MM-dd');
}

/** yyyy-MM-ddTHH:mm, para <input type="datetime-local"> */
export function localDateTime(date = new Date()): string {
    return format(date, "yyyy-MM-dd'T'HH:mm");
}

/** Início (incluso) e fim (excluso) de um dia local, para filtrar colunas `timestamptz` */
export function localDayRange(day: string): { start: string; end: string } {
    const start = new Date(`${day}T00:00:00`);
    return { start: start.toISOString(), end: addDays(start, 1).toISOString() };
}
