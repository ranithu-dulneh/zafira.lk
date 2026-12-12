import { Hono } from 'hono';
import {
  clearSessionCookie,
  constantTimeEqual,
  isRequestAdmin,
  requireAdmin,
  setSessionCookie,
  signSessionToken,
  type WorkerEnv,
} from './auth';

interface FrontierRow {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  eyebrow: string;
  caption: string;
  cta_label: string;
  target_type: string;
  target_value: string;
  image_url: string;
  design_style: string;
  sort_order: number;
  is_published: number;
  created_at: string;
  updated_at: string;
}

interface ProjectRow {
  id: number;
  slug: string;
  title: string;
  category: string;
  status: string;
  summary: string;
  details: string;
  tech_stack: string;
  image_url: string;
  live_url: string;
  is_featured: number;
  is_published: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface SaasProductRow {
  id: number;
  slug: string;
  name: string;
  domain_label: string;
  app_url: string;
  docs_url: string;
  status: string;
  icon: string;
  tagline: string;
  features: string;
  preview_meta: string;
  image_url: string;
  is_flagship: number;
  show_on_hub: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface InquiryRow {
  id: number;
  branch: string;
  name: string;
  email: string;
  company: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

interface SettingRow {
  key: string;
  value: string;
}

interface MediaRow {
  id: string;
  filename: string;
  content_type: string;
  data: ArrayBuffer | Uint8Array | number[];
}

const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
  'image/gif',
]);
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

const VALID_BRANCHES = new Set(['jewellery', 'studio', 'saas', 'general']);
const VALID_SAAS_STATUSES = new Set(['live', 'beta', 'coming-soon']);
const VALID_INQUIRY_STATUSES = new Set(['new', 'reviewed', 'archived']);
const VALID_FRONTIER_STYLES = new Set(['classic', 'obsidian', 'warm-gold']);
const VALID_FRONTIER_TARGETS = new Set(['external', 'section']);

function safeParseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function serializeFrontier(row: FrontierRow) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    eyebrow: row.eyebrow,
    caption: row.caption,
    cta_label: row.cta_label,
    target_type: row.target_type,
    target_value: row.target_value,
    image_url: row.image_url,
    design_style: row.design_style,
    sort_order: row.sort_order,
    is_published: Boolean(row.is_published),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function serializeProject(row: ProjectRow) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    status: row.status,
    summary: row.summary,
    details: row.details,
    tech_stack: safeParseJson<string[]>(row.tech_stack, []),
    image_url: row.image_url,
    live_url: row.live_url,
    is_featured: Boolean(row.is_featured),
    is_published: Boolean(row.is_published),
    sort_order: row.sort_order,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function serializeSaasProduct(row: SaasProductRow) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    domain_label: row.domain_label,
    app_url: row.app_url,
    docs_url: row.docs_url,
    status: row.status,
    icon: row.icon,
    tagline: row.tagline,
    features: safeParseJson<string[]>(row.features, []),
    preview_meta: safeParseJson<Record<string, unknown>>(row.preview_meta, {}),
    image_url: row.image_url,
    is_flagship: Boolean(row.is_flagship),
    show_on_hub: Boolean(row.show_on_hub),
    sort_order: row.sort_order,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

async function getSettingsMap(db: D1Database): Promise<Record<string, string>> {
  const { results } = await db.prepare('SELECT key, value FROM site_settings').all<SettingRow>();
  const settings: Record<string, string> = {};
  for (const row of results) {
    settings[row.key] = row.value;
  }
  return settings;
}

const app = new Hono<{ Bindings: WorkerEnv }>();

// Health Check
app.get('/api/health', (c) => {
  return c.json({ ok: true, service: 'zafira-main-site' });
});

// Public Bootstrap
app.get('/api/bootstrap', async (c) => {
  const [settings, frontiersRes, projectsRes, saasRes] = await Promise.all([
    getSettingsMap(c.env.DB),
    c.env.DB.prepare(
      'SELECT * FROM frontiers WHERE is_published = 1 ORDER BY sort_order ASC, id ASC'
    ).all<FrontierRow>(),
    c.env.DB.prepare(
      'SELECT * FROM projects WHERE is_published = 1 ORDER BY is_featured DESC, sort_order ASC, id DESC'
    ).all<ProjectRow>(),
    c.env.DB.prepare(
      'SELECT * FROM saas_products ORDER BY is_flagship DESC, sort_order ASC, id ASC'
    ).all<SaasProductRow>(),
  ]);

  return c.json({
    settings,
    frontiers: frontiersRes.results.map(serializeFrontier),
    projects: projectsRes.results.map(serializeProject),
    saasProducts: saasRes.results.map(serializeSaasProduct),
  });
});

// Public Frontiers
app.get('/api/frontiers', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM frontiers WHERE is_published = 1 ORDER BY sort_order ASC, id ASC'
  ).all<FrontierRow>();
  return c.json({ frontiers: results.map(serializeFrontier) });
});

