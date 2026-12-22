import { useState } from 'react';
import clsx from 'clsx';
import { Eye, Lock, PencilLine } from 'lucide-react';
import * as m from 'motion/react-m';
import { Reveal } from './Reveal';

type Access = 'edit' | 'view' | 'none';

const ACCESS = {
    edit: { label: 'Vê e registra', icon: PencilLine, style: 'text-[#1d6540]' },
    view: { label: 'Só consulta', icon: Eye, style: 'text-[#1553ad]' },
    none: { label: 'Sem acesso', icon: Lock, style: 'text-[#5a6a80]' },
};

const AREAS = ['Acolhidos', 'Diário de turno', 'Psicologia', 'Serviço social', 'Estoque', 'Financeiro'];

const ROLES: { name: string; access: Access[] }[] = [
    { name: 'Educador(a)', access: ['view', 'edit', 'none', 'none', 'view', 'none'] },
    { name: 'Equipe técnica', access: ['edit', 'view', 'edit', 'edit', 'none', 'none'] },
    { name: 'Gestor(a)', access: ['edit', 'edit', 'edit', 'edit', 'edit', 'edit'] },
];

const FACTS = [
    { title: 'Permissões por função', text: 'A gestão tem acesso completo e define o que as demais funções veem em cada área.' },
    { title: 'Histórico de ações', text: 'Cadastros e alterações ficam registrados com autor e horário.' },
    { title: 'Dados por instituição', text: 'O acesso de cada equipe é ligado à instituição em que ela trabalha.' },
];

export function PrivacySection() {
    const [selected, setSelected] = useState(0);
    const role = ROLES[selected];

    return (
        <section id="sigilo" className="bg-[#1553ad] text-white py-20 lg:py-28 scroll-mt-[72px]">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                <div>
                    <Reveal>
                        <h2 className="font-heading font-bold text-[34px] sm:text-[44px] leading-[1.08] text-balance">A história de uma criança não é para todo mundo ver</h2>
                    </Reveal>
                    <dl className="mt-8 space-y-6">
                        {FACTS.map((fact, i) => (
                            <Reveal key={fact.title} delay={i * 0.08}>
                                <dt className="text-[20px] font-extrabold">{fact.title}</dt>
                                <dd className="mt-1 text-[17px] leading-relaxed text-[#e3edfb] max-w-[50ch]">{fact.text}</dd>
                            </Reveal>
                        ))}
                    </dl>
                </div>

                <Reveal className="bg-white text-[#10233f] rounded-[28px] p-5 sm:p-8">
                    <h3 className="text-[19px] font-extrabold">Quem vê o quê</h3>
                    <p className="text-[15px] text-[#42536b]">Exemplo de configuração. Escolha uma função.</p>
                    <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Função">
                        {ROLES.map((r, i) => (
                            <button
                                key={r.name}
                                type="button"
                                aria-pressed={i === selected}
                                onClick={() => setSelected(i)}
                                className={clsx(
                                    'h-11 px-4 rounded-full text-[15px] font-bold border-2',
                                    i === selected ? 'bg-[#10233f] border-[#10233f] text-white' : 'border-[#b9c6d6] hover:border-[#10233f]'
                                )}
                            >
                                {r.name}
                            </button>
                        ))}
                    </div>
                    <ul className="mt-4" aria-live="polite">
                        {AREAS.map((area, i) => {
                            const { label, icon: Icon, style } = ACCESS[role.access[i]];
                            return (
                                <li key={area} className="flex items-center justify-between gap-4 min-h-[52px] border-b border-[#dfe6ef] last:border-0">
                                    <span className="text-[16px] font-semibold">{area}</span>
                                    <m.span
                                        key={role.name}
                                        initial={{ opacity: 0, x: 10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.25, delay: i * 0.03 }}
                                        className={clsx('inline-flex items-center gap-2 text-[15px] font-bold whitespace-nowrap', style)}
                                    >
                                        <Icon aria-hidden className="size-[18px]" /> {label}
                                    </m.span>
                                </li>
                            );
                        })}
                    </ul>
                </Reveal>
            </div>
        </section>
    );
}
