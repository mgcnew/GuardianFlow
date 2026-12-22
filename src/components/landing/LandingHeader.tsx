import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const LINKS = [
    { href: '#rotina', label: 'Um dia no abrigo' },
    { href: '#equipes', label: 'Equipes' },
    { href: '#pia', label: 'PIA' },
    { href: '#sigilo', label: 'Sigilo' },
    { href: '#perguntas', label: 'Perguntas' },
];

export function LandingHeader() {
    const [open, setOpen] = useState(false);

    return (
        <header
            className="sticky top-0 z-50 bg-white border-b border-[#dfe6ef]"
            onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}
        >
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between gap-4">
                <a href="#inicio" className="shrink-0" aria-label="Guardião Amigo, início da página">
                    <img src="/logo.png" alt="" width={100} height={60} className="h-[60px] w-auto" />
                </a>

                <nav aria-label="Principal" className="hidden lg:flex items-center gap-8">
                    {LINKS.map(link => (
                        <a key={link.href} href={link.href} className="py-3 text-[15px] font-semibold text-[#42536b] hover:text-[#1553ad]">
                            {link.label}
                        </a>
                    ))}
                </nav>

                <div className="flex items-center gap-1 sm:gap-3">
                    <Link to="/login" className="inline-flex items-center h-11 px-3 sm:px-4 text-[15px] font-bold text-[#1553ad] hover:underline underline-offset-4">
                        Entrar
                    </Link>
                    <Link to="/request-demo" className="hidden sm:inline-flex items-center h-11 px-5 rounded-full bg-[#1553ad] text-white text-[15px] font-bold hover:bg-[#0f4390]">
                        Solicitar demonstração
                    </Link>
                    <button
                        type="button"
                        className="lg:hidden inline-flex items-center justify-center size-11 text-[#10233f]"
                        aria-expanded={open}
                        aria-controls="menu-landing"
                        aria-label={open ? 'Fechar menu' : 'Abrir menu'}
                        onClick={() => setOpen(!open)}
                    >
                        {open ? <X aria-hidden /> : <Menu aria-hidden />}
                    </button>
                </div>
            </div>

            {open && (
                <nav id="menu-landing" aria-label="Menu" className="lg:hidden absolute inset-x-0 top-full bg-white border-b border-[#dfe6ef] px-4 sm:px-6 pb-4 shadow-lg">
                    {LINKS.map(link => (
                        <a key={link.href} href={link.href} onClick={() => setOpen(false)} className="flex items-center h-12 text-[17px] font-semibold text-[#10233f] border-b border-[#edf1f6]">
                            {link.label}
                        </a>
                    ))}
                    <Link to="/request-demo" className="sm:hidden mt-4 flex items-center justify-center h-12 rounded-full bg-[#1553ad] text-white text-[16px] font-bold">
                        Solicitar demonstração
                    </Link>
                </nav>
            )}
        </header>
    );
}
