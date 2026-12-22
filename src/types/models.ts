import type { Database } from './database.types';

/**
 * Tipos das linhas lidas do Supabase, incluindo os relacionamentos trazidos por join.
 * Campos opcionais são colunas que nem todas as consultas selecionam.
 */

type Nullable<T> = T | null;
type Tables = Database['public']['Tables'];

export type Metadata = Record<string, unknown>;

type ChildRow = Tables['children']['Row'];

export interface ChildSummary {
    id: string;
    full_name: string;
    photo_url?: Nullable<string>;
}

export interface Child extends ChildSummary, Partial<Omit<ChildRow, 'id' | 'full_name' | 'photo_url'>> {
    origin_type?: Nullable<string>;
    origin_name?: Nullable<string>;
    origin_reason?: Nullable<string>;
    origin_city?: Nullable<string>;
    referred_by?: Nullable<string>;
    blood_type?: Nullable<string>;
    sus_card?: Nullable<string>;
    has_disability?: Nullable<boolean>;
    disability_type?: Nullable<string>;
    has_chronic_disease?: Nullable<boolean>;
    chronic_disease_details?: Nullable<string>;
    has_addictions?: Nullable<boolean>;
    addiction_details?: Nullable<string>;
    is_pregnant?: Nullable<boolean>;
    pregnancy_weeks?: Nullable<number>;
    vaccination_status?: Nullable<string>;
    psychological_status?: Nullable<string>;
    special_dietary_needs?: Nullable<string>;
    physical_marks?: Nullable<string>;
    has_suicidal_ideation?: Nullable<boolean>;
    has_self_harm?: Nullable<boolean>;
    initial_emotional_state?: Nullable<string>;
    behavioral_observations?: Nullable<string>;
    diet_details?: Nullable<string>;
    psychologist_indications?: Nullable<string>;
    pedagogue_indications?: Nullable<string>;
    legal_guardian_name?: Nullable<string>;
    legal_guardian_phone?: Nullable<string>;
    legal_guardian_relationship?: Nullable<string>;
}

interface PersonRef {
    full_name: string;
}

interface ChildRef extends PersonRef {
    photo_url?: Nullable<string>;
}

export interface EntryMetadata {
    engagement?: number;
    category?: string;
    mood?: string;
    sleep?: string;
    appetite?: string;
    attention?: string;
    indicators?: string[];
    entry_date?: string;
    entry_time?: string;
}

export interface ChildEntry {
    id: string;
    child_id: string;
    type: string;
    created_at: string;
    title?: Nullable<string>;
    content?: Nullable<string>;
    category?: Nullable<string>;
    mood?: Nullable<string>;
    urgency?: Nullable<string>;
    referral?: Nullable<string>;
    status?: Nullable<string>;
    next_appointment?: Nullable<string>;
    metadata?: Nullable<EntryMetadata>;
    author?: Nullable<PersonRef>;
    children?: Nullable<ChildRef>;
}

export interface LogRecord {
    id: string;
    category: string;
    created_at: string;
    mood?: Nullable<string>;
    description?: Nullable<string>;
    children?: Nullable<PersonRef>;
    profiles?: Nullable<PersonRef>;
}

export interface EventOutcomeDetails {
    prescriptions?: string;
    medications?: string;
    recommendations?: string;
    behavior?: string;
    incidents?: string;
    notes?: string;
    subject?: string;
    content_worked?: string;
    objectives_met?: string;
    difficulties_observed?: string;
    engagement_level?: number;
}

export type EventPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface CalendarEvent {
    id: string;
    title: string;
    type: string;
    start_time: string;
    end_time: string;
    created_at: string;
    description?: Nullable<string>;
    notes?: Nullable<string>;
    location?: Nullable<string>;
    child_id?: Nullable<string>;
    professional_id?: Nullable<string>;
    priority?: Nullable<EventPriority>;
    is_all_day?: Nullable<boolean>;
    status?: Nullable<string>;
    outcome_details?: Nullable<EventOutcomeDetails>;
    metadata?: Nullable<{ pedagogical_type?: string; session_type?: string }>;
    child?: Nullable<ChildSummary>;
    children?: Nullable<PersonRef>;
    professional?: Nullable<PersonRef & { id: string; specialty?: Nullable<string> }>;
}

/** Dados enviados ao criar ou atualizar um evento da agenda. */
export type CalendarEventPayload = Omit<Partial<CalendarEvent>, 'priority' | 'metadata'> & {
    organization_id?: Nullable<string>;
    created_by?: string;
    priority?: string;
    metadata?: Metadata;
};

export interface MedicationRecord {
    id: string;
    name: string;
    dosage: string;
    frequency: string;
    created_at: string;
    frequency_interval?: Nullable<number>;
    last_administration?: Nullable<string>;
    end_date?: Nullable<string>;
    instructions?: Nullable<string>;
    children?: Nullable<PersonRef>;
}

/** Medicação ativa com o horário da próxima dose já calculado. */
export interface ActiveMedication extends MedicationRecord {
    next_dose: Nullable<Date>;
}

export interface ChildDocument {
    id: string;
    name: string;
    type: string;
    created_at: string;
}

export interface ChildGoal {
    id: string;
    title: string;
    status: string;
    created_at: string;
    due_date?: Nullable<string>;
    completed_at?: Nullable<string>;
}

