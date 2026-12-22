import { useEffect, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';

const W = 124;
const H = 110;
const LIGHT_INTERVAL_MS = 620;

interface Room {
    id: string;
    name: string;
    record: string;
    x: number;
    y: number;
    interior: ReactNode;
}

/* Interiores desenhados em um quadro de 124 x 110, com o piso em y = 98 */
const ROOMS: Room[] = [
    {
        id: 'diario', name: 'Diário', record: 'Relatório de turno registrado.', x: 114, y: 408,
        interior: (
            <>
                <circle cx="96" cy="28" r="13" fill="#fff" /><path d="M96 20v8l6 4" stroke="#8a4a10" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                <rect x="16" y="66" width="74" height="7" rx="2" fill="#a85a1a" /><path d="M23 73v25M83 73v25" stroke="#8a4a10" strokeWidth="5" />
                <path d="M34 66l4-20h30l4 20z" fill="#fff" /><path d="M43 53h20M42 59h22" stroke="#1553ad" strokeWidth="2.5" />
            </>
        ),
    },
    {
        id: 'psicologia', name: 'Psicologia', record: 'Evolução do atendimento salva no prontuário.', x: 114, y: 262,
        interior: (
            <>
                <path d="M62 0v20" stroke="#8a4a10" strokeWidth="2" /><path d="M48 34l6-14h16l6 14z" fill="#e2632a" />
                <path d="M12 98V62q0-9 9-9h10q8 0 8 9v14h12v22z" fill="#1f6fd0" /><path d="M31 76h20v22H31z" fill="#1553ad" />
                <path d="M112 98V62q0-9-9-9H93q-8 0-8 9v14H73v22z" fill="#2f8a57" /><path d="M93 76H73v22h20z" fill="#21683f" />
            </>
        ),
    },
    {
        id: 'social', name: 'Serviço social', record: 'Visita familiar registrada com parecer.', x: 258, y: 262,
        interior: (
            <>
                <rect x="14" y="14" width="44" height="32" rx="2" fill="#fff" /><circle cx="28" cy="27" r="5" fill="#e2632a" /><circle cx="43" cy="27" r="5" fill="#1f6fd0" /><path d="M20 42q8-12 16 0q7-12 15 0z" fill="#2f8a57" />
                <rect x="20" y="68" width="88" height="7" rx="2" fill="#a85a1a" /><path d="M28 75v23M100 75v23" stroke="#8a4a10" strokeWidth="5" />
                <path d="M70 68V48h12l4 5h14v15z" fill="#1f6fd0" /><path d="M36 63h26v5H36z" fill="#fff" />
            </>
        ),
    },
    {
        id: 'pedagogia', name: 'Pedagogia', record: 'Notas do bimestre lançadas.', x: 402, y: 262,
        interior: (
            <>
                <rect x="12" y="12" width="60" height="40" rx="2" fill="#21683f" /><path d="M21 25h24M21 34h36M21 43h16" stroke="#d6f0df" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M84 12h30v86H84z" fill="#a85a1a" /><path d="M88 17h22v20H88zM88 43h22v20H88zM88 69h22v24H88z" fill="#7a3f0c" />
                <path d="M89 20h5v17h-5zM101 45h6v18h-6zM90 73h5v20h-5z" fill="#1f6fd0" /><path d="M95 23h5v14h-5zM89 48h5v15h-5zM102 72h6v21h-6z" fill="#e2632a" />
                <rect x="16" y="74" width="54" height="6" rx="2" fill="#8a4a10" /><path d="M23 80v18M63 80v18" stroke="#7a3f0c" strokeWidth="4" /><circle cx="44" cy="68" r="6" fill="#d63d2e" />
            </>
        ),
    },
    {
        id: 'estoque', name: 'Estoque', record: 'Item abaixo do mínimo sinalizado.', x: 402, y: 408,
        interior: (
            <>
                <path d="M10 42h104M10 78h104" stroke="#8a4a10" strokeWidth="5" />
                <rect x="18" y="20" width="16" height="19" rx="3" fill="#d63d2e" /><rect x="40" y="14" width="18" height="25" rx="3" fill="#1f6fd0" /><rect x="64" y="22" width="15" height="17" rx="3" fill="#2f8a57" />
                <path d="M20 75V56h24v19zM80 75V52h24v23z" fill="#c9762b" /><path d="M29 56h6v8h-6zM89 52h6v9h-6z" fill="#fff" /><rect x="52" y="54" width="18" height="21" rx="3" fill="#fff" />
            </>
        ),
    },
];

export function HouseScene() {
    const reducedMotion = useReducedMotion();
    const [step, setStep] = useState(0);
    const [picked, setPicked] = useState<number | null>(null);

    // As luzes acendem uma vez e ficam acesas. Escolher uma janela encerra a sequência.
    const finished = reducedMotion || picked !== null || step >= ROOMS.length;
    const litCount = finished ? ROOMS.length : step;
    const current = picked ?? Math.max(0, litCount - 1);

    useEffect(() => {
        if (finished) return;
        const timer = setTimeout(() => setStep(step + 1), step === 0 ? 900 : LIGHT_INTERVAL_MS);
        return () => clearTimeout(timer);
    }, [finished, step]);

    const room = ROOMS[current];

    return (
        <div className="relative w-full max-w-[600px] mx-auto">
            <svg viewBox="0 0 640 560" className="block w-full h-auto overflow-visible" aria-hidden="true">
                <defs>
                    <clipPath id="casa-janela"><rect width={W} height={H} rx="6" /></clipPath>
                    <linearGradient id="casa-luz" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffe08a" /><stop offset="1" stopColor="#ffbe55" /></linearGradient>
                    <linearGradient id="casa-sol" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffe08a" /><stop offset="1" stopColor="#ff9d3f" /></linearGradient>
                </defs>

                <m.circle cx="545" cy="170" r="72" fill="url(#casa-sol)" initial={{ y: -90 }} animate={{ y: 0 }} transition={{ duration: 3.6, ease: 'easeOut' }} />

                {/* Árvores */}
                <path d="M34 560V440" stroke="#5f3a1c" strokeWidth="14" /><path d="M-40 420a74 80 0 0 1 148 0a74 66 0 0 1-148 0z" fill="#2f8a57" /><path d="M48 343a74 80 0 0 1 60 77a74 66 0 0 1-100 62q70-40 40-139z" fill="#21683f" />
                <path d="M612 560V470" stroke="#5f3a1c" strokeWidth="12" /><path d="M556 452a56 62 0 0 1 112 0a56 50 0 0 1-112 0z" fill="#2f8a57" /><path d="M622 392a56 62 0 0 1 46 60a56 50 0 0 1-76 47q54-30 30-107z" fill="#21683f" />

                {/* Casa */}
                <path d="M430 70h42v90h-42z" fill="#b34a1e" /><path d="M456 70h16v90h-16z" fill="#8d3512" /><path d="M424 60h54v14h-54z" fill="#fff" />
                <path d="M90 230h460v330H90z" fill="#f4f8fd" /><path d="M320 70l238 172H82z" fill="#f4f8fd" />
                <path d="M538 230h12v330h-12z" fill="#c3d5ea" /><path d="M90 230h460v18H90z" fill="#c3d5ea" />
                <path d="M320 34L36 238l24 26L320 78l260 186 24-26z" fill="#2f86e4" /><path d="M320 34l284 204-24 26L320 78z" fill="#0d3f86" />
                <path d="M320 214c-46-30-40-66-18-66 10 0 16 8 18 14 2-6 8-14 18-14 22 0 28 36-18 66z" fill="#f7891f" /><path d="M320 214c46-30 40-66 18-66 12 18 6 44-18 66z" fill="#d96a0b" />
                <path d="M90 388h460v8H90z" fill="#dbe6f3" />

                {/* Porta */}
                <path d="M264 560V446q0-46 56-46t56 46v114z" fill="#fff" /><path d="M274 560V448q0-38 46-38t46 38v112z" fill="#f7891f" /><path d="M320 410q46 0 46 38v112h-46z" fill="#d96a0b" />
                <path d="M288 470V450q2-20 26-24v44zM326 470v-44q24 4 26 24v20z" fill="#ffe08a" /><circle cx="354" cy="500" r="5" fill="#fff" />
                <path d="M252 548h136v12H252z" fill="#c3d5ea" />

                {ROOMS.map((r, i) => (
                    <g key={r.id} transform={`translate(${r.x} ${r.y})`}>
                        <rect x="-7" y="-7" width={W + 14} height={H + 14} rx="10" fill={finished && i === current ? '#f7891f' : '#fff'} />
                        <g clipPath="url(#casa-janela)">
                            <rect width={W} height={H} fill="#234a7d" /><path d="M0 70L70 0h30L0 100z" fill="#2f5c96" />
                            <m.g initial={false} animate={{ opacity: i < litCount ? 1 : 0 }} transition={{ duration: 0.5 }}>
                                <rect width={W} height={H} fill="url(#casa-luz)" /><path d="M0 98h124v12H0z" fill="#e0922f" />
                                {r.interior}
                            </m.g>
                        </g>
                        <path d={`M-12 ${H + 3}h${W + 24}v9H-12z`} fill="#c3d5ea" />
                    </g>
                ))}
            </svg>

            {ROOMS.map((r, i) => (
                <button
                    key={r.id}
                    type="button"
                    aria-label={`${r.name}: ${r.record}`}
                    aria-pressed={finished && i === current}
                    onClick={() => setPicked(i)}
                    onMouseEnter={() => { if (finished) setPicked(i); }}
                    className="absolute rounded-lg focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-[#10233f]"
                    style={{ left: `${r.x / 6.4}%`, top: `${r.y / 5.6}%`, width: `${W / 6.4}%`, height: `${H / 5.6}%` }}
                />
            ))}

            {/* Registro da janela em destaque */}
            <div className="absolute left-1/2 bottom-0 z-10 w-[min(330px,92%)] -translate-x-1/2 translate-y-[88%] sm:translate-y-[62%] rounded-2xl bg-white text-[#10233f] p-4 shadow-[0_14px_30px_rgba(16,35,63,.28)]">
                <m.div
                    key={room.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: litCount > 0 ? 1 : 0, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="min-h-[50px]"
                >
                    <p className="text-[17px] font-extrabold">{room.name}</p>
                    <p className="text-[15px] leading-snug text-[#42536b]">{room.record}</p>
                </m.div>
                <div className="mt-3 flex gap-1.5" aria-hidden="true">
                    {ROOMS.map((r, i) => (
                        <span key={r.id} className={clsx('h-1.5 flex-1 rounded-full', i < litCount ? (i === current ? 'bg-[#f7891f]' : 'bg-[#1553ad]') : 'bg-[#dfe6ef]')} />
                    ))}
                </div>
            </div>
        </div>
    );
}
