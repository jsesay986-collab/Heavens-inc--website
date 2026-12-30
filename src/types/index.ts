// Database type definitions for Heavens Inc.
// These should align with the Supabase schema

export type Locale = "en" | "fr" | "es" | "ar" | "zh";

export type Currency = "USD" | "EUR" | "XOF" | "GBP" | "CNY";

export type Role = "client" | "professional" | "admin" | "super_admin";

export type ContactMethod = "email" | "phone" | "whatsapp";

export type ClientType = "individual" | "company";

export type Availability = "available" | "busy";

export type JobStatus =
  | "submitted"
  | "under_review"
  | "published"
  | "matching"
  | "quotes_received"
  | "meeting_planned"
  | "professional_chosen"
  | "contract_signed"
  | "in_progress"
  | "completed"
  | "cancelled";

export type ProfessionalStatus =
  | "draft"
  | "pending_review"
  | "approved"
  | "rejected"
  | "suspended";

export type MatchStatus = "pending" | "accepted" | "rejected";

export type QuoteStatus = "submitted" | "withdrawn" | "accepted" | "rejected";

export type MeetingStatus = "planned" | "completed" | "cancelled";

export type ContractStatus = "draft" | "signed" | "active" | "completed" | "cancelled";

export type CommissionStatus = "due" | "partially_paid" | "paid" | "waived";

export type CommissionPayer = "client" | "professional";

export type DocumentType = "licence" | "certificate" | "registration" | "insurance" | "other";

export type NotificationType =
  | "account_created"
  | "email_verified"
  | "profile_updated"
  | "professional_approved"
  | "professional_rejected"
  | "job_submitted"
  | "job_published"
  | "quote_received"
  | "quote_accepted"
  | "meeting_scheduled"
  | "contract_signed"
  | "commission_due"
  | "message_received";

export interface DatabaseUser {
  id: string;
  public_slug: string | null;
  full_name: string | null;
  company_name: string | null;
  photo_url: string | null;
  email: string;
  phone: string | null;
  whatsapp: string | null;
  contact_method: ContactMethod | null;
  country: string;
  city: string;
  area: string | null;
  areas_served: string[] | null;
  languages: string[];
  currency: Currency;
  client_type: ClientType | null;
  trades: string[] | null;
  services: string[] | null;
  experience_years: number | null;
  team_size: number | null;
  registration_number: string | null;
  price_range_min: number | null;
  price_range_max: number | null;
  availability: Availability | null;
  profile_completeness: number;
  terms_version: string | null;
  terms_accepted_at: string | null;
  marketing_consent: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  user_id: string;
  role_id: string;
  assigned_at: string;
}

export interface DatabaseProfile {
  id: string;
  display_name: string;
  locale: Locale;
  created_at: string;
  updated_at: string;
}

export interface Trade {
  id: string;
  slug: string;
  name: Record<Locale, string>;
  created_at: string;
}

export interface Service {
  id: string;
  trade_id: string;
  slug: string;
  name: Record<Locale, string>;
  created_at: string;
}

export interface ProjectType {
  id: string;
  slug: string;
  name: Record<Locale, string>;
  created_at: string;
}

export interface DesignStyle {
  id: string;
  slug: string;
  name: Record<Locale, string>;
  created_at: string;
}

