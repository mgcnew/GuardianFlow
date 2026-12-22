import { Plus } from 'lucide-react';
import { Reveal } from './Reveal';

const QUESTIONS = [
    { q: 'Como funciona a demonstração?', a: 'Você preenche um formulário curto e a nossa equipe envia o acesso por e-mail. A conta de demonstração abre uma unidade com dados fictícios e vale por 7 dias a partir do primeiro acesso.' },
    { q: 'Preciso instalar algum programa?', a: 'Não. O Guardião Amigo abre no navegador do computador, do tablet ou do celular.' },
    { q: 'Os educadores veem os registros da psicologia?', a: 'Isso é decisão da gestão. As permissões são definidas por função e por área, e podem ser alteradas nas configurações da unidade.' },
    { q: 'Dá para saber quem alterou um registro?', a: 'O histórico de ações guarda quem cadastrou ou alterou acolhidos, medicações, estoque e finanças, entre outros registros, com data e hora.' },
];

export function FaqSection() {
    return (
        <section id="perguntas" className="bg-white py-20 lg:py-28 scroll-mt-[72px]">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-20">
                <Reveal>
                    <h2 className="font-heading font-bold text-[34px] sm:text-[44px] leading-[1.08] text-balance">Perguntas de quem está conhecendo</h2>
                </Reveal>
                <div className="border-t-2 border-[#10233f]">
                    {QUESTIONS.map(({ q, a }) => (
                        <details key={q} className="group border-b border-[#cfd9e6]">
                            <summary className="flex items-center justify-between gap-6 py-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden text-[18px] font-extrabold">
                                {q}
                                <Plus aria-hidden className="size-6 shrink-0 text-[#1553ad] transition-transform motion-reduce:transition-none group-open:rotate-45" />
                            </summary>
                            <p className="pb-6 text-[17px] leading-relaxed text-[#42536b] max-w-[62ch]">{a}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}
