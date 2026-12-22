import { BookOpen, Brain, CalendarDays, GraduationCap, HandHeart, Package, Wallet, Wrench } from 'lucide-react';
import { Reveal } from './Reveal';

const TEAMS = [
    { icon: BookOpen, name: 'Diário', items: ['Ocorrências individuais', 'Relatório de turno', 'Reparações educativas'] },
    { icon: HandHeart, name: 'Serviço social', items: ['Visitas familiares', 'Audiências judiciais', 'Processos de adoção'] },
    { icon: Brain, name: 'Psicologia', items: ['Agendamento de sessões', 'Registro de evolução', 'Histórico por acolhido'] },
    { icon: GraduationCap, name: 'Pedagogia', items: ['Notas e pareceres', 'Atas de reunião', 'Atividades extras'] },
    { icon: CalendarDays, name: 'Agenda', items: ['Consultas e vacinas', 'Escola e audiências', 'Relato após o evento'] },
    { icon: Package, name: 'Estoque', items: ['Entradas e saídas', 'Alerta de quantidade mínima', 'Pedidos de reposição'] },
    { icon: Wallet, name: 'Financeiro', items: ['Receitas e doações', 'Despesas', 'Campanhas e vaquinhas'] },
    { icon: Wrench, name: 'Operacional', items: ['Ordens de serviço', 'Manutenção da casa', 'Acompanhamento do andamento'] },
];

export function TeamsSection() {
    return (
        <section id="equipes" className="bg-[#ffe6c7] py-20 lg:py-28 scroll-mt-[72px]">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
                <Reveal>
                    <h2 className="font-heading font-bold text-[34px] sm:text-[44px] leading-[1.08] max-w-[18ch] text-balance">Cada equipe tem o seu espaço</h2>
                    <p className="mt-4 text-[17px] leading-relaxed text-[#4a3a26] max-w-[56ch]">
                        As telas seguem o trabalho de cada área, e o que diz respeito a um acolhido se encontra no prontuário dele.
                    </p>
                </Reveal>
                <ul className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-x-5 sm:gap-x-8 gap-y-10 lg:gap-y-12">
                    {TEAMS.map(({ icon: Icon, name, items }, i) => (
                        <li key={name}>
                            <Reveal delay={(i % 4) * 0.07} className="border-t-2 border-[#10233f] pt-5">
                                <Icon aria-hidden className="size-8 text-[#1553ad]" strokeWidth={2} />
                                <h3 className="mt-3 text-[18px] sm:text-[21px] font-extrabold">{name}</h3>
                                <ul className="mt-2 space-y-1.5 text-[15px] sm:text-[16px] leading-snug text-[#4a3a26]">
                                    {items.map(text => <li key={text}>{text}</li>)}
                                </ul>
                            </Reveal>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
