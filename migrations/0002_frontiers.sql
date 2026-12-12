-- ZAFIRA.LK Frontiers Table & Initial Seed

CREATE TABLE IF NOT EXISTS frontiers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  eyebrow TEXT NOT NULL,
  caption TEXT NOT NULL,
  cta_label TEXT NOT NULL,
  target_type TEXT NOT NULL DEFAULT 'section',
  target_value TEXT NOT NULL,
  image_url TEXT NOT NULL DEFAULT '',
  design_style TEXT NOT NULL DEFAULT 'classic',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO frontiers (
  slug, title, subtitle, eyebrow, caption, cta_label, target_type, target_value, image_url, design_style, sort_order, is_published
) VALUES
(
  'jewellery',
  'ZAFIRA JEWELLERY',
  'jewellery.zafira.lk',
  'FINE RETAIL & ATELIER',
  'Timeless handcrafted fine jewellery, curated collections, and everyday elegance.',
  'Visit Online Store →',
  'external',
  'https://jewellery.zafira.lk',
  '/images/jewellery-preview.svg',
  'obsidian',
  1,
  1
),
(
  'studio',
  'ZAFIRA STUDIO',
  'zafira.lk/studio',
  'CUSTOM SOFTWARE DEVELOPMENT',
  'Bespoke web applications, learning platforms, and scalable digital engineering.',
  'Explore Portfolio ↓',
  'section',
  'studio',
  '/images/studio-preview.svg',
  'classic',
  2,
  1
),
(
  'saas',
  'ZAFIRA SAAS',
  'zafira.lk/saas',
  'PROPRIETARY PRODUCTS',
  'In-house cloud applications and workflow automation tools built for real businesses.',
  'Browse SaaS Products ↓',
  'section',
  'saas',
  '/images/saas-preview.svg',
  'warm-gold',
  3,
  1
);
