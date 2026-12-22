import { Navigate } from 'react-router-dom';
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { LandingHeader } from '../components/landing/LandingHeader';
import { Hero } from '../components/landing/Hero';
import { DaySection } from '../components/landing/DaySection';
import { TeamsSection } from '../components/landing/TeamsSection';
import { PiaSection } from '../components/landing/PiaSection';
import { PrivacySection } from '../components/landing/PrivacySection';
import { FaqSection } from '../components/landing/FaqSection';
import { ClosingSection, LandingFooter } from '../components/landing/ClosingSection';

export function LandingPage() {
    const { user, loading } = useAuth();

    if (!loading && user) return <Navigate to="/dashboard" replace />;

    return (
        <LazyMotion features={domAnimation} strict>
            <MotionConfig reducedMotion="user">
                {/* overflow-x-clip preserva o position: sticky do cabeçalho */}
                <div className="landing min-h-screen overflow-x-clip bg-white text-[#10233f] font-body">
                    <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:z-[60] focus:top-3 focus:left-3 focus:px-4 focus:py-3 focus:rounded-lg focus:bg-white focus:font-bold">
                        Pular para o conteúdo
                    </a>
                    <LandingHeader />
                    <main id="conteudo">
                        <Hero />
                        <DaySection />
                        <TeamsSection />
                        <PiaSection />
                        <PrivacySection />
                        <FaqSection />
                        <ClosingSection />
                    </main>
                    <LandingFooter />
                </div>
            </MotionConfig>
        </LazyMotion>
    );
}