export interface PiaGoal {
    id: string;
    description: string;
    category: string;
    status: string;
    deadline?: Nullable<string>;
    completed_at?: Nullable<string>;
}

export interface Reparation {
    id: string;
    type: string;
    reason: string;
    status: string;
    created_at: string;
    start_time: string;
    end_time: string;
    notes?: Nullable<string>;
    author?: Nullable<PersonRef>;
}

export interface SchoolReport {
    id: string;
    child_id: string;
    subject: string;
    period: string;
    grade: number;
    year: number;
    frequency?: Nullable<number>;
    teacher_name?: Nullable<string>;
    notes?: Nullable<string>;
}

export interface SchoolMeeting {
    id: string;
    child_id: string;
    meeting_date: string;
    summary: string;
    participants?: Nullable<string>;
    decisions?: Nullable<string>;
    meeting_type?: Nullable<string>;
}

export interface ExtracurricularActivity {
    id: string;
    child_id: string;
    name: string;
    category: string;
    schedule?: Nullable<string>;
    status?: Nullable<string>;
    notes?: Nullable<string>;
}

export interface JudicialHearing {
    id: string;
    child_id: string;
    hearing_date: string;
    hearing_type: string;
    court?: Nullable<string>;
    judge_name?: Nullable<string>;
    subject?: Nullable<string>;
    outcome?: Nullable<string>;
    children?: Nullable<ChildRef>;
}

export interface FamilyVisit {
    id: string;
    child_id: string;
    visitor_name: string;
    relationship: string;
    visit_date: string;
    duration_minutes?: Nullable<number>;
    child_reaction?: Nullable<string>;
    observations?: Nullable<string>;
    children?: Nullable<ChildRef>;
}

export interface FamilyReference {
    id: string;
    full_name: string;
    relationship: string;
    bond_quality: string;
    status: string;
    phone?: Nullable<string>;
    address?: Nullable<string>;
    city?: Nullable<string>;
    notes?: Nullable<string>;
    has_visitation_rights?: Nullable<boolean>;
    is_reference_contact?: Nullable<boolean>;
}

/** Processo ainda não salvo: só o acolhido é obrigatório. */
export type AdoptionProcessDraft = Pick<AdoptionProcess, 'child_id'> & Partial<AdoptionProcess>;

export interface AdoptionProcess {
    id: string;
    child_id: string;
    status: string;
    process_number?: Nullable<string>;
    court?: Nullable<string>;
    judge_name?: Nullable<string>;
    adopter_name?: Nullable<string>;
    adopter_contact?: Nullable<string>;
    approximation_start?: Nullable<string>;
    cohabitation_start?: Nullable<string>;
    finalization_date?: Nullable<string>;
    social_worker_report?: Nullable<string>;
    notes?: Nullable<string>;
}

export interface FinancialTransaction {
    id: string;
    type: 'income' | 'expense';
    description: string;
    amount: number;
    category: string;
    date: string;
    status: string;
    payment_method?: Nullable<string>;
    financial_campaigns?: Nullable<{ title: string }>;
}

export interface FinancialCampaign {
    id: string;
    title: string;
    description?: Nullable<string>;
    goal_amount: number;
    raised_amount?: Nullable<number>;
    start_date?: Nullable<string>;
    end_date?: Nullable<string>;
    status: string;
}

export interface InventoryItem {
    id: string;
    name: string;
    category: string;
    quantity: number;
    min_quantity: number;
    unit: string;
}

export interface InventoryMovement {
    id: string;
    item_name: string;
    type: 'in' | 'out';
    quantity: number;
    created_at: string;
    notes?: Nullable<string>;
    profiles?: Nullable<PersonRef>;
}

export interface InventoryRequest {
    id: string;
    item_name: string;
    quantity: number;
    unit: string;
    priority: string;
    status: string;
    created_at: string;
    notes?: Nullable<string>;
    profiles?: Nullable<PersonRef>;
}

export interface MaintenanceMaterial {
    id: string;
    name: string;
    quantity: number;
}

export interface MaintenancePhoto {
    id: string;
    photo_url: string;
    photo_type: 'before' | 'after';
}

export interface MaintenanceTask {
    id: string;
    title: string;
    task_type: string;
    status: string;
    scheduled_date: string;
    created_at: string;
    description?: Nullable<string>;
    location?: Nullable<string>;
    completed_at?: Nullable<string>;
    materials_used?: Nullable<MaintenanceMaterial[]>;
    photos?: MaintenancePhoto[];
}

export type StaffMember = Omit<Tables['profiles']['Row'], 'role'> & {
    role: string;
    email?: Nullable<string>;
};

export interface Invite {
    id: string;
    email: string;
    full_name: string;
    role: string;
    status: string;
}

export interface OrganizationWithSubscription {
    id: string;
    name: string;
    created_at: string;
    is_demo?: Nullable<boolean>;
    subscriptions?: Nullable<{ status: string; plan_id?: Nullable<string> }[]>;
}

export type Plan = Tables['plans']['Row'];

export interface TrialProfile {
    id: string;
    full_name: string;
    email: string;
    trial_expires_at: string;
}

export interface DemoLead {
    id: string;
    full_name: string;
    email: string;
    institution: string;
    status: string;
    created_at: string;
    phone?: Nullable<string>;
}
