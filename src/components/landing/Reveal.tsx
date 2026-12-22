import type { ReactNode } from 'react';
import * as m from 'motion/react-m';

interface RevealProps {
    children: ReactNode;
    className?: string;
    delay?: number;
}

/** Entrada suave, uma única vez. O deslocamento é removido sob "reduzir movimento" (MotionConfig). */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
    return (
        <m.div
            className={className}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
        >
            {children}
        </m.div>
    );
}