// Public Projects
app.get('/api/projects', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM projects WHERE is_published = 1 ORDER BY is_featured DESC, sort_order ASC, id DESC'
  ).all<ProjectRow>();
  return c.json({ projects: results.map(serializeProject) });
});

app.get('/api/projects/:slug', async (c) => {
  const slug = c.req.param('slug');
  const row = await c.env.DB.prepare(
    'SELECT * FROM projects WHERE slug = ? AND is_published = 1 LIMIT 1'
  )
    .bind(slug)
    .first<ProjectRow>();

  if (!row) {
    return c.json({ error: 'Project not found' }, 404);
  }
  return c.json({ project: serializeProject(row) });
});

// Public SaaS Products
app.get('/api/saas', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM saas_products ORDER BY is_flagship DESC, sort_order ASC, id ASC'
  ).all<SaasProductRow>();
  return c.json({ saasProducts: results.map(serializeSaasProduct) });
});

// Public Inquiries
app.post('/api/inquiries', async (c) => {
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  if (!body) {
    return c.json({ error: 'Invalid JSON payload' }, 400);
  }

  const branch = typeof body.branch === 'string' && VALID_BRANCHES.has(body.branch)
    ? body.branch
    : 'general';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const company = typeof body.company === 'string' ? body.company.trim() : '';
  const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (!name || !email || !message) {
    return c.json({ error: 'Name, email, and message are required.' }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return c.json({ error: 'Please provide a valid email address.' }, 400);
  }

  const result = await c.env.DB.prepare(
    'INSERT INTO inquiries (branch, name, email, company, subject, message) VALUES (?, ?, ?, ?, ?, ?)'
  )
    .bind(branch, name, email, company, subject, message)
    .run();

  return c.json(
    {
      ok: true,
      id: result.meta.last_row_id,
    },
    201
  );
});

// Public Media Serving (from D1 BLOB)
app.get('/api/media/:id', async (c) => {
  const id = c.req.param('id');
  const row = await c.env.DB.prepare(
    'SELECT id, filename, content_type, data FROM media WHERE id = ? LIMIT 1'
  )
    .bind(id)
    .first<MediaRow>();

  if (!row) {
    return c.json({ error: 'Media not found' }, 404);
  }

  const raw =
    row.data instanceof Uint8Array
      ? row.data
      : row.data instanceof ArrayBuffer
        ? new Uint8Array(row.data)
        : new Uint8Array(row.data);
  const body = new ArrayBuffer(raw.byteLength);
  new Uint8Array(body).set(raw);

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': row.content_type,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
});

// Admin Auth Routes
app.post('/api/admin/login', async (c) => {
  const body = await c.req.json<{ password?: string }>().catch(() => null);
  const password = body?.password ?? '';
  const expected = c.env.ADMIN_PASSWORD;
  const secret = c.env.SESSION_SECRET;

  if (!expected || !secret) {
    return c.json({ error: 'Admin authentication is not configured on the server.' }, 500);
  }

  const valid = await constantTimeEqual(password, expected);
  if (!valid) {
    return c.json({ error: 'Invalid admin password.' }, 401);
  }

  const token = await signSessionToken(secret);
  setSessionCookie(c, token);
  return c.json({ ok: true });
});

app.post('/api/admin/logout', (c) => {
  clearSessionCookie(c);
  return c.json({ ok: true });
});

app.get('/api/admin/me', async (c) => {
  const authenticated = await isRequestAdmin(c);
  if (!authenticated) {
    return c.json({ authenticated: false }, 401);
  }
  return c.json({ authenticated: true });
});

// Protect all other /api/admin/* endpoints
app.use('/api/admin/*', requireAdmin);

// Admin Projects CRUD
app.get('/api/admin/projects', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM projects ORDER BY is_featured DESC, sort_order ASC, id DESC'
  ).all<ProjectRow>();
  return c.json({ projects: results.map(serializeProject) });
});

