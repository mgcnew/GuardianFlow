import { useEffect, useState, type ReactNode } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { getErrorMessage } from '../lib/errors';
import { AuthContext, type Organization, type Profile, type Role } from './AuthContext';

const PROFILE_TIMEOUT_MS = 4000;
const DETAILS_TIMEOUT_MS = 3000;
const LOADING_TIMEOUT_MS = 6000;

function readCache<T>(key: string): T | null {
    try {
        return JSON.parse(localStorage.getItem(key) || 'null');
    } catch {
        return null;
    }
}

async function fetchProfile(userId: string): Promise<Profile> {
    const timeout = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Profile timeout')), PROFILE_TIMEOUT_MS)
    );
    const { data, error } = await Promise.race([
        supabase.from('profiles').select('*').eq('id', userId).single(),
        timeout
    ]);

    if (error) throw error;
    if (!data) throw new Error('Profile not found');
    return data as Profile;
}

async function fetchOrganizationDetails(organizationId: string, role: Role) {
    const timeout = new Promise<{ data: null }>(resolve =>
        setTimeout(() => resolve({ data: null }), DETAILS_TIMEOUT_MS)
    );
    const [orgResult, permResult] = await Promise.all([
        Promise.race([
            supabase.from('organizations').select('*').eq('id', organizationId).single(),
            timeout
        ]),
        Promise.race([
            supabase.from('role_permissions')
                .select('module, action, enabled')
                .eq('organization_id', organizationId)
                .eq('role', role),
            timeout
        ])
    ]);

    return { organization: orgResult.data as Organization | null, permissions: permResult.data };
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [organization, setOrganization] = useState<Organization | null>(null);
    const [permissions, setPermissions] = useState<Record<string, boolean>>({});
    const [loading, setLoading] = useState(true);
    const [sessionId, setSessionId] = useState<string | null>(null);

    const userId = user?.id;
    const userEmail = user?.email;

    // Este callback precisa ser síncrono: o supabase-js o aguarda segurando o lock de autenticação,
    // e qualquer consulta esperada aqui dentro travaria até estourar o tempo limite.
    // Os dados do usuário são buscados no efeito abaixo.
    useEffect(() => {
        let currentUserId: string | null = null;

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
            console.log('[Auth] Supabase Event:', event);

            const nextUser = newSession?.user ?? null;
            setSession(newSession);
            setUser(nextUser);

            if (!nextUser) {
                currentUserId = null;
                setProfile(null);
                setOrganization(null);
                setPermissions({});
                setSessionId(null);
                setLoading(false);
                return;
            }

            // Eventos repetidos do mesmo usuário (ex.: renovação do token) não recarregam o perfil
            if (nextUser.id === currentUserId) return;
            currentUserId = nextUser.id;

            // Carregamento otimista a partir do cache
            setProfile(readCache<Profile>(`profile_${nextUser.id}`));
            setPermissions(readCache<Record<string, boolean>>(`perms_${nextUser.id}`) ?? {});
            setOrganization(null);
            setSessionId(null);
            setLoading(true);
        });

        return () => subscription.unsubscribe();
    }, []);

    // Segurança: a tela de carregamento nunca fica presa
    useEffect(() => {
        if (!loading) return;
        const timer = setTimeout(() => {
            console.warn('[Auth] Loading safety timeout hit');
            setLoading(false);
        }, LOADING_TIMEOUT_MS);
        return () => clearTimeout(timer);
    }, [loading]);

    useEffect(() => {
        if (!userId) return;
        let active = true;

        const loadUserData = async () => {
            let organizationId: string | null = null;

            try {
                const currentProfile = await fetchProfile(userId);
                if (!active) return;

                organizationId = currentProfile.organization_id;
                setProfile(currentProfile);
                localStorage.setItem(`profile_${userId}`, JSON.stringify(currentProfile));

                if (organizationId) {
                    const details = await fetchOrganizationDetails(organizationId, currentProfile.role);
                    if (!active) return;

                    if (details.organization) setOrganization(details.organization);
                    if (details.permissions) {
                        const permMap: Record<string, boolean> = {};
                        details.permissions.forEach(p => {
                            permMap[`${p.module}:${p.action}`] = p.enabled;
                        });
                        setPermissions(permMap);
                        localStorage.setItem(`perms_${userId}`, JSON.stringify(permMap));
                    }
                }
            } catch (error) {
                if (!active) return;
                console.error('[Auth] Data fetch failed:', getErrorMessage(error));

                // Sem resposta do servidor: mantém o perfil do cache ou usa um perfil mínimo
                const cachedProfile = readCache<Profile>(`profile_${userId}`);
                organizationId = cachedProfile?.organization_id ?? null;
                setProfile(cachedProfile ?? {
                    id: userId,
                    full_name: userEmail?.split('@')[0] || 'Usuário',
                    role: 'operational',
                    organization_id: null,
                    created_at: new Date().toISOString()
                } as Profile);
            }

            setLoading(false);

            if (organizationId) {
                const { data, error } = await supabase.from('user_sessions').insert({
                    user_id: userId,
                    organization_id: organizationId
                }).select().single();

                if (error) console.error('Error creating session:', error);
                else if (active) setSessionId(data.id);
            }
        };

        loadUserData();

        return () => { active = false; };
    }, [userId, userEmail]);

    const signOut = async () => {
        if (user) {
            localStorage.removeItem(`perms_${user.id}`);
            localStorage.removeItem(`profile_${user.id}`);

            if (sessionId) {
                await supabase.from('user_sessions').update({
                    ended_at: new Date().toISOString()
                }).eq('id', sessionId);
            }
        }
        await supabase.auth.signOut();
    };

    const hasRole = (roles: Role[]) => {
        if (!profile) return false;
        // Map DB roles to frontend logic if necessary, or just use raw strings
        // Here we can simply check if the user's role is in the allowed list
        // We might want to normalize 'technician' -> 'technical' if logic depends on it
        // Or just allow both
        return roles.includes(profile.role);
    };



    const refreshOrganization = async () => {
        const orgId = profile?.organization_id || organization?.id;
        if (!orgId) return;

        try {
            const { data: orgData } = await supabase
                .from('organizations')
                .select('*')
                .eq('id', orgId)
                .single();
            if (orgData) {
                setOrganization(orgData);
            }
        } catch (error) {
            console.error('Error refreshing organization:', error);
        }
    };

    const refreshProfile = async () => {
        if (!user) return;
        try {
            const { data: profileData } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();
            if (profileData) {
                setProfile(profileData as Profile);
            }
        } catch (error) {
            console.error('Error refreshing profile:', error);
        }
    };

    const refreshPermissions = async () => {
        if (!profile?.organization_id) return;
        const { data } = await supabase.from('role_permissions')
            .select('module, action, enabled')
            .eq('organization_id', profile.organization_id)
            .eq('role', profile.role);

        if (data) {
            const permMap: Record<string, boolean> = {};
            data.forEach(p => {
                permMap[`${p.module}:${p.action}`] = p.enabled;
            });
            setPermissions(permMap);
        }
    };

    const canAccess = (module: string, action: string) => {
        if (!profile) return false;

        // If trial is expired, block all write/sensitive actions
        // In the next step we will add a global redirect, but this is a safety layer
        if (isTrialExpired && !['saas_admin'].includes(profile.role)) return false;

        // Admins always have access
        if (['saas_admin', 'org_admin', 'admin'].includes(profile.role)) return true;

        return permissions[`${module}:${action}`] || false;
    };

    const isTrialExpired = profile?.trial_expires_at
        ? new Date(profile.trial_expires_at) < new Date()
        : false;

    const isDemo = organization?.is_demo || false;

    return (
        <AuthContext.Provider value={{
            user, session, profile, organization, permissions, loading,
            signOut, hasRole, canAccess,
            refreshOrganization, refreshProfile, refreshPermissions,
            isTrialExpired, isDemo, sessionId
        }}>
            {children}
        </AuthContext.Provider>
    );
}
