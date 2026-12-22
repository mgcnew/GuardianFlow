import { useRef } from 'react';
import { useReducedMotion, useScroll, useSpring } from 'motion/react';
import * as m from 'motion/react-m';
import { Reveal } from './Reveal';

const DAY = [
    { time: '07:00', who: 'Educadores', title: 'O plantão começa sabendo de tudo', text: 'O relatório do turno anterior traz resumo, ocorrências, conflitos e manutenção. Nada depende de recado.' },
    { time: '09:30', who: 'Saúde', title: 'Medicação dada, dose registrada', text: 'Quem administrou e quando ficam no histórico de ações.' },
    { time: '11:00', who: 'Pedagogia', title: 'Reunião na escola vira ata', text: 'Notas, pareceres e atividades extras formam a evolução escolar.' },
    { time: '14:00', who: 'Equipe técnica', title: 'Visita familiar com registro', text: 'Visitas, atendimentos e audiências ficam ligados ao acolhido, com data e parecer.' },
    { time: '16:30', who: 'Administração', title: 'Estoque e contas em dia', text: 'Itens abaixo do mínimo aparecem no painel, e o pedido de reposição sai dali.' },
];

export function DaySection() {
    const listRef = useRef<HTMLOListElement>(null);
    const reducedMotion = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 70%', 'end 60%'] });
    const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

    return (
        <section id="rotina" className="bg-white py-20 lg:py-28 scroll-mt-[72px]">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-12 lg:gap-20">
                <Reveal className="lg:sticky lg:top-[120px] self-start">
                    <h2 className="font-heading font-bold text-[34px] sm:text-[44px] leading-[1.08] text-balance">Um dia no abrigo, do plantão da manhã ao fim da tarde</h2>
                    <p className="mt-4 text-[17px] leading-relaxed text-[#42536b] max-w-[46ch]">
                        Cada pessoa registra a sua parte na hora em que acontece. No fim do dia, a história de cada acolhido já está escrita.
                    </p>
                    <p className="mt-4 text-[14px] text-[#5a6a80]">Rotina de exemplo.</p>
                </Reveal>

                <ol ref={listRef} className="relative">
                    <span className="absolute left-[9px] top-3 bottom-3 w-1 rounded-full bg-[#dfe6ef]" aria-hidden="true" />
                    <m.span
                        className="absolute left-[9px] top-3 bottom-3 w-1 rounded-full bg-[#f7891f] origin-top"
                        style={{ scaleY: reducedMotion ? 1 : progress }}
                        aria-hidden="true"
                    />
                    {DAY.map(entry => (
                        <li key={entry.time} className="relative pl-12 pb-12 last:pb-0">
                            <span className="absolute left-0 top-2.5 size-[22px] rounded-full bg-white border-[5px] border-[#1553ad]" aria-hidden="true" />
                            <Reveal className="grid sm:grid-cols-[110px_minmax(0,1fr)] gap-x-6">
                                <time dateTime={entry.time} className="font-heading font-bold text-[32px] leading-[1.3] text-[#1553ad] tabular-nums">{entry.time}</time>
                                <div>
                                    <p className="text-[15px] font-bold text-[#a34d00]">{entry.who}</p>
                                    <h3 className="mt-0.5 text-[21px] font-extrabold leading-snug">{entry.title}</h3>
                                    <p className="mt-1.5 text-[16px] leading-relaxed text-[#42536b] max-w-[52ch]">{entry.text}</p>
                                </div>
                            </Reveal>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