app.post('/api/admin/projects', async (c) => {
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  if (!body) return c.json({ error: 'Invalid JSON payload' }, 400);

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const category = typeof body.category === 'string' ? body.category.trim() : '';
  const summary = typeof body.summary === 'string' ? body.summary.trim() : '';
  if (!title || !category || !summary) {
    return c.json({ error: 'Title, category, and summary are required.' }, 400);
  }

  const slug = slugify(typeof body.slug === 'string' && body.slug.trim() ? body.slug : title);
  if (!slug) return c.json({ error: 'Valid slug or title is required.' }, 400);

  const status = typeof body.status === 'string' && body.status.trim() ? body.status.trim() : 'Production';
  const details = typeof body.details === 'string' ? body.details.trim() : '';
  const techStack = Array.isArray(body.tech_stack)
    ? body.tech_stack.map((item) => String(item).trim()).filter(Boolean)
    : typeof body.tech_stack === 'string'
      ? body.tech_stack.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
  const imageUrl = typeof body.image_url === 'string' ? body.image_url.trim() : '';
  const liveUrl = typeof body.live_url === 'string' ? body.live_url.trim() : '';
  const isFeatured = body.is_featured ? 1 : 0;
  const isPublished = body.is_published === false ? 0 : 1;
  const sortOrder = typeof body.sort_order === 'number' ? body.sort_order : Number(body.sort_order) || 0;

  if (isFeatured === 1) {
    await c.env.DB.prepare('UPDATE projects SET is_featured = 0').run();
  }

  try {
    const res = await c.env.DB.prepare(
      `INSERT INTO projects (
        slug, title, category, status, summary, details, tech_stack, image_url, live_url, is_featured, is_published, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        slug,
        title,
        category,
        status,
        summary,
        details,
        JSON.stringify(techStack),
        imageUrl,
        liveUrl,
        isFeatured,
        isPublished,
        sortOrder
      )
      .run();

    const created = await c.env.DB.prepare('SELECT * FROM projects WHERE id = ?')
      .bind(res.meta.last_row_id)
      .first<ProjectRow>();

    return c.json({ project: created ? serializeProject(created) : null }, 201);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create project';
    return c.json({ error: message.includes('UNIQUE') ? 'Slug already exists.' : message }, 400);
  }
});

app.put('/api/admin/projects/:id', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) return c.json({ error: 'Invalid ID' }, 400);

  const existing = await c.env.DB.prepare('SELECT * FROM projects WHERE id = ?')
    .bind(id)
    .first<ProjectRow>();
  if (!existing) return c.json({ error: 'Project not found' }, 404);

  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  if (!body) return c.json({ error: 'Invalid JSON payload' }, 400);

  const title = typeof body.title === 'string' && body.title.trim() ? body.title.trim() : existing.title;
  const slug = typeof body.slug === 'string' && body.slug.trim() ? slugify(body.slug) : existing.slug;
  const category = typeof body.category === 'string' && body.category.trim() ? body.category.trim() : existing.category;
  const status = typeof body.status === 'string' && body.status.trim() ? body.status.trim() : existing.status;
  const summary = typeof body.summary === 'string' && body.summary.trim() ? body.summary.trim() : existing.summary;
  const details = typeof body.details === 'string' ? body.details.trim() : existing.details;
  const techStack = Array.isArray(body.tech_stack)
    ? JSON.stringify(body.tech_stack.map((item) => String(item).trim()).filter(Boolean))
    : typeof body.tech_stack === 'string'
      ? JSON.stringify(body.tech_stack.split(',').map((s) => s.trim()).filter(Boolean))
      : existing.tech_stack;
  const imageUrl = typeof body.image_url === 'string' ? body.image_url.trim() : existing.image_url;
  const liveUrl = typeof body.live_url === 'string' ? body.live_url.trim() : existing.live_url;
  const isFeatured = typeof body.is_featured === 'boolean' ? (body.is_featured ? 1 : 0) : existing.is_featured;
  const isPublished = typeof body.is_published === 'boolean' ? (body.is_published ? 1 : 0) : existing.is_published;
  const sortOrder = body.sort_order !== undefined ? Number(body.sort_order) || 0 : existing.sort_order;

  if (isFeatured === 1) {
    await c.env.DB.prepare('UPDATE projects SET is_featured = 0 WHERE id != ?').bind(id).run();
  }

  try {
    await c.env.DB.prepare(
      `UPDATE projects SET
        slug = ?, title = ?, category = ?, status = ?, summary = ?, details = ?,
        tech_stack = ?, image_url = ?, live_url = ?, is_featured = ?, is_published = ?,
        sort_order = ?, updated_at = datetime('now')
      WHERE id = ?`
    )
      .bind(
        slug,
        title,
        category,
        status,
        summary,
        details,
        techStack,
        imageUrl,
        liveUrl,
        isFeatured,
        isPublished,
        sortOrder,
        id
      )
      .run();

    const updated = await c.env.DB.prepare('SELECT * FROM projects WHERE id = ?')
      .bind(id)
      .first<ProjectRow>();

    return c.json({ project: updated ? serializeProject(updated) : null });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update project';
    return c.json({ error: message.includes('UNIQUE') ? 'Slug already exists.' : message }, 400);
  }
});

app.delete('/api/admin/projects/:id', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) return c.json({ error: 'Invalid ID' }, 400);

  await c.env.DB.prepare('DELETE FROM projects WHERE id = ?').bind(id).run();
  return c.json({ ok: true });
});

// Admin SaaS Products CRUD
app.get('/api/admin/saas', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM saas_products ORDER BY is_flagship DESC, sort_order ASC, id ASC'
  ).all<SaasProductRow>();
  return c.json({ saasProducts: results.map(serializeSaasProduct) });
});

app.post('/api/admin/saas', async (c) => {
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  if (!body) return c.json({ error: 'Invalid JSON payload' }, 400);

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const domainLabel = typeof body.domain_label === 'string' ? body.domain_label.trim() : '';
  const tagline = typeof body.tagline === 'string' ? body.tagline.trim() : '';
  if (!name || !domainLabel || !tagline) {
    return c.json({ error: 'Name, domain label, and tagline are required.' }, 400);
  }

  const slug = slugify(typeof body.slug === 'string' && body.slug.trim() ? body.slug : name);
  const appUrl = typeof body.app_url === 'string' ? body.app_url.trim() : '';
  const docsUrl = typeof body.docs_url === 'string' ? body.docs_url.trim() : '';
  const status = typeof body.status === 'string' && VALID_SAAS_STATUSES.has(body.status)
    ? body.status
    : 'live';
  const icon = typeof body.icon === 'string' && body.icon.trim() ? body.icon.trim() : 'hub';
  const features = Array.isArray(body.features)
    ? body.features.map((item) => String(item).trim()).filter(Boolean)
    : typeof body.features === 'string'
      ? body.features.split('\n').map((s) => s.trim()).filter(Boolean)
      : [];
  const previewMeta = typeof body.preview_meta === 'object' && body.preview_meta !== null
    ? body.preview_meta
    : typeof body.preview_meta === 'string'
      ? safeParseJson<Record<string, unknown>>(body.preview_meta, {})
      : {};
  const imageUrl = typeof body.image_url === 'string' ? body.image_url.trim() : '';
  const isFlagship = body.is_flagship ? 1 : 0;
  const showOnHub = body.show_on_hub === false ? 0 : 1;
  const sortOrder = typeof body.sort_order === 'number' ? body.sort_order : Number(body.sort_order) || 0;

  if (isFlagship === 1) {
    await c.env.DB.prepare('UPDATE saas_products SET is_flagship = 0').run();
  }

  try {
    const res = await c.env.DB.prepare(
      `INSERT INTO saas_products (
        slug, name, domain_label, app_url, docs_url, status, icon, tagline, features, preview_meta, image_url, is_flagship, show_on_hub, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        slug,
        name,
        domainLabel,
        appUrl,
        docsUrl,
        status,
        icon,
        tagline,
        JSON.stringify(features),
        JSON.stringify(previewMeta),
        imageUrl,
        isFlagship,
        showOnHub,
        sortOrder
      )
      .run();

    const created = await c.env.DB.prepare('SELECT * FROM saas_products WHERE id = ?')
      .bind(res.meta.last_row_id)
      .first<SaasProductRow>();

    return c.json({ saasProduct: created ? serializeSaasProduct(created) : null }, 201);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create SaaS product';
    return c.json({ error: message.includes('UNIQUE') ? 'Slug already exists.' : message }, 400);
  }
});

app.put('/api/admin/saas/:id', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) return c.json({ error: 'Invalid ID' }, 400);

  const existing = await c.env.DB.prepare('SELECT * FROM saas_products WHERE id = ?')
    .bind(id)
    .first<SaasProductRow>();
  if (!existing) return c.json({ error: 'SaaS product not found' }, 404);

  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  if (!body) return c.json({ error: 'Invalid JSON payload' }, 400);

  const name = typeof body.name === 'string' && body.name.trim() ? body.name.trim() : existing.name;
  const slug = typeof body.slug === 'string' && body.slug.trim() ? slugify(body.slug) : existing.slug;
  const domainLabel = typeof body.domain_label === 'string' && body.domain_label.trim()
    ? body.domain_label.trim()
    : existing.domain_label;
  const appUrl = typeof body.app_url === 'string' ? body.app_url.trim() : existing.app_url;
  const docsUrl = typeof body.docs_url === 'string' ? body.docs_url.trim() : existing.docs_url;
  const status = typeof body.status === 'string' && VALID_SAAS_STATUSES.has(body.status)
    ? body.status
    : existing.status;
  const icon = typeof body.icon === 'string' && body.icon.trim() ? body.icon.trim() : existing.icon;
  const tagline = typeof body.tagline === 'string' && body.tagline.trim() ? body.tagline.trim() : existing.tagline;
  const features = Array.isArray(body.features)
    ? JSON.stringify(body.features.map((item) => String(item).trim()).filter(Boolean))
    : typeof body.features === 'string'
      ? JSON.stringify(body.features.split('\n').map((s) => s.trim()).filter(Boolean))
      : existing.features;
  const previewMeta = typeof body.preview_meta === 'object' && body.preview_meta !== null
    ? JSON.stringify(body.preview_meta)
    : typeof body.preview_meta === 'string'
      ? body.preview_meta
      : existing.preview_meta;
  const imageUrl = typeof body.image_url === 'string' ? body.image_url.trim() : existing.image_url;
  const isFlagship = typeof body.is_flagship === 'boolean' ? (body.is_flagship ? 1 : 0) : existing.is_flagship;
  const showOnHub = typeof body.show_on_hub === 'boolean' ? (body.show_on_hub ? 1 : 0) : existing.show_on_hub;
  const sortOrder = body.sort_order !== undefined ? Number(body.sort_order) || 0 : existing.sort_order;

  if (isFlagship === 1) {
    await c.env.DB.prepare('UPDATE saas_products SET is_flagship = 0 WHERE id != ?').bind(id).run();
  }

  try {
    await c.env.DB.prepare(
      `UPDATE saas_products SET
        slug = ?, name = ?, domain_label = ?, app_url = ?, docs_url = ?, status = ?,
        icon = ?, tagline = ?, features = ?, preview_meta = ?, image_url = ?,
        is_flagship = ?, show_on_hub = ?, sort_order = ?, updated_at = datetime('now')
      WHERE id = ?`
    )
      .bind(
        slug,
        name,
        domainLabel,
        appUrl,
        docsUrl,
        status,
        icon,
        tagline,
        features,
        previewMeta,
        imageUrl,
        isFlagship,
        showOnHub,
        sortOrder,
        id
      )
      .run();

    const updated = await c.env.DB.prepare('SELECT * FROM saas_products WHERE id = ?')
      .bind(id)
      .first<SaasProductRow>();

    return c.json({ saasProduct: updated ? serializeSaasProduct(updated) : null });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update SaaS product';
    return c.json({ error: message.includes('UNIQUE') ? 'Slug already exists.' : message }, 400);
  }
});

