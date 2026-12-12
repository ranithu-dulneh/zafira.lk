export type InquiryBranch = 'jewellery' | 'studio' | 'saas' | 'general';
export type SaasStatus = 'live' | 'beta' | 'coming-soon';
export type InquiryStatus = 'new' | 'reviewed' | 'archived';
export type FrontierDesignStyle = 'classic' | 'obsidian' | 'warm-gold';
export type FrontierTargetType = 'external' | 'section';

export interface Frontier {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  eyebrow: string;
  caption: string;
  cta_label: string;
  target_type: FrontierTargetType;
  target_value: string;
  image_url: string;
  design_style: FrontierDesignStyle;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: number;
  slug: string;
  title: string;
  category: string;
  status: string;
  summary: string;
  details: string;
  tech_stack: string[];
  image_url: string;
  live_url: string;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface SaasPreviewMeta {
  hubSummary?: string;
  badge?: string;
  header?: string;
  statusText?: string;
  rows?: Array<{ label: string; value: string }>;
  chartBars?: number[];
}

export interface SaasProduct {
  id: number;
  slug: string;
  name: string;
  domain_label: string;
  app_url: string;
  docs_url: string;
  status: SaasStatus;
  icon: string;
  tagline: string;
  features: string[];
  preview_meta: SaasPreviewMeta;
  image_url: string;
  is_flagship: boolean;
  show_on_hub: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Inquiry {
  id: number;
  branch: InquiryBranch;
  name: string;
  email: string;
  company: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  created_at: string;
}

export interface SiteSettings {
  jewellery_url: string;
  studio_email: string;
  support_email: string;
  hub_headline: string;
  hub_subtitle: string;
  [key: string]: string;
}

export interface BootstrapData {
  settings: SiteSettings;
  frontiers: Frontier[];
  projects: Project[];
  saasProducts: SaasProduct[];
}
