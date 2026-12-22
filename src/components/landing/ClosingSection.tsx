import { Link } from 'react-router-dom';
import { Reveal } from './Reveal';

export function ClosingSection() {
    return (
        <section className="bg-[#ff9a35] py-20 lg:py-24">
            <Reveal className="max-w-[1240px] mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                <div>
                    <h2 className="font-heading font-bold text-[36px] sm:text-[48px] leading-[1.05] max-w-[17ch] text-balance">Veja como ficaria na sua unidade</h2>
                    <p className="mt-4 text-[18px] leading-relaxed max-w-[48ch]">Explore todos os módulos por 7 dias, com dados fictícios e sem compromisso.</p>
                </div>
                <Link to="/request-demo" className="inline-flex items-center justify-center h-14 px-8 rounded-full bg-[#10233f] text-white text-[17px] font-extrabold hover:bg-[#1c3a66] shrink-0">
                    Solicitar demonstração
                </Link>
            </Reveal>
        </section>
    );
}

export function LandingFooter() {
    return (
        <footer className="bg-[#0d2f63] text-white py-12">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div className="flex items-center gap-5">
                    <span className="bg-white rounded-2xl px-3 py-2 shrink-0">
                        <img src="/logo.png" alt="Guardião Amigo" width={100} height={60} loading="lazy" className="h-[60px] w-auto" />
                    </span>
                    <p className="text-[15px] text-[#d5e3f7]">© {new Date().getFullYear()} Guardião Amigo<br />Gestão de acolhimento institucional</p>
                </div>
                <nav aria-label="Rodapé" className="flex flex-wrap gap-x-7 text-[16px] font-semibold">
                    <a href="#equipes" className="py-2.5 hover:underline underline-offset-4">Equipes</a>
                    <a href="#sigilo" className="py-2.5 hover:underline underline-offset-4">Sigilo</a>
                    <a href="#perguntas" className="py-2.5 hover:underline underline-offset-4">Perguntas</a>
                    <Link to="/request-demo" className="py-2.5 hover:underline underline-offset-4">Demonstração</Link>
                    <Link to="/login" className="py-2.5 hover:underline underline-offset-4">Entrar</Link>
                </nav>
            </div>
        </footer>
    );
}