app.delete('/api/admin/saas/:id', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) return c.json({ error: 'Invalid ID' }, 400);

  await c.env.DB.prepare('DELETE FROM saas_products WHERE id = ?').bind(id).run();
  return c.json({ ok: true });
});

// Admin Frontiers CRUD
app.get('/api/admin/frontiers', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM frontiers ORDER BY sort_order ASC, id ASC'
  ).all<FrontierRow>();
  return c.json({ frontiers: results.map(serializeFrontier) });
});

app.post('/api/admin/frontiers', async (c) => {
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  if (!body) return c.json({ error: 'Invalid JSON payload' }, 400);

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const subtitle = typeof body.subtitle === 'string' ? body.subtitle.trim() : '';
  const eyebrow = typeof body.eyebrow === 'string' ? body.eyebrow.trim() : '';
  const caption = typeof body.caption === 'string' ? body.caption.trim() : '';
  const ctaLabel = typeof body.cta_label === 'string' && body.cta_label.trim()
    ? body.cta_label.trim()
    : 'Explore →';
  const targetType = typeof body.target_type === 'string' && VALID_FRONTIER_TARGETS.has(body.target_type)
    ? body.target_type
    : 'section';
  const targetValue = typeof body.target_value === 'string' && body.target_value.trim()
    ? body.target_value.trim()
    : 'studio';
  const designStyle = typeof body.design_style === 'string' && VALID_FRONTIER_STYLES.has(body.design_style)
    ? body.design_style
    : 'classic';

  if (!title || !subtitle || !eyebrow || !caption) {
    return c.json({ error: 'Title, subtitle, eyebrow, and caption are required.' }, 400);
  }

  const slug = slugify(typeof body.slug === 'string' && body.slug.trim() ? body.slug : title);
  if (!slug) return c.json({ error: 'Valid slug or title is required.' }, 400);

  const imageUrl = typeof body.image_url === 'string' ? body.image_url.trim() : '';
  const sortOrder = typeof body.sort_order === 'number' ? body.sort_order : Number(body.sort_order) || 0;
  const isPublished = body.is_published === false ? 0 : 1;

  try {
    const res = await c.env.DB.prepare(
      `INSERT INTO frontiers (
        slug, title, subtitle, eyebrow, caption, cta_label, target_type, target_value, image_url, design_style, sort_order, is_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        slug,
        title,
        subtitle,
        eyebrow,
        caption,
        ctaLabel,
        targetType,
        targetValue,
        imageUrl,
        designStyle,
        sortOrder,
        isPublished
      )
      .run();

    const created = await c.env.DB.prepare('SELECT * FROM frontiers WHERE id = ?')
      .bind(res.meta.last_row_id)
      .first<FrontierRow>();

    return c.json({ frontier: created ? serializeFrontier(created) : null }, 201);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create frontier';
    return c.json({ error: message.includes('UNIQUE') ? 'Slug already exists.' : message }, 400);
  }
});

app.put('/api/admin/frontiers/:id', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) return c.json({ error: 'Invalid ID' }, 400);

  const existing = await c.env.DB.prepare('SELECT * FROM frontiers WHERE id = ?')
    .bind(id)
    .first<FrontierRow>();
  if (!existing) return c.json({ error: 'Frontier not found' }, 404);

  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  if (!body) return c.json({ error: 'Invalid JSON payload' }, 400);

  const title = typeof body.title === 'string' && body.title.trim() ? body.title.trim() : existing.title;
  const slug = typeof body.slug === 'string' && body.slug.trim() ? slugify(body.slug) : existing.slug;
  const subtitle = typeof body.subtitle === 'string' && body.subtitle.trim() ? body.subtitle.trim() : existing.subtitle;
  const eyebrow = typeof body.eyebrow === 'string' && body.eyebrow.trim() ? body.eyebrow.trim() : existing.eyebrow;
  const caption = typeof body.caption === 'string' && body.caption.trim() ? body.caption.trim() : existing.caption;
  const ctaLabel = typeof body.cta_label === 'string' && body.cta_label.trim() ? body.cta_label.trim() : existing.cta_label;
  const targetType = typeof body.target_type === 'string' && VALID_FRONTIER_TARGETS.has(body.target_type)
    ? body.target_type
    : existing.target_type;
  const targetValue = typeof body.target_value === 'string' && body.target_value.trim()
    ? body.target_value.trim()
    : existing.target_value;
  const imageUrl = typeof body.image_url === 'string' ? body.image_url.trim() : existing.image_url;
  const designStyle = typeof body.design_style === 'string' && VALID_FRONTIER_STYLES.has(body.design_style)
    ? body.design_style
    : existing.design_style;
  const sortOrder = body.sort_order !== undefined ? Number(body.sort_order) || 0 : existing.sort_order;
  const isPublished = typeof body.is_published === 'boolean' ? (body.is_published ? 1 : 0) : existing.is_published;

  try {
    await c.env.DB.prepare(
      `UPDATE frontiers SET
        slug = ?, title = ?, subtitle = ?, eyebrow = ?, caption = ?, cta_label = ?,
        target_type = ?, target_value = ?, image_url = ?, design_style = ?,
        sort_order = ?, is_published = ?, updated_at = datetime('now')
      WHERE id = ?`
    )
      .bind(
        slug,
        title,
        subtitle,
        eyebrow,
        caption,
        ctaLabel,
        targetType,
        targetValue,
        imageUrl,
        designStyle,
        sortOrder,
        isPublished,
        id
      )
      .run();

    const updated = await c.env.DB.prepare('SELECT * FROM frontiers WHERE id = ?')
      .bind(id)
      .first<FrontierRow>();

    return c.json({ frontier: updated ? serializeFrontier(updated) : null });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update frontier';
    return c.json({ error: message.includes('UNIQUE') ? 'Slug already exists.' : message }, 400);
  }
});

app.delete('/api/admin/frontiers/:id', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) return c.json({ error: 'Invalid ID' }, 400);

  await c.env.DB.prepare('DELETE FROM frontiers WHERE id = ?').bind(id).run();
  return c.json({ ok: true });
});

// Admin Inquiries
app.get('/api/admin/inquiries', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM inquiries ORDER BY id DESC'
  ).all<InquiryRow>();
  return c.json({ inquiries: results });
});

app.patch('/api/admin/inquiries/:id', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) return c.json({ error: 'Invalid ID' }, 400);

  const body = await c.req.json<{ status?: string }>().catch(() => null);
  const status = body?.status ?? '';
  if (!VALID_INQUIRY_STATUSES.has(status)) {
    return c.json({ error: 'Invalid status' }, 400);
  }

  await c.env.DB.prepare('UPDATE inquiries SET status = ? WHERE id = ?').bind(status, id).run();
  return c.json({ ok: true });
});

app.delete('/api/admin/inquiries/:id', async (c) => {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) return c.json({ error: 'Invalid ID' }, 400);

  await c.env.DB.prepare('DELETE FROM inquiries WHERE id = ?').bind(id).run();
  return c.json({ ok: true });
});

// Admin Settings
app.get('/api/admin/settings', async (c) => {
  const settings = await getSettingsMap(c.env.DB);
  return c.json({ settings });
});

app.put('/api/admin/settings', async (c) => {
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  if (!body) return c.json({ error: 'Invalid JSON payload' }, 400);

  const allowedKeys = [
    'jewellery_url',
    'studio_email',
    'support_email',
    'hub_headline',
    'hub_subtitle',
  ];

  const statements: D1PreparedStatement[] = [];
  for (const key of allowedKeys) {
    if (typeof body[key] === 'string') {
      statements.push(
        c.env.DB.prepare(
          'INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
        ).bind(key, body[key].trim())
      );
    }
  }

  if (statements.length > 0) {
    await c.env.DB.batch(statements);
  }

  const settings = await getSettingsMap(c.env.DB);
  return c.json({ settings });
});

// Admin Media Upload (stored in D1 media table)
app.post('/api/admin/media', async (c) => {
  const formData = await c.req.formData().catch(() => null);
  if (!formData) {
    return c.json({ error: 'Multipart form-data required.' }, 400);
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return c.json({ error: 'Missing file field.' }, 400);
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return c.json({ error: 'Unsupported image type. Use PNG, JPEG, WebP, GIF, or SVG.' }, 400);
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return c.json({ error: 'Image exceeds 2 MB limit.' }, 400);
  }

  const id = crypto.randomUUID();
  const buffer = await file.arrayBuffer();

  await c.env.DB.prepare(
    'INSERT INTO media (id, filename, content_type, data) VALUES (?, ?, ?, ?)'
  )
    .bind(id, file.name || `${id}.bin`, file.type, buffer)
    .run();

  return c.json({ id, url: `/api/media/${id}` }, 201);
});

// Static Assets / SPA Fallback
app.all('*', (c) => {
  return c.env.ASSETS.fetch(c.req.raw);
});

export default app;
