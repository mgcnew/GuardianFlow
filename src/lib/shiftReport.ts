import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export type Shift = 'morning' | 'afternoon' | 'night';

/** Resposta do educador sobre a notificação às autoridades. Vazio = não respondeu. */
export type EscapeNotification = '' | 'yes' | 'no';

export interface ShiftReportData {
    shift: Shift;
    summary: string;
    staff_present: string;
    hasOccurrences: boolean;
    occurrencesDetail: string;
    hasEscapes: boolean;
    escapesDetail: string;
    escapeNotification: EscapeNotification;
    escapeNotificationDetail: string;
    hasConflicts: boolean;
    conflictsDetail: string;
    hasMaintenance: boolean;
    maintenanceDetail: string;
    hasChildrenInvolved: boolean;
    involvedChildrenIds: string[];
    nextShiftNotes: string;
}

interface ShiftReportContext {
    institution?: string | null;
    authorName?: string | null;
    childrenNames: string[];
    date: Date;
}

const SHIFT_LABELS: Record<Shift, string> = { morning: 'MANHÃ', afternoon: 'TARDE', night: 'NOITE' };

const orMissing = (text: string, missing = 'detalhes não informados') => text.trim() || missing;

export function describeEscapeNotification(data: ShiftReportData): string {
    if (data.escapeNotification === 'yes') {
        return `Autoridades notificadas: sim (${orMissing(data.escapeNotificationDetail, 'quem e quando não informado')})`;
    }
    return `Autoridades notificadas: ${data.escapeNotification === 'no' ? 'não' : 'não informado'}`;
}

/**
 * Monta o relatório formal. É um documento de abrigo: só pode conter o que foi
 * preenchido. O que faltar aparece como "não informado", nunca como fato presumido.
 */
export function buildShiftReport(data: ShiftReportData, context: ShiftReportContext): string {
    const incidents = [
        data.hasOccurrences && `• OCORRÊNCIAS GERAIS: ${orMissing(data.occurrencesDetail)}`,
        data.hasEscapes && `• EVASÃO: ${orMissing(data.escapesDetail)}\n  ${describeEscapeNotification(data)}`,
        data.hasConflicts && `• CONFLITOS: ${orMissing(data.conflictsDetail)}`,
        data.hasMaintenance && `• MANUTENÇÃO: ${orMissing(data.maintenanceDetail)}`,
    ].filter(Boolean);

    if (data.hasChildrenInvolved && context.childrenNames.length > 0) {
        incidents.push(`• ACOLHIDOS ENVOLVIDOS: ${context.childrenNames.join(', ')}`);
    }

    const header = [
        'RELATÓRIO DE TRANSIÇÃO DE TURNO',
        `INSTITUIÇÃO: ${context.institution || 'Não informada'}`,
        `DATA: ${format(context.date, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })} | PERÍODO: ${SHIFT_LABELS[data.shift]}`,
        `EQUIPE NO PLANTÃO: ${orMissing(data.staff_present, 'Não informada')}`,
    ].join('\n');

    return [
        header,
        `I. RESUMO DO PLANTÃO\n${data.summary.trim()}`,
        `II. INTERCORRÊNCIAS\n${incidents.length > 0 ? incidents.join('\n') : 'Nenhuma intercorrência foi informada neste relatório.'}`,
        `III. ORIENTAÇÕES PARA O PRÓXIMO TURNO\n${orMissing(data.nextShiftNotes, 'Nenhuma orientação foi informada.')}`,
        `__________________________________________\n${context.authorName || 'Nome não informado'}`,
    ].join('\n\n');
}
