import * as m from 'motion/react-m';
import { Check } from 'lucide-react';
import { Reveal } from './Reveal';

const PARTS = [
    { title: '1. Identificação do acolhido', lines: [92, 64] },
    { title: '2. Dados do acolhimento', lines: [84, 72] },
    { title: '3. Situação jurídica', lines: [78, 90] },
    { title: '4. Saúde e educação', lines: [88, 58] },
    { title: '5. Parecer técnico', lines: [] },
];

const POINTS = [
    'Usa os dados que a equipe já registrou no prontuário',
    'Guarda avaliação técnica e metas de cada acolhido',
    'Sai no formato de impressão, com os dados da instituição',
];

export function PiaSection() {
    return (
        <section id="pia" className="bg-white py-20 lg:py-28 scroll-mt-[72px]">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                <Reveal>
                    <h2 className="font-heading font-bold text-[34px] sm:text-[44px] leading-[1.08] text-balance">O PIA parte do que já está registrado</h2>
                    <p className="mt-4 text-[17px] leading-relaxed text-[#42536b] max-w-[52ch]">
                        O Plano Individual de Atendimento deixa de começar em uma folha em branco. A equipe técnica registra a avaliação e as metas, e imprime o documento com espaço para o parecer.
                    </p>
                    <ul className="mt-7 space-y-4">
                        {POINTS.map(point => (
                            <li key={point} className="flex gap-3 text-[17px] font-semibold leading-snug">
                                <Check aria-hidden className="size-6 shrink-0 text-[#2f7a50]" strokeWidth={3} />
                                {point}
                            </li>
                        ))}
                    </ul>
                </Reveal>

                <div className="bg-[#bfe0cb] rounded-[28px] px-5 pt-8 sm:px-12 sm:pt-12 overflow-hidden" role="img" aria-label="Ilustração de um PIA impresso, com identificação, dados do acolhimento, situação jurídica, saúde e educação e parecer técnico">
                    <m.div
                        className="bg-white rounded-t-md px-6 pt-7 pb-10 sm:px-9 sm:pt-9 shadow-[0_18px_40px_rgba(16,60,35,.25)]"
                        initial={{ y: 80 }}
                        whileInView={{ y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <p className="text-center text-[17px] sm:text-[19px] font-extrabold leading-tight pb-4 border-b-2 border-[#10233f]">Plano Individual de Atendimento</p>
                        {PARTS.map((part, i) => (
                            <div key={part.title} className="mt-5">
                                <p className="text-[14px] font-bold">{part.title}</p>
                                {part.lines.map((width, j) => (
                                    <m.div
                                        key={j}
                                        className="mt-2 h-2 rounded-full bg-[#cfd9e6] origin-left"
                                        style={{ width: `${width}%` }}
                                        initial={{ scaleX: 0 }}
                                        whileInView={{ scaleX: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.5, delay: 0.2 + i * 0.12 + j * 0.08, ease: 'easeOut' }}
                                    />
                                ))}
                            </div>
                        ))}
                        <div className="mt-2 h-20 rounded border-2 border-[#cfd9e6]" />
                    </m.div>
                </div>
            </div>
        </section>
    );
}
