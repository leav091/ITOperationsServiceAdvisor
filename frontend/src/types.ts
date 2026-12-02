export type ServiceCategory = 'workstation' | 'server' | 'network' | 'security';

export interface Product {
  id: number;
  name: string;
  category: ServiceCategory;
  provider: string;
  image_url: string | null;
  description: string;
  min_annual_fee: number;
  target_group: string;
  highlights: string[];
}

export interface UserSummary {
  id: number;
  username: string;
  email: string;
  displayName: string | null;
}

export interface AuthSession {
  user: UserSummary;
}

export interface ChatThread {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  additionalInfo?: AdditionalInfo[];
  additional_info?: unknown;
}

export interface ChatHistory {
  thread_id: string;
  messages: ChatMessage[];
  interrupt: PlanInterrupt | null;
  additional_info?: unknown;
}

export interface PlanInterrupt {
  plan: unknown;
  confirm_info: string;
  action: Array<'approve' | 'reject'>;
}

export interface ClauseSource {
  source_id: string;
  clause_name?: string | null;
  document_name?: string | null;
  section_path?: string | string[] | null;
  clause_no?: string | null;
  content?: string | null;
  score?: number | null;
  [key: string]: unknown;
}

export interface AdditionalProduct {
  id?: number | string;
  plan_id?: string | null;
  product_id?: number | string;
  name?: string;
  product_name?: string;
  category?: string;
  image_url?: string | null;
  description?: string | null;
  min_annual_fee?: number | string | null;
  annual_quote?: number | string | null;
  target_group?: string | null;
  highlights?: string[];
  recommendation_reason?: string | null;
  reason?: string | null;
  status?: string | null;
  [key: string]: unknown;
}

export interface AdditionalContract {
  id?: string;
  contract_number?: string | null;
  status?: string | null;
  effective_at?: string | null;
  expires_at?: string | null;
  holder_name?: string | null;
  company_name?: string | null;
  contact_phone?: string | null;
  device_count?: number | string | null;
  annual_fee?: number | string | null;
  product_id?: number | string;
  product?: AdditionalProduct;
  sla_snapshot?: Record<string, unknown> | null;
  service_snapshot?: Record<string, unknown> | null;
  [key: string]: unknown;
}

export type AdditionalInfo =
  | { type: 'clause_sources'; sources: ClauseSource[] }
  | { type: 'products'; title: string; products: AdditionalProduct[] }
  | { type: 'contracts'; title: string; contracts: AdditionalContract[] };