export interface Portfolio {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  project_type_id: string | null;
  design_style_id: string | null;
  location: string | null;
  year: number | null;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface PortfolioImage {
  id: string;
  portfolio_id: string;
  storage_path: string;
  display_order: number;
  created_at: string;
}

export interface Document {
  id: string;
  user_id: string;
  document_type: DocumentType;
  name: string;
  storage_path: string;
  mime_type: string;
  byte_size: number;
  verified: boolean;
  verified_at: string | null;
  verified_by: string | null;
  created_at: string;
}

export interface Job {
  id: string;
  client_id: string;
  title: string;
  description: string;
  project_type_id: string | null;
  design_style_id: string | null;
  trade_id: string | null;
  location: string;
  size: string | null;
  budget_amount: number | null;
  budget_currency: Currency;
  team_size_preference: string | null;
  language_preference: string[] | null;
  status: JobStatus;
  views: number;
  deadline: string | null;
  created_at: string;
  updated_at: string;
}

export interface JobFile {
  id: string;
  job_id: string;
  storage_path: string;
  file_name: string;
  mime_type: string;
  byte_size: number;
  created_at: string;
}

export interface Match {
  id: string;
  job_id: string;
  professional_id: string;
  status: MatchStatus;
  matched_by: string | null;
  created_at: string;
}

export interface Quote {
  id: string;
  job_id: string;
  professional_id: string;
  amount: number;
  currency: Currency;
  description: string | null;
  estimated_duration: string | null;
  status: QuoteStatus;
  created_at: string;
  updated_at: string;
}

export interface QuoteFile {
  id: string;
  quote_id: string;
  storage_path: string;
  file_name: string;
  mime_type: string;
  byte_size: number;
  created_at: string;
}

export interface Meeting {
  id: string;
  job_id: string;
  client_id: string;
  professional_id: string;
  scheduled_at: string;
  location: string | null;
  notes: string | null;
  status: MeetingStatus;
  created_at: string;
}

export interface Message {
  id: string;
  sender_id: string;
  recipient_id: string;
  job_id: string | null;
  subject: string | null;
  content: string;
  read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string | null;
  read: boolean;
  created_at: string;
}

export interface Contract {
  id: string;
  job_id: string;
  client_id: string;
  professional_id: string;
  contract_value: number;
  currency: Currency;
  commission_percentage: number;
  commission_payer: CommissionPayer;
  commission_terms_version: string | null;
  client_commission_terms_accepted_at: string | null;
  professional_commission_terms_accepted_at: string | null;
  status: ContractStatus;
  signed_at: string | null;
  terms: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Commission {
  id: string;
  contract_id: string;
  amount: number;
  currency: Currency;
  status: CommissionStatus;
  due_date: string | null;
  paid_amount: number;
  paid_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Setting {
  id: string;
  key: string;
  value: Record<string, unknown>;
  description: string | null;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  ip_address: string | null;
  created_at: string;
}

export interface SavedJob {
  user_id: string;
  job_id: string;
  created_at: string;
}

export interface Category {
  id: string;
  type: "job" | "professional" | "work";
  slug: string;
  name: Record<Locale, string>;
  parent_id: string | null;
  created_at: string;
}

export interface Location {
  id: string;
  country_code: string;
  region: string | null;
  city: string | null;
  slug: string;
  name: Record<Locale, string>;
  created_at: string;
}

export interface ProfessionalStatusRecord {
  user_id: string;
  status: ProfessionalStatus;
  rejection_reason: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

// Form types
export interface ClientRegistrationForm {
  full_name: string;
  company?: string;
  email: string;
  phone: string;
  contact_method: ContactMethod;
  country: string;
  city: string;
  area?: string;
  language: string;
  currency: Currency;
  client_type: ClientType;
}

export interface ProfessionalRegistrationForm {
  full_name: string;
  company_name?: string;
  email: string;
  phone: string;
  whatsapp?: string;
  country: string;
  city: string;
  areas_served: string[];
  languages: string[];
  currency: Currency;
  trades: string[];
  services: string[];
  experience_years: number;
  team_size: number;
  registration_number?: string;
  price_range_min?: number;
  price_range_max?: number;
  availability: Availability;
}

export interface JobForm {
  title: string;
  description: string;
  project_type_id?: string;
  design_style_id?: string;
  trade_id?: string;
  location: string;
  size?: string;
  budget_amount?: number;
  budget_currency: Currency;
  team_size_preference?: string;
  language_preference?: string[];
  deadline?: string;
}

export interface QuoteForm {
  amount: number;
  currency: Currency;
  description?: string;
  estimated_duration?: string;
}

export interface FilterOptions {
  trade?: string;
  project_type?: string;
  location?: string;
  design_style?: string;
  price_range_min?: number;
  price_range_max?: number;
  team_size?: string;
  language?: string;
  experience?: string;
  sortBy?: string;
  page?: number;
  limit?: number;
}

// Dashboard types
export interface ClientDashboardStats {
  active_jobs: number;
  pending_quotes: number;
  scheduled_meetings: number;
  completed_projects: number;
}

export interface ProfessionalDashboardStats {
  profile_status: ProfessionalStatus;
  profile_completeness: number;
  active_jobs: number;
  pending_quotes: number;
  total_contracts: number;
  total_earnings: number;
}

export interface AdminDashboardStats {
  total_users: number;
  pending_professionals: number;
  active_jobs: number;
  pending_commissions: number;
  total_revenue: number;
}
