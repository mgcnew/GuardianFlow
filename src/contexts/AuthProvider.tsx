import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { getErrorMessage } from '../lib/errors';
import { AuthContext, type Organization, type Profile, type Role } from './AuthContext';

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [organization, setOrganization] = useState<Organization | null>(null);
    const [permissions, setPermissions] = useState<Record<string, boolean>>({});
    const [loading, setLoading] = useState(true);
    const [sessionId, setSessionId] = useState<string | null>(null);

    const fetchProfile = useCallback(async (userId: string, email?: string) => {
        let profileFetched = false;
        try {
            console.log('[Auth] Fetching profile data for:', userId);

            // Fetch profile with timeout
            const profilePromise = supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            const timeoutPromise = new Promise<never>((_, reject) =>
                setTimeout(() => reject(new Error('Profile timeout')), 4000)
            );

            const result = await Promise.race([profilePromise, timeoutPromise]);

            if (result.error) throw result.error;
            const profileData = result.data;
            if (!profileData) throw new Error('Profile not found');

            const currentProfile = profileData as Profile;
            setProfile(currentProfile);
            profileFetched = true;

            // Persistent Cache for the profile
            localStorage.setItem(`profile_${userId}`, JSON.stringify(currentProfile));
            console.log('[Auth] Profile loaded and cached:', currentProfile.role);

            // Fetch Organization and Permissions in parallel
            if (currentProfile.organization_id) {
                const orgPromise = supabase.from('organizations').select('*').eq('id', currentProfile.organization_id).single();
                const permPromise = supabase.from('role_permissions')
                    .select('module, action, enabled')
                    .eq('organization_id', currentProfile.organization_id)
                    .eq('role', currentProfile.role);

                const [orgResult, permResult] = await Promise.all([
                    Promise.race([orgPromise, new Promise<{ data: null }>(r => setTimeout(() => r({ data: null }), 3000))]),
                    Promise.race([permPromise, new Promise<{ data: null }>(r => setTimeout(() => r({ data: null }), 3000))])
                ]);

                if (orgResult?.data) setOrganization(orgResult.data);

                if (permResult?.data) {
                    const permMap: Record<string, boolean> = {};
                    permResult.data.forEach((p) => {
                        permMap[`${p.module}:${p.action}`] = p.enabled;
                    });
                    setPermissions(permMap);
                    localStorage.setItem(`perms_${userId}`, JSON.stringify(permMap));
                    console.log('[Auth] All data loaded successfully');
                }
            }
        } catch (error) {
            console.error('[Auth] Data fetch failed:', getErrorMessage(error));

            // Try cache fallback for permissions
            const cachedPerms = localStorage.getItem(`perms_${userId}`);
            if (cachedPerms) {
                try {
                    setPermissions(JSON.parse(cachedPerms));
                    console.log('[Auth] Loaded permissions from cache fallback');
                } catch { /* ignore */ }
            }

            // DO NOT use fallback if we already have a profile or a cached one
            const cachedProfile = localStorage.getItem(`profile_${userId}`);
            if (!profileFetched && !cachedProfile) {
                console.log('[Auth] Using default fallback profile (No cache found)');
                setProfile({
                    id: userId,
                    full_name: email?.split('@')[0] || 'Usuário',
                    role: 'operational',
                    organization_id: null,
                    created_at: new Date().toISOString()
                } as Profile);
            } else if (cachedProfile) {
                try {
                    setProfile(JSON.parse(cachedProfile));
                    console.log('[Auth] Restored profile from cache due to fetch failure');
                } catch { /* ignore */ }
            }
        }
    }, []);

    useEffect(() => {
        let mounted = true;

        const handleAuthChange = async (newSession: Session | null) => {
            if (!mounted) return;

            console.log('[Auth] State change triggered', {
                event: newSession ? 'SIGNED_IN' : 'SIGNED_OUT',
                userId: newSession?.user?.id
            });

            try {
                if (newSession?.user) {
                    setSession(newSession);
                    setUser(newSession.user);

                    // Optimistic profile and permissions loading from cache
                    const cachedProfile = localStorage.getItem(`profile_${newSession.user.id}`);
                    const cachedPerms = localStorage.getItem(`perms_${newSession.user.id}`);

                    if (cachedProfile) {
                        try {
                            const p = JSON.parse(cachedProfile);
                            setProfile(p);
                            console.log('[Auth] Optimistic profile load:', p.role);
                        } catch { /* ignore */ }
                    }

                    if (cachedPerms) {
                        try {
                            setPermissions(JSON.parse(cachedPerms));
                        } catch { /* ignore */ }
                    }

                    console.log('[Auth] Refreshing profile from server for:', newSession.user.id);
                    await fetchProfile(newSession.user.id, newSession.user.email);
                    console.log('[Auth] Profile refresh complete');

                    // Create session record asynchronously to avoid blocking auth
                    setTimeout(async () => {
                        try {
                            const cachedProfileObj = JSON.parse(localStorage.getItem(`profile_${newSession.user.id}`) || '{}');
                            const orgId = cachedProfileObj?.organization_id;
                            if (orgId) {
                                const { data: sessionData } = await supabase.from('user_sessions').insert({
                                    user_id: newSession.user.id,
                                    organization_id: orgId
                                }).select().single();

                                if (sessionData) {
                                    setSessionId(sessionData.id);
                                }
                            }
                        } catch (e) {
                            console.error('Error creating session:', e);
                        }
                    }, 500);

                } else {
                    setSession(null);
                    setUser(null);
                    setProfile(null);
                    setOrganization(null);
                }
            } catch (error) {
                console.error('[Auth] Error in handleAuthChange:', error);
            } finally {
                if (mounted) {
                    setLoading(false);
                    console.log('[Auth] Loading state set to false');
                }
            }
        };

        const initialize = async () => {
            console.log('[Auth] Initializing...');
            // Safety timeout: ensure loading is ALWAYS false after 6 seconds maximum
            const safetyTimeout = setTimeout(() => {
                if (mounted) {
                    console.warn('[Auth] Initialization safety timeout hit');
                    setLoading(false);
                }
            }, 6000);

            try {
                const { data: { session: initialSession }, error: sessionError } = await supabase.auth.getSession();
                if (sessionError) throw sessionError;

                await handleAuthChange(initialSession);
            } catch (error) {
                console.error('[Auth] Initialization error:', error);
                if (mounted) setLoading(false);
            } finally {
                clearTimeout(safetyTimeout);
            }
        };

        initialize();

        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, newSession) => {
            if (!mounted) return;
            console.log('[Auth] Supabase Event:', event);

            if (event === 'SIGNED_OUT') {
                setSession(null);
                setUser(null);
                setProfile(null);
                setOrganization(null);
                setLoading(false);
            } else {
                await handleAuthChange(newSession);
            }
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, [fetchProfile]);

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
