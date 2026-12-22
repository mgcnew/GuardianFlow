import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { StatCard } from '../components/dashboard/StatCard';
import { ActivityFeed } from '../components/dashboard/ActivityFeed';
import { StaffList, AgendaWidget } from '../components/dashboard/Widgets';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { createPortal } from 'react-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import clsx from 'clsx';
import { ActiveReparations } from '../components/dashboard/ActiveReparations';
import type { ActiveMedication, Child } from '../types/models';

export function Dashboard() {
    const { user, profile, signOut } = useAuth();
    const [showMedSummary, setShowMedSummary] = useState(false);
    const [showJudicialSummary, setShowJudicialSummary] = useState(false);
    const [medToConfirm, setMedToConfirm] = useState<ActiveMedication | null>(null);

    const { data: dashboardData, isLoading, isError, error } = useQuery({
        queryKey: ['dashboardData', user?.id, profile?.organization_id],
        queryFn: async () => {
            if (!user || !profile?.organization_id) {
                console.log('[Dashboard] Skipping fetch: awaiting profile/org', {
                    user: !!user,
                    profile: !!profile,
                    orgId: profile?.organization_id
                });
                return null;
            }

            console.log('QueryFn: Starting fetch for org:', profile.organization_id);

            try {
                // Run all queries in parallel for vastly improved performance waterfall
                const [
                    { data: children, error: cErr },
                    { data: meds, error: mErr },
                    { data: logs, error: lErr },
                    { data: profiles, error: pErr },
                    { data: orgData }
                ] = await Promise.all([
                    // Fetch children
                    supabase.from('children')
                        .select('id, full_name, status, judicial_process')
                        .eq('organization_id', profile.organization_id),
                    // Fetch all active medications
                    supabase.from('medications')
                        .select('*, children(full_name)')
                        .eq('organization_id', profile.organization_id),
                    // Fetch logs (Activity feed)
                    supabase.from('logs')
                        .select('*, children(full_name), profiles(full_name)')
                        .eq('organization_id', profile.organization_id)
                        .order('created_at', { ascending: false })
                        .limit(5),
                    // Fetch staff
                    supabase.from('profiles')
                        .select('*')
                        .eq('organization_id', profile.organization_id)
                        .limit(5),
                    // Fetch organization details (for capacity etc)
                    supabase.from('organizations')
                        .select('*')
                        .eq('id', profile.organization_id)
                        .single()
                ]);

                if (cErr) throw cErr;
                if (mErr) throw mErr;
                if (lErr) throw lErr;
                if (pErr) throw pErr;

                const activeMeds = meds?.filter(m => !m.end_date || new Date(m.end_date) >= new Date())
                    .map(m => ({
                        ...m,
                        next_dose: m.last_administration && m.frequency_interval
                            ? new Date(new Date(m.last_administration).getTime() + (m.frequency_interval * 60 * 60 * 1000))
                            : null
                    }))
                    .sort((a, b) => {
                        if (!a.next_dose) return 1;
                        if (!b.next_dose) return -1;
                        return a.next_dose.getTime() - b.next_dose.getTime();
                    }) || [];
                const judicialOrders = children?.filter(c => c.judicial_process && c.judicial_process.trim() !== '') || [];

                return {
                    stats: {
                        totalChildren: children?.length || 0,
                        activeChildren: children?.filter(c => c.status === 'active').length || 0,
                        urgentChildren: children?.filter(c => c.status === 'urgent').length || 0,
                        judicialCount: judicialOrders.length,
                        medsCount: activeMeds.length,
                        capacity: orgData?.capacity || 16
                    },
                    activeMeds,
                    judicialOrders,
                    logs: logs || [],
                    staff: profiles || []
                };
            } catch (err) {
                console.error('Dashboard Fetch Error:', err);
                throw err;
            }
        },
        enabled: !!user,
        retry: false,
        staleTime: 1000 * 60,
    });

    const isProfileLoading = !profile && !!user;

    const queryClient = useQueryClient();

    const registerDoseMutation = useMutation({
        mutationFn: async (id: string) => {
            const { error } = await supabase
                .from('medications')
                .update({ last_administration: new Date().toISOString() })
                .eq('id', id);
            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['dashboardData'] });
        },
    });

    if (isLoading || isProfileLoading) {
        return (
            <div className="space-y-4 sm:space-y-6 w-full animate-pulse">
                {/* Greeting Skeleton */}
                <div className="flex items-end justify-between">
                    <div className="space-y-1.5">
                        <div className="h-2.5 w-16 bg-gray-200 dark:bg-gray-700/50 rounded-full" />
                        <div className="h-7 w-32 bg-gray-200 dark:bg-gray-700/50 rounded-lg" />
                    </div>
                    <div className="h-7 w-36 bg-gray-100 dark:bg-gray-800 rounded-xl hidden sm:block" />
                </div>
                {/* Stats Skeleton */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-[140px] bg-white/50 dark:bg-surface-dark/50 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col justify-between p-5">
                            <div className="w-12 h-12 rounded-2xl bg-gray-200 dark:bg-gray-700/50" />
                            <div>
                                <div className="w-1/3 h-8 bg-gray-200 dark:bg-gray-700/50 rounded-lg mb-1.5" />
                                <div className="w-1/2 h-2.5 bg-gray-100 dark:bg-gray-800 rounded-full" />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Main Content Skeleton */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                    <div className="lg:col-span-2 h-[450px] bg-white/50 dark:bg-surface-dark/50 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm"></div>
                    <div className="flex flex-col gap-6">
                        <div className="h-[200px] bg-white/50 dark:bg-surface-dark/50 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm"></div>
                        <div className="h-[200px] bg-white/50 dark:bg-surface-dark/50 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm"></div>
                    </div>
                </div>
            </div>
        );
    }

    // Handle case where profile exists but organization is not set
    if (profile && !profile.organization_id) {
        return (
            <div className="flex flex-col items-center justify-center py-24 text-center px-6">
                <div className="size-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                    <span className="material-symbols-outlined text-4xl text-primary">analytics</span>
                </div>
                <h3 className="text-xl font-bold text-text-main dark:text-white mb-2">Bem-vindo ao Guardião Amigo!</h3>
                <p className="text-text-secondary dark:text-gray-400 max-w-md mb-8">
                    Sua conta ainda não está vinculada a uma unidade de acolhimento.
                    Entre em contato com o administrador ou aguarde o convite.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                    <button
                        onClick={() => window.location.reload()}
                        className="px-6 py-2.5 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all"
                    >
                        Verificar novamente
                    </button>
                    <button
                        onClick={() => signOut()}
                        className="px-6 py-2.5 bg-gray-100 dark:bg-gray-800 text-text-main dark:text-white rounded-xl font-bold hover:bg-gray-200 transition-all"
                    >
                        Sair
                    </button>
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="p-8 bg-white dark:bg-surface-dark rounded-2xl border border-red-100 dark:border-red-900/30 text-center shadow-sm">
                <span className="material-symbols-outlined text-red-500 text-5xl mb-4">warning</span>
                <h3 className="text-xl font-bold text-text-main dark:text-white mb-2">Ops! Algo deu errado</h3>
                <p className="text-text-secondary dark:text-gray-400 mb-6 max-w-md mx-auto">
                    Não conseguimos carregar os dados do seu dashboard. Verifique sua conexão ou se as tabelas foram criadas no Supabase.
                </p>
                <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg mb-6 text-xs text-red-700 dark:text-red-300 font-mono break-all">
                    {error?.message || 'Erro desconhecido'}
                </div>
                <button
                    onClick={() => window.location.reload()}
                    className="h-10 px-6 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all active:scale-95 shadow-sm"
                >
                    Tentar Novamente
                </button>
            </div>
        );
    }

    if (!dashboardData) return null;

    const { stats, logs, staff, activeMeds, judicialOrders } = dashboardData;

    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';
    const firstName = profile?.full_name?.split(' ')[0] || 'Gestor';
    const todayLabel = format(new Date(), "EEEE',' d 'de' MMMM", { locale: ptBR });
    const capacityPct = stats.capacity > 0 ? Math.round((stats.totalChildren / stats.capacity) * 100) : 0;

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Greeting header */}
            <div className="flex items-end justify-between">
                <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary dark:text-gray-500 mb-0.5">
                        {greeting}
                    </p>
                    <h1 className="text-2xl font-black text-text-main dark:text-white tracking-tight leading-none">
                        {firstName}
                    </h1>
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-text-secondary dark:text-gray-500 bg-gray-50 dark:bg-gray-800 px-3 py-1.5 rounded-xl capitalize hidden sm:block">
                    {todayLabel}
                </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <StatCard
                    icon="child_care"
                    title="Total de Acolhidos"
                    value={stats.totalChildren}
                    subValue={`Ativos: ${stats.activeChildren}`}
                    variant="info"
                />
                <StatCard
                    icon="medication"
                    title="Próxima Medicação"
                    value={stats.medsCount > 0 && activeMeds[0].next_dose ? format(activeMeds[0].next_dose, 'HH:mm') : stats.medsCount}
                    subValue={stats.medsCount > 0 ? (activeMeds[0].next_dose ? `${activeMeds[0].name} (${activeMeds[0].children?.full_name?.split(' ')[0]})` : `${activeMeds[0].name}`) : "Nenhuma ativa"}
                    variant="warning"
                    onInfoClick={() => setShowMedSummary(true)}
                />
                <StatCard
                    icon="balance"
                    title="Ordens Judiciais"
                    value={stats.judicialCount}
                    subValue={`${stats.judicialCount} processos ativos`}
                    variant="danger"
                    onInfoClick={() => setShowJudicialSummary(true)}
                />
                <StatCard
                    icon="king_bed"
                    title="Vagas Disponíveis"
                    value={Math.max(0, stats.capacity - stats.totalChildren)}
                    subValue={`Capacidade: ${stats.capacity}`}
                    variant="purple"
                    progress={capacityPct}
                />
            </div>

            <ActiveReparations />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                <ActivityFeed logs={logs} />
                <div className="flex flex-col gap-6">
                    <StaffList staff={staff} />
                    <AgendaWidget />
                </div>
            </div>

            {/* Modals Summary */}
            {showMedSummary && createPortal(
                <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={() => !medToConfirm && setShowMedSummary(false)} />
                    <div className="relative w-full max-w-lg bg-white dark:bg-[#0D1117] rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-primary/5">
                            <h3 className="font-black text-primary dark:text-blue-400 uppercase tracking-widest text-xs flex items-center gap-2">
                                <span className="material-symbols-outlined text-lg">pill</span>
                                Resumo de Medicamentos
                            </h3>
                            <button onClick={() => setShowMedSummary(false)} className="size-8 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                                <span className="material-symbols-outlined text-lg">close</span>
                            </button>
                        </div>
                        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4 bg-white dark:bg-[#0D1117]">
                            {activeMeds.length === 0 ? (
                                <p className="text-center py-8 text-text-secondary dark:text-gray-500 font-medium">Nenhum medicamento ativo registrado.</p>
                            ) : (
                                activeMeds.map((m: ActiveMedication) => (
                                    <div key={m.id} className="p-4 bg-gray-50 dark:bg-gray-900/40 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <div className="size-8 rounded-lg bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm border border-gray-100 dark:border-gray-700">
                                                    <span className="material-symbols-outlined text-blue-500 text-lg">medication</span>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-text-main dark:text-gray-300 uppercase tracking-tight">{m.children?.full_name}</p>
                                                    <p className="text-sm font-black text-primary dark:text-blue-400">{m.name} <span className="text-[11px] font-medium text-text-secondary dark:text-gray-500">({m.dosage})</span></p>
                                                </div>
                                            </div>
                                            {m.next_dose && (
                                                <span className={clsx(
                                                    "text-[9px] font-black px-2 py-0.5 rounded-full uppercase",
                                                    m.next_dose.getTime() < new Date().getTime() ? "bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 animate-pulse" : "bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400"
                                                )}>
                                                    {m.next_dose.getTime() < new Date().getTime() ? 'Atrasado' : 'Próximo'}
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex-1">
                                                <p className="text-[9px] font-black text-text-secondary dark:text-gray-500 uppercase tracking-widest mb-0.5">Agendado para</p>
                                                <p className="text-xs font-bold text-text-main dark:text-gray-200">
                                                    {m.next_dose ? format(m.next_dose, "HH:mm 'de' dd/MM", { locale: ptBR }) : m.frequency}
                                                </p>
                                                {m.instructions && <p className="text-[10px] text-text-secondary dark:text-gray-400 mt-1 italic line-clamp-1">{m.instructions}</p>}
                                            </div>

                                            <button
                                                onClick={() => setMedToConfirm(m)}
                                                disabled={registerDoseMutation.isPending}
                                                className="shrink-0 size-11 bg-primary text-white rounded-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
                                                title="Registrar Dose Agora"
                                            >
                                                {registerDoseMutation.isPending && medToConfirm?.id === m.id ? (
                                                    <div className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                ) : (
                                                    <span className="material-symbols-outlined text-xl">check_circle</span>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                        <div className="p-4 bg-gray-50/50 dark:bg-gray-900/80 border-t border-gray-100 dark:border-gray-800 flex justify-center">
                            <p className="text-[10px] font-bold text-text-secondary dark:text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-sm">tips_and_updates</span>
                                Clique no botão azul para confirmar a dose
                            </p>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* Custom Confirmation Modal */}
            {medToConfirm && createPortal(
                <div className="fixed inset-0 z-[10001] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setMedToConfirm(null)} />
                    <div className="relative w-full max-w-sm bg-white dark:bg-[#0D1117] rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
                        <div className="p-8 text-center">
                            <div className="size-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <span className="material-symbols-outlined text-3xl text-primary animate-bounce">medication</span>
                            </div>

                            <h4 className="text-xl font-black text-text-main dark:text-white mb-2 leading-tight">
                                Confirmar Entrega?
                            </h4>

                            <p className="text-sm text-text-secondary dark:text-gray-400 mb-6">
                                Você está confirmando que a medicação <span className="font-black text-primary dark:text-blue-400">{medToConfirm.name}</span> foi entregue para <span className="font-black text-text-main dark:text-gray-200">{medToConfirm.children?.full_name}</span>?
                            </p>

                            <div className="flex flex-col gap-3">
                                <button
                                    onClick={() => {
                                        registerDoseMutation.mutate(medToConfirm.id);
                                        setMedToConfirm(null);
                                    }}
                                    className="w-full py-4 bg-primary text-white rounded-xl font-black uppercase tracking-widest text-xs hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 active:scale-95 flex items-center justify-center gap-2"
                                >
                                    <span className="material-symbols-outlined text-lg">check_circle</span>
                                    Sim, Confirmar Dose
                                </button>

                                <button
                                    onClick={() => setMedToConfirm(null)}
                                    className="w-full py-4 bg-gray-50 dark:bg-gray-800 text-text-secondary dark:text-gray-400 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-gray-100 dark:hover:bg-gray-700 transition-all active:scale-95"
                                >
                                    Cancelar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {showJudicialSummary && createPortal(
                <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setShowJudicialSummary(false)} />
                    <div className="relative w-full max-w-lg bg-white dark:bg-surface-dark rounded-3xl shadow-2xl border border-white/20 overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-red-500/5">
                            <h3 className="font-black text-red-600 dark:text-red-400 uppercase tracking-widest text-xs flex items-center gap-2">
                                <span className="material-symbols-outlined text-lg">gavel</span>
                                Ordens Judiciais Ativas
                            </h3>
                            <button onClick={() => setShowJudicialSummary(false)} className="size-8 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                                <span className="material-symbols-outlined text-lg">close</span>
                            </button>
                        </div>
                        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-3">
                            {judicialOrders.length === 0 ? (
                                <p className="text-center py-8 text-text-secondary dark:text-gray-500 font-medium">Nenhuma ordem judicial ativa registrada.</p>
                            ) : (
                                judicialOrders.map((c: Child) => (
                                    <div key={c.id} className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700 flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-black text-text-main dark:text-white uppercase tracking-tight">{c.full_name}</p>
                                            <p className="text-xs font-mono text-primary/70 dark:text-blue-400/70">{c.judicial_process}</p>
                                        </div>
                                        {c.status === 'urgent' && (
                                            <span className="flex items-center gap-1 text-[10px] font-black uppercase text-red-600 bg-red-100 dark:bg-red-900/30 px-2 py-1 rounded-full">
                                                <span className="material-symbols-outlined text-sm">priority_high</span> Urgente
                                            </span>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
}
