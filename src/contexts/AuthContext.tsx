import { createContext, useContext } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import type { Database } from '../types/database.types';

type Role = 'saas_admin' | 'admin' | 'technical' | 'educator' | 'operational' | 'pedagogue' | 'technician' | 'org_admin';

interface Profile extends Omit<Database['public']['Tables']['profiles']['Row'], 'role'> {
    role: Role;
    trial_expires_at?: string | null;
}

type Organization = Database['public']['Tables']['organizations']['Row'] & { is_demo?: boolean | null };

interface AuthContextType {
    user: User | null;
    session: Session | null;
    profile: Profile | null;
    organization: Organization | null;
    permissions: Record<string, boolean>;
    loading: boolean;
    signOut: () => Promise<void>;
    hasRole: (roles: Role[]) => boolean;
    canAccess: (module: string, action: string) => boolean;
    refreshPermissions: () => Promise<void>;
    refreshOrganization: () => Promise<void>;
    refreshProfile: () => Promise<void>;
    isTrialExpired: boolean;
    isDemo: boolean;
    sessionId: string | null;
}

export const AuthContext = createContext<AuthContextType>({
    user: null,
    session: null,
    profile: null,
    organization: null,
    permissions: {},
    loading: true,
    signOut: async () => { },
    hasRole: () => false,
    canAccess: () => false,
    refreshOrganization: async () => { },
    refreshProfile: async () => { },
    refreshPermissions: async () => { },
    isTrialExpired: false,
    isDemo: false,
    sessionId: null,
});

export const useAuth = () => useContext(AuthContext);
export type { Role, Profile, Organization };
