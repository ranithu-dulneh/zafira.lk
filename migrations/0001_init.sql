-- ZAFIRA.LK D1 Database Schema & Initial Seed

CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Production',
  summary TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  tech_stack TEXT NOT NULL DEFAULT '[]',
  image_url TEXT NOT NULL DEFAULT '',
  live_url TEXT NOT NULL DEFAULT '',
  is_featured INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS saas_products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  domain_label TEXT NOT NULL,
  app_url TEXT NOT NULL DEFAULT '',
  docs_url TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'live',
  icon TEXT NOT NULL DEFAULT 'hub',
  tagline TEXT NOT NULL,
  features TEXT NOT NULL DEFAULT '[]',
  preview_meta TEXT NOT NULL DEFAULT '{}',
  image_url TEXT NOT NULL DEFAULT '',
  is_flagship INTEGER NOT NULL DEFAULT 0,
  show_on_hub INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  branch TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS media (
  id TEXT PRIMARY KEY,
  filename TEXT NOT NULL,
  content_type TEXT NOT NULL,
  data BLOB NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Seed Studio Projects
INSERT OR IGNORE INTO projects (
  slug, title, category, status, summary, details, tech_stack, image_url, live_url, is_featured, is_published, sort_order
) VALUES
(
  'aura-logistics-platform',
  'Aura Logistics Platform',
  'Enterprise',
  'Production',
  'Enterprise tracking, real-time dispatch, and custom workflow automation built for high-concurrency operations.',
  'Aura Logistics Platform unifies fleet telemetry, regional hub dispatch, and automated SLA alerting into a single operator console. Engineered for sub-second route updates and reliable offline-resilient mobile handoffs across multi-warehouse networks.',
  '["Next.js","TypeScript","PostgreSQL","AWS"]',
  '/images/aura-logistics.svg',
  '',
  1,
  1,
  1
),
(
  'df-academy-lms',
  'DF Academy LMS',
  'EdTech',
  'Production',
  'Custom learning management and live-class platform supporting cohort scheduling, assessments, and student progress tracking.',
  'Built for structured cohort education, DF Academy LMS streamlines curriculum delivery, live session attendance, automated grading workflows, and real-time student progress dashboards for instructors and administrators.',
  '["React","TypeScript","Node.js","PostgreSQL"]',
  '/images/studio-preview.svg',
  '',
  0,
  1,
  2
),
(
  'zenith-commerce-engine',
  'Zenith Commerce Engine',
  'Commerce',
  'Live',
  'Custom headless e-commerce and multi-warehouse inventory backend engineered for sub-second checkout and real-time stock sync.',
  'Zenith Commerce Engine separates editorial storefront presentation from high-throughput order orchestration, supporting multi-location inventory reservations, instant SKU reconciliation, and regional payment gateway integrations.',
  '["Next.js","Cloudflare Workers","D1","Stripe"]',
  '/images/studio-preview.svg',
  '',
  0,
  1,
  3
),
(
  'pulse-workflow-bot',
  'Pulse Workflow Bot',
  'Automation',
  'Beta',
  'Automated customer messaging and appointment booking system connecting messaging APIs directly to internal operations.',
  'Pulse Workflow Bot bridges WhatsApp and web inquiry channels directly into scheduling calendars and internal CRM queues, eliminating manual handoffs while maintaining full conversation auditability.',
  '["TypeScript","Hono","WhatsApp API","Cloudflare Workers"]',
  '/images/studio-preview.svg',
  '',
  0,
  1,
  4
);

-- Seed SaaS Products
INSERT OR IGNORE INTO saas_products (
  slug, name, domain_label, app_url, docs_url, status, icon, tagline, features, preview_meta, image_url, is_flagship, show_on_hub, sort_order
) VALUES
(
  'zafira-crm',
  'Zafira CRM',
  'crm.zafira.lk',
  'https://crm.zafira.lk',
  '',
  'live',
  'contacts_product',
  'Lightweight customer management, automated follow-ups, and pipeline tracking built for fast-moving teams without enterprise bloat.',
  '["Automated WhatsApp & Email Sync","Instant Lead Routing","Zero-Latency Dashboard"]',
  '{"hubSummary":"Clienteling and pipeline intelligence for boutique commerce.","badge":"LIVE • FLAGSHIP"}',
  '/images/zafira-crm.svg',
  1,
  1,
  1
),
(
  'zafira-flow',
  'Zafira Flow',
  'flow.zafira.lk',
  'https://flow.zafira.lk',
  '',
  'live',
  'account_tree',
  'Inventory, order dispatch, and operations workflow automation built for multi-channel teams.',
  '["Warehouse Sync","14 Automated Rule Triggers","Multi-Step Approvals"]',
  '{"hubSummary":"Automated operations and multi-step approval workflows.","header":"DISPATCH #409","statusText":"ACTIVE","rows":[{"label":"Warehouse Sync","value":"99.8%"},{"label":"Auto-Rules","value":"14 Triggers"}]}',
  '',
  0,
  1,
  2
),
(
  'zafira-analytics',
  'Zafira Analytics',
  'analytics.zafira.lk',
  'https://analytics.zafira.lk',
  '',
  'beta',
  'monitoring',
  'Privacy-first real-time business reporting and telemetry dashboard with zero cookie tracking.',
  '["Zero-Cookie Telemetry","Real-Time Cohort Metrics","Unified Revenue View"]',
  '{"hubSummary":"Unified revenue telemetry and cohort performance metrics.","header":"TELEMETRY","statusText":"REAL-TIME","chartBars":[40,60,50,80,100]}',
  '',
  0,
  1,
  3
),
(
  'zafira-desk',
  'Zafira Desk',
  'desk.zafira.lk',
  'https://desk.zafira.lk',
  '',
  'coming-soon',
  'inbox',
  'Unified client support inbox and automated ticket routing designed for lean service teams.',
  '["Shared Client Threads","SLA Escalation Rules","Unified Support Queue"]',
  '{"hubSummary":"Unified client support inbox and automated ticket routing.","header":"UNIFIED INBOX","statusText":"QUEUE","rows":[{"label":"Ticket Routing","value":"SLA 12m"},{"label":"Shared Threads","value":"Ready"}]}',
  '',
  0,
  0,
  4
);

-- Seed Site Settings
INSERT OR IGNORE INTO site_settings (key, value) VALUES
  ('jewellery_url', 'https://jewellery.zafira.lk'),
  ('studio_email', 'studio@zafira.lk'),
  ('support_email', 'support@zafira.lk'),
  ('hub_headline', 'One brand. Distinct frontiers.'),
  ('hub_subtitle', 'Connecting customers across our fine jewellery retail, custom software studio, and proprietary SaaS platforms.');
