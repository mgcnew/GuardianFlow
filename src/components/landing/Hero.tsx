import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion, useScroll, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { HouseScene } from './HouseScene';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };
const item = {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
};
// O título só desliza: fica visível desde a primeira pintura
const title = {
    hidden: { y: 24 },
    show: { y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
};

export function Hero() {
    const ref = useRef<HTMLElement>(null);
    const reducedMotion = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
    const hillsY = useTransform(scrollYProgress, [0, 1], [0, reducedMotion ? 0 : 90]);

    return (
        <section
            id="inicio"
            ref={ref}
            className="relative overflow-hidden text-white pb-[150px]"
            style={{ background: 'linear-gradient(#1553ad 0%, #1d63c4 52%, #6fa3e2 66%, #ffcf98 78%)' }}
        >
            <m.svg style={{ y: hillsY }} viewBox="0 0 1440 320" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 w-full h-[260px]" aria-hidden="true">
                <path d="M0 150Q220 40 480 130T960 110t480 30v180H0z" fill="#7fb4a0" />
                <path d="M0 220Q300 110 640 190t800-20v150H0z" fill="#4b9a72" />
            </m.svg>
            <div className="absolute inset-x-0 bottom-0 h-[152px] bg-[#2f7a50]" aria-hidden="true" />

            <div className="relative max-w-[1240px] mx-auto px-4 sm:px-6 pt-10 sm:pt-14 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] gap-10 lg:gap-12">
                <m.div variants={container} initial="hidden" animate="show" className="lg:pt-10 max-w-[560px]">
                    <m.h1 variants={title} className="font-heading font-bold text-[40px] sm:text-[52px] lg:text-[60px] leading-[1.05] text-balance">
                        O dia a dia do abrigo em um só lugar
                    </m.h1>
                    <m.p variants={item} className="mt-5 text-[17px] sm:text-[19px] leading-relaxed text-[#eaf2fd] max-w-[48ch]">
                        Prontuário de cada acolhido, diário dos educadores, acompanhamento técnico, estoque e finanças. Toda a equipe trabalha com a mesma informação.
                    </m.p>
                    <m.div variants={item} className="mt-8 flex flex-col sm:flex-row gap-3">
                        <Link to="/request-demo" className="inline-flex items-center justify-center h-14 px-7 rounded-full bg-[#ff9a35] text-[#10233f] text-[17px] font-extrabold hover:bg-[#ffae5c]">
                            Solicitar demonstração
                        </Link>
                        <a href="#rotina" className="inline-flex items-center justify-center h-14 px-7 rounded-full border-2 border-white text-[17px] font-bold hover:bg-white hover:text-[#1553ad]">
                            Ver um dia no abrigo
                        </a>
                    </m.div>
                    <m.p variants={item} className="mt-4 text-[15px] text-[#eaf2fd]">
                        7 dias de teste em uma unidade com dados fictícios.
                    </m.p>
                </m.div>

                <HouseScene />
            </div>
        </section>
    );
}
