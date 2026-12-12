import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  checkAdminSession,
  createFrontier,
  createProject,
  createSaasProduct,
  deleteFrontier,
  deleteInquiry,
  deleteProject,
  deleteSaasProduct,
  fetchAdminFrontiers,
  fetchAdminInquiries,
  fetchAdminProjects,
  fetchAdminSaas,
  fetchAdminSettings,
  loginAdmin,
  logoutAdmin,
  updateAdminSettings,
  updateFrontier,
  updateInquiryStatus,
  updateProject,
  updateSaasProduct,
  uploadAdminMedia,
} from '../api';
import type {
  Frontier,
  FrontierDesignStyle,
  FrontierTargetType,
  Inquiry,
  InquiryBranch,
  InquiryStatus,
  Project,
  SaasProduct,
  SaasStatus,
  SiteSettings,
} from '../types';

interface AdminPageProps {
  onDataChanged: () => void;
}

type AdminTab = 'frontiers' | 'projects' | 'saas' | 'inquiries' | 'settings';

const FRONTIER_STYLE_OPTIONS: Array<{
  value: FrontierDesignStyle;
  label: string;
  desc: string;
  swatchClass: string;
}> = [
  {
    value: 'classic',
    label: 'Classic Ivory',
    desc: 'Crisp white card with hairline border & charcoal ink',
    swatchClass: 'bg-surface-container border-outline-variant',
  },
  {
    value: 'obsidian',
    label: 'Obsidian Luxury',
    desc: 'Deep charcoal card with champagne gold highlights',
    swatchClass: 'bg-[#171614] border-[#332F2A]',
  },
  {
    value: 'warm-gold',
    label: 'Warm Gold',
    desc: 'Luminous parchment tint with antique bronze frame',
    swatchClass: 'bg-[#FBF6EC] border-[#A4814C]',
  },
];

const SAAS_ICONS = [
  'contacts_product',
  'account_tree',
  'monitoring',
  'inbox',
  'hub',
  'bolt',
  'inventory_2',
  'payments',
  'analytics',
  'cloud_sync',
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function AdminPage({ onDataChanged }: AdminPageProps) {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('frontiers');
  const [toast, setToast] = useState('');
  const [errorBanner, setErrorBanner] = useState('');

  const [frontiers, setFrontiers] = useState<Frontier[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [saasProducts, setSaasProducts] = useState<SaasProduct[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({
    jewellery_url: 'https://jewellery.zafira.lk',
    studio_email: 'studio@zafira.lk',
    support_email: 'support@zafira.lk',
    hub_headline: 'One brand. Distinct frontiers.',
    hub_subtitle: '',
  });

  // Frontier Editor state
  const [editingFrontier, setEditingFrontier] = useState<Frontier | null>(null);
  const [showFrontierForm, setShowFrontierForm] = useState(false);
  const [fTitle, setFTitle] = useState('');
  const [fSlug, setFSlug] = useState('');
  const [fSlugManual, setFSlugManual] = useState(false);
  const [fSubtitle, setFSubtitle] = useState('');
  const [fEyebrow, setFEyebrow] = useState('');
  const [fCaption, setFCaption] = useState('');
  const [fCtaLabel, setFCtaLabel] = useState('');
  const [fTargetType, setFTargetType] = useState<FrontierTargetType>('section');
  const [fTargetValue, setFTargetValue] = useState('studio');
  const [fImageUrl, setFImageUrl] = useState('');
  const [fDesignStyle, setFDesignStyle] = useState<FrontierDesignStyle>('classic');
  const [fSortOrder, setFSortOrder] = useState(0);
  const [fPublished, setFPublished] = useState(true);
  const [fUploading, setFUploading] = useState(false);
  const [fSaving, setFSaving] = useState(false);

  // Project Editor state
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [pTitle, setPTitle] = useState('');
  const [pSlug, setPSlug] = useState('');
  const [pSlugManual, setPSlugManual] = useState(false);
  const [pCategory, setPCategory] = useState('Enterprise');
  const [pStatus, setPStatus] = useState('Production');
  const [pSummary, setPSummary] = useState('');
  const [pDetails, setPDetails] = useState('');
  const [pTechStack, setPTechStack] = useState('');
  const [pImageUrl, setPImageUrl] = useState('');
  const [pLiveUrl, setPLiveUrl] = useState('');
  const [pSortOrder, setPSortOrder] = useState(0);
  const [pFeatured, setPFeatured] = useState(false);
  const [pPublished, setPPublished] = useState(true);
  const [pUploading, setPUploading] = useState(false);
  const [pSaving, setPSaving] = useState(false);

  // SaaS Editor state
  const [editingSaas, setEditingSaas] = useState<SaasProduct | null>(null);
  const [showSaasForm, setShowSaasForm] = useState(false);
  const [sName, setSName] = useState('');
  const [sSlug, setSSlug] = useState('');
  const [sSlugManual, setSSlugManual] = useState(false);
  const [sDomainLabel, setSDomainLabel] = useState('');
  const [sAppUrl, setSAppUrl] = useState('');
  const [sDocsUrl, setSDocsUrl] = useState('');
  const [sStatus, setSStatus] = useState<SaasStatus>('live');
  const [sIcon, setSIcon] = useState('hub');
  const [sTagline, setSTagline] = useState('');
  const [sHubSummary, setSHubSummary] = useState('');
  const [sFeatures, setSFeatures] = useState('');
  const [sImageUrl, setSImageUrl] = useState('');
  const [sSortOrder, setSSortOrder] = useState(0);
  const [sFlagship, setSFlagship] = useState(false);
  const [sShowOnHub, setSShowOnHub] = useState(true);
  const [sUploading, setSUploading] = useState(false);
  const [sSaving, setSSaving] = useState(false);

  // Inquiries Filter
  const [inquiryFilter, setInquiryFilter] = useState<'all' | InquiryBranch>('all');

  // Settings Save
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    document.title = 'ZAFIRA ADMIN — Content & Ecosystem Manager';
  }, []);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    setErrorBanner('');
    setTimeout(() => setToast(''), 3500);
  }, []);

  const loadAllAdminData = useCallback(async () => {
    try {
      const [fRes, pRes, sRes, iRes, stRes] = await Promise.all([
        fetchAdminFrontiers(),
        fetchAdminProjects(),
        fetchAdminSaas(),
        fetchAdminInquiries(),
        fetchAdminSettings(),
      ]);
      setFrontiers(fRes.frontiers);
      setProjects(pRes.projects);
      setSaasProducts(sRes.saasProducts);
      setInquiries(iRes.inquiries);
      setSettings(stRes.settings);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to load admin data');
    }
  }, []);

  useEffect(() => {
    checkAdminSession()
      .then(() => {
        setAuthenticated(true);
        return loadAllAdminData();
      })
      .catch(() => {
        setAuthenticated(false);
      })
      .finally(() => {
        setCheckingAuth(false);
      });
  }, [loadAllAdminData]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      await loginAdmin(password);
      setAuthenticated(true);
      setPassword('');
      await loadAllAdminData();
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await logoutAdmin().catch(() => {});
    setAuthenticated(false);
  }

  // Frontier Form Helpers
  function openNewFrontier() {
    setEditingFrontier(null);
    setFTitle('');
    setFSlug('');
    setFSlugManual(false);
    setFSubtitle('');
    setFEyebrow('');
    setFCaption('');
    setFCtaLabel('Explore →');
    setFTargetType('section');
    setFTargetValue('studio');
    setFImageUrl('');
    setFDesignStyle('classic');
    setFSortOrder(frontiers.length + 1);
    setFPublished(true);
    setShowFrontierForm(true);
  }

  function openEditFrontier(frontier: Frontier) {
    setEditingFrontier(frontier);
    setFTitle(frontier.title);
    setFSlug(frontier.slug);
    setFSlugManual(true);
    setFSubtitle(frontier.subtitle);
    setFEyebrow(frontier.eyebrow);
    setFCaption(frontier.caption);
    setFCtaLabel(frontier.cta_label);
    setFTargetType(frontier.target_type);
    setFTargetValue(frontier.target_value);
    setFImageUrl(frontier.image_url);
    setFDesignStyle(frontier.design_style);
    setFSortOrder(frontier.sort_order);
    setFPublished(frontier.is_published);
    setShowFrontierForm(true);
  }

  async function handleFrontierUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFUploading(true);
    setErrorBanner('');
    try {
      const { url } = await uploadAdminMedia(file);
      setFImageUrl(url);
      flash('Frontier image uploaded.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setFUploading(false);
      e.target.value = '';
    }
  }

  async function handleSaveFrontier(e: FormEvent) {
    e.preventDefault();
    setFSaving(true);
    setErrorBanner('');
    const payload = {
      title: fTitle,
      slug: fSlug || slugify(fTitle),
      subtitle: fSubtitle,
      eyebrow: fEyebrow,
      caption: fCaption,
      cta_label: fCtaLabel,
      target_type: fTargetType,
      target_value: fTargetValue,
      image_url: fImageUrl,
      design_style: fDesignStyle,
      sort_order: Number(fSortOrder) || 0,
      is_published: fPublished,
    };

    try {
      if (editingFrontier) {
        await updateFrontier(editingFrontier.id, payload);
        flash('Frontier updated.');
      } else {
        await createFrontier(payload);
        flash('Frontier created.');
      }
      setShowFrontierForm(false);
      await loadAllAdminData();
      onDataChanged();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to save frontier.');
    } finally {
      setFSaving(false);
    }
  }

  async function handleDeleteFrontier(frontier: Frontier) {
    if (!window.confirm(`Delete frontier "${frontier.title}"?`)) return;
    try {
      await deleteFrontier(frontier.id);
      flash('Frontier deleted.');
      await loadAllAdminData();
      onDataChanged();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to delete frontier.');
    }
  }

  // Project Form Helpers
  function openNewProject() {
    setEditingProject(null);
    setPTitle('');
    setPSlug('');
    setPSlugManual(false);
    setPCategory('Enterprise');
    setPStatus('Production');
    setPSummary('');
    setPDetails('');
    setPTechStack('Next.js, TypeScript');
    setPImageUrl('');
    setPLiveUrl('');
    setPSortOrder(projects.length + 1);
    setPFeatured(false);
    setPPublished(true);
    setShowProjectForm(true);
  }

  function openEditProject(project: Project) {
    setEditingProject(project);
    setPTitle(project.title);
    setPSlug(project.slug);
    setPSlugManual(true);
    setPCategory(project.category);
    setPStatus(project.status);
    setPSummary(project.summary);
    setPDetails(project.details);
    setPTechStack(project.tech_stack.join(', '));
    setPImageUrl(project.image_url);
    setPLiveUrl(project.live_url);
    setPSortOrder(project.sort_order);
    setPFeatured(project.is_featured);
    setPPublished(project.is_published);
    setShowProjectForm(true);
  }

  async function handleProjectUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPUploading(true);
    setErrorBanner('');
    try {
      const { url } = await uploadAdminMedia(file);
      setPImageUrl(url);
      flash('Cover image uploaded.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setPUploading(false);
      e.target.value = '';
    }
  }

  async function handleSaveProject(e: FormEvent) {
    e.preventDefault();
    setPSaving(true);
    setErrorBanner('');
    const payload = {
      title: pTitle,
      slug: pSlug || slugify(pTitle),
      category: pCategory,
      status: pStatus,
      summary: pSummary,
      details: pDetails,
      tech_stack: pTechStack
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      image_url: pImageUrl,
      live_url: pLiveUrl,
      sort_order: Number(pSortOrder) || 0,
      is_featured: pFeatured,
      is_published: pPublished,
    };

    try {
      if (editingProject) {
        await updateProject(editingProject.id, payload);
        flash('Project updated.');
      } else {
        await createProject(payload);
        flash('Project created.');
      }
      setShowProjectForm(false);
      await loadAllAdminData();
      onDataChanged();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setPSaving(false);
    }
  }

  async function handleDeleteProject(project: Project) {
    if (!window.confirm(`Delete project "${project.title}"?`)) return;
    try {
      await deleteProject(project.id);
      flash('Project deleted.');
      await loadAllAdminData();
      onDataChanged();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to delete project.');
    }
  }

  // SaaS Form Helpers
  function openNewSaas() {
    setEditingSaas(null);
    setSName('');
    setSSlug('');
    setSSlugManual(false);
    setSDomainLabel('');
    setSAppUrl('');
    setSDocsUrl('');
    setSStatus('live');
    setSIcon('hub');
    setSTagline('');
    setSHubSummary('');
    setSFeatures('');
    setSImageUrl('');
    setSSortOrder(saasProducts.length + 1);
    setSFlagship(false);
    setSShowOnHub(true);
    setShowSaasForm(true);
  }

  function openEditSaas(product: SaasProduct) {
    setEditingSaas(product);
    setSName(product.name);
    setSSlug(product.slug);
    setSSlugManual(true);
    setSDomainLabel(product.domain_label);
    setSAppUrl(product.app_url);
    setSDocsUrl(product.docs_url);
    setSStatus(product.status);
    setSIcon(product.icon || 'hub');
    setSTagline(product.tagline);
    setSHubSummary(product.preview_meta?.hubSummary || '');
    setSFeatures(product.features.join('\n'));
    setSImageUrl(product.image_url);
    setSSortOrder(product.sort_order);
    setSFlagship(product.is_flagship);
    setSShowOnHub(product.show_on_hub);
    setShowSaasForm(true);
  }

  async function handleSaasUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSUploading(true);
    setErrorBanner('');
    try {
      const { url } = await uploadAdminMedia(file);
      setSImageUrl(url);
      flash('Product preview image uploaded.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setSUploading(false);
      e.target.value = '';
    }
  }

  async function handleSaveSaas(e: FormEvent) {
    e.preventDefault();
    setSSaving(true);
    setErrorBanner('');
    const mergedMeta = {
      ...(editingSaas?.preview_meta ?? {}),
      hubSummary: sHubSummary.trim() || undefined,
    };

    const payload = {
      name: sName,
      slug: sSlug || slugify(sName),
      domain_label: sDomainLabel,
      app_url: sAppUrl,
      docs_url: sDocsUrl,
      status: sStatus,
      icon: sIcon,
      tagline: sTagline,
      features: sFeatures
        .split('\n')
        .map((f) => f.trim())
        .filter(Boolean),
      preview_meta: mergedMeta,
      image_url: sImageUrl,
      sort_order: Number(sSortOrder) || 0,
      is_flagship: sFlagship,
      show_on_hub: sShowOnHub,
    };

    try {
      if (editingSaas) {
        await updateSaasProduct(editingSaas.id, payload);
        flash('SaaS product updated.');
      } else {
        await createSaasProduct(payload);
        flash('SaaS product created.');
      }
      setShowSaasForm(false);
      await loadAllAdminData();
      onDataChanged();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to save SaaS product.');
    } finally {
      setSSaving(false);
    }
  }

  async function handleDeleteSaas(product: SaasProduct) {
    if (!window.confirm(`Delete SaaS product "${product.name}"?`)) return;
    try {
      await deleteSaasProduct(product.id);
      flash('SaaS product deleted.');
      await loadAllAdminData();
      onDataChanged();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to delete SaaS product.');
    }
  }

  async function handleInquiryStatusChange(id: number, status: InquiryStatus) {
    try {
      await updateInquiryStatus(id, status);
      setInquiries((prev) => prev.map((inq) => (inq.id === id ? { ...inq, status } : inq)));
      flash('Inquiry status updated.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to update inquiry.');
    }
  }

  async function handleDeleteInquiry(id: number) {
    if (!window.confirm('Delete this inquiry?')) return;
    try {
      await deleteInquiry(id);
      setInquiries((prev) => prev.filter((inq) => inq.id !== id));
      flash('Inquiry deleted.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to delete inquiry.');
    }
  }

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setErrorBanner('');
    try {
      const res = await updateAdminSettings(settings);
      setSettings(res.settings);
      flash('Site settings saved.');
      onDataChanged();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSavingSettings(false);
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <span className="font-mono text-mono-sm text-on-surface-variant">
          Verifying admin session...
        </span>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-surface">
        <header className="w-full border-b border-outline-variant bg-surface">
          <div className="max-w-7xl mx-auto px-page-margin py-gutter-md flex items-center justify-between">
            <span className="font-display text-headline-md tracking-widest text-on-surface">
              ZAFIRA ADMIN
            </span>
            <Link
              to="/"
              className="font-mono text-mono-sm text-on-surface-variant hover:text-on-surface transition-colors"
            >
              ← Return to zafira.lk
            </Link>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-page-margin py-gutter-xl">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-md rounded-md border border-outline-variant bg-surface-container p-gutter-xl flex flex-col gap-gutter-lg"
          >
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-micro uppercase text-accent">
                PROTECTED ACCESS
              </span>
              <h1 className="font-headline text-headline-lg text-on-surface">
                Sign in to Admin Panel
              </h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Manage Zafira Studio case studies, SaaS product links, inquiries, and hub settings.
              </p>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="admin-password"
                className="font-label text-label-micro uppercase text-on-surface-variant"
              >
                Admin Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            {loginError && (
              <p className="font-body text-body-md text-red-700" role="alert">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-accent disabled:opacity-60 transition-colors duration-state-change cursor-pointer"
            >
              {loggingIn ? 'Authenticating...' : 'Sign In →'}
            </button>
          </form>
        </main>

        <footer className="w-full border-t border-outline-variant bg-surface py-gutter-md text-center">
          <span className="font-mono text-mono-sm text-on-surface-variant">
            ZAFIRA.LK • Cloudflare Workers + D1
          </span>
        </footer>
      </div>
    );
  }

  const filteredInquiries =
    inquiryFilter === 'all'
      ? inquiries
      : inquiries.filter((inq) => inq.branch === inquiryFilter);

  const newInquiryCount = inquiries.filter((i) => i.status === 'new').length;

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      {/* Admin Header */}
      <header className="w-full border-b border-outline-variant bg-surface-container">
        <div className="max-w-7xl mx-auto px-page-margin py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-baseline gap-gutter-md">
            <span className="font-display text-headline-md tracking-widest text-on-surface">
              ZAFIRA ADMIN
            </span>
            <span className="font-mono text-mono-sm text-on-surface-variant">
              Content &amp; Ecosystem Manager
            </span>
          </div>

          <div className="flex items-center gap-gutter-md">
            <Link
              to="/"
              className="rounded-full border border-outline-variant px-gutter-md py-gutter-xs font-label text-label-lg text-on-surface hover:border-primary transition-colors duration-state-change"
            >
              View Live Site →
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-outline-variant px-gutter-md py-gutter-xs font-label text-label-lg text-on-surface-variant hover:border-primary hover:text-on-surface transition-colors duration-state-change cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="max-w-7xl mx-auto px-page-margin flex flex-wrap gap-gutter-lg border-t border-outline-variant">
          {(
            [
              { id: 'frontiers', label: `Frontiers (${frontiers.length})` },
              { id: 'projects', label: `Studio Projects (${projects.length})` },
              { id: 'saas', label: `SaaS Products (${saasProducts.length})` },
              {
                id: 'inquiries',
                label: `Inquiries (${inquiries.length})${newInquiryCount > 0 ? ` • ${newInquiryCount} new` : ''}`,
              },
              { id: 'settings', label: 'Site Settings' },
            ] as Array<{ id: AdminTab; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`py-gutter-md border-b-2 font-label text-label-lg transition-colors duration-state-change cursor-pointer ${
                tab === item.id
                  ? 'border-primary text-on-surface'
                  : 'border-transparent text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-lg">
        {toast && (
          <div className="rounded border border-outline-variant bg-status-live-bg px-gutter-md py-gutter-sm font-body text-body-md text-status-live">
            {toast}
          </div>
        )}
        {errorBanner && (
          <div
            role="alert"
            className="rounded border border-red-300 bg-red-50 px-gutter-md py-gutter-sm font-body text-body-md text-red-800"
          >
            {errorBanner}
          </div>
        )}

        {/* TAB 0: FRONTIERS */}
        {tab === 'frontiers' && (
          <section className="flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <h1 className="font-headline text-headline-lg text-on-surface">
                  Venture Hub Frontiers
                </h1>
                <p className="font-body text-body-md text-on-surface-variant">
                  Customize frontier card designs, captions, eyebrows, links, and cover images shown on zafira.lk.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewFrontier}
                className="rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change cursor-pointer"
              >
                + Add Frontier
              </button>
            </div>

            {showFrontierForm && (
              <form
                onSubmit={handleSaveFrontier}
                className="rounded-md border border-outline-variant bg-surface-container p-gutter-xl flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
                  <h2 className="font-title text-headline-md text-on-surface">
                    {editingFrontier ? `Edit: ${editingFrontier.title}` : 'New Frontier Card'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowFrontierForm(false)}
                    className="font-mono text-mono-sm text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    Close ✕
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={fTitle}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFTitle(val);
                        if (!fSlugManual) setFSlug(slugify(val));
                      }}
                      placeholder="ZAFIRA JEWELLERY"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                    />
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Slug *
                    </label>
                    <input
                      type="text"
                      required
                      value={fSlug}
                      onChange={(e) => {
                        setFSlugManual(true);
                        setFSlug(slugify(e.target.value));
                      }}
                      placeholder="jewellery"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                    />
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Subtitle / Domain *
                    </label>
                    <input
                      type="text"
                      required
                      value={fSubtitle}
                      onChange={(e) => setFSubtitle(e.target.value)}
                      placeholder="jewellery.zafira.lk"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Eyebrow Label *
                    </label>
                    <input
                      type="text"
                      required
                      value={fEyebrow}
                      onChange={(e) => setFEyebrow(e.target.value)}
                      placeholder="FINE RETAIL & ATELIER"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                    />
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Button CTA Label *
                    </label>
                    <input
                      type="text"
                      required
                      value={fCtaLabel}
                      onChange={(e) => setFCtaLabel(e.target.value)}
                      placeholder="Visit Online Store →"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label className="font-label text-label-micro uppercase text-on-surface-variant">
                    Caption / Description *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={fCaption}
                    onChange={(e) => setFCaption(e.target.value)}
                    placeholder="Timeless handcrafted fine jewellery, curated collections, and everyday elegance."
                    className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                  />
                </div>

                {/* Design Style Swatch Selector */}
                <div className="flex flex-col gap-gutter-xs">
                  <label className="font-label text-label-micro uppercase text-on-surface-variant">
                    Card Design Style
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                    {FRONTIER_STYLE_OPTIONS.map((opt) => {
                      const active = fDesignStyle === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setFDesignStyle(opt.value)}
                          className={`text-left rounded-md border p-gutter-md transition-all duration-state-change cursor-pointer ${
                            active
                              ? 'border-primary bg-surface'
                              : 'border-outline-variant bg-surface-container hover:border-accent'
                          }`}
                        >
                          <div className="flex items-center gap-gutter-sm">
                            <span
                              className={`inline-block w-5 h-5 rounded-full border ${opt.swatchClass}`}
                              aria-hidden="true"
                            />
                            <span className="font-title text-title-md text-on-surface">
                              {opt.label}
                            </span>
                          </div>
                          <p className="font-body text-body-md text-on-surface-variant pt-gutter-xs">
                            {opt.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Link Action Type
                    </label>
                    <select
                      value={fTargetType}
                      onChange={(e) => {
                        const next = e.target.value as FrontierTargetType;
                        setFTargetType(next);
                        if (next === 'section' && fTargetValue.startsWith('http')) {
                          setFTargetValue('studio');
                        }
                      }}
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                    >
                      <option value="section">Scroll to Section (/studio, /saas, #contact)</option>
                      <option value="external">External URL (https://...)</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      {fTargetType === 'external' ? 'Destination URL *' : 'Target Section *'}
                    </label>
                    {fTargetType === 'external' ? (
                      <input
                        type="url"
                        required
                        value={fTargetValue}
                        onChange={(e) => setFTargetValue(e.target.value)}
                        placeholder="https://jewellery.zafira.lk"
                        className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                      />
                    ) : (
                      <select
                        value={fTargetValue}
                        onChange={(e) => setFTargetValue(e.target.value)}
                        className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                      >
                        <option value="studio">studio (/studio)</option>
                        <option value="saas">saas (/saas)</option>
                        <option value="contact">contact (#contact)</option>
                      </select>
                    )}
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Sort Order
                    </label>
                    <input
                      type="number"
                      value={fSortOrder}
                      onChange={(e) => setFSortOrder(Number(e.target.value))}
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-end">
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Cover Image URL or Upload
                    </label>
                    <input
                      type="text"
                      value={fImageUrl}
                      onChange={(e) => setFImageUrl(e.target.value)}
                      placeholder="/images/jewellery-preview.svg or https://..."
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                    />
                  </div>

                  <div className="flex items-center gap-gutter-md">
                    <label className="inline-flex items-center gap-gutter-xs rounded-full border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-label text-label-lg cursor-pointer hover:border-primary">
                      <span>{fUploading ? 'Uploading...' : 'Upload Image (max 2MB)'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                        onChange={handleFrontierUpload}
                        disabled={fUploading}
                        className="hidden"
                      />
                    </label>
                    {fImageUrl && (
                      <img
                        src={fImageUrl}
                        alt="Preview"
                        className="h-10 w-16 rounded border border-outline-variant object-cover"
                      />
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-gutter-xl pt-gutter-xs">
                  <label className="inline-flex items-center gap-gutter-sm font-body text-body-md cursor-pointer">
                    <input
                      type="checkbox"
                      checked={fPublished}
                      onChange={(e) => setFPublished(e.target.checked)}
                    />
                    <span>Published on Venture Hub</span>
                  </label>
                </div>

                <div className="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                  <button
                    type="button"
                    onClick={() => setShowFrontierForm(false)}
                    className="rounded-full border border-outline-variant px-gutter-lg py-gutter-sm font-label text-label-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={fSaving}
                    className="rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-primary-hover cursor-pointer"
                  >
                    {fSaving ? 'Saving...' : editingFrontier ? 'Update Frontier' : 'Create Frontier'}
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 gap-gutter-md">
              {frontiers.map((frontier) => (
                <div
                  key={frontier.id}
                  className="rounded-md border border-outline-variant bg-surface-container p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"
                >
                  <div className="flex items-start gap-gutter-md">
                    <img
                      src={frontier.image_url || '/images/studio-preview.svg'}
                      alt={frontier.title}
                      className="w-24 h-14 rounded border border-outline-variant object-cover bg-surface-container-low shrink-0"
                    />
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex flex-wrap items-center gap-gutter-sm">
                        <h3 className="font-title text-title-md text-on-surface">{frontier.title}</h3>
                        <span className="rounded-full border border-outline-variant bg-surface-pill px-gutter-sm py-0.5 font-mono text-mono-sm text-on-surface-variant">
                          {frontier.design_style}
                        </span>
                        {!frontier.is_published && (
                          <span className="rounded-full border border-outline-variant bg-surface px-gutter-sm py-0.5 font-mono text-mono-sm text-on-surface-variant">
                            Hidden
                          </span>
                        )}
                      </div>
                      <p className="font-body text-body-md text-on-surface-variant line-clamp-1">
                        {frontier.caption}
                      </p>
                      <span className="font-mono text-mono-sm text-on-surface-variant">
                        {frontier.subtitle} • {frontier.eyebrow}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-gutter-sm shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditFrontier(frontier)}
                      className="rounded-full border border-outline-variant px-gutter-md py-gutter-xs font-label text-label-lg hover:border-primary cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFrontier(frontier)}
                      className="rounded-full border border-outline-variant px-gutter-md py-gutter-xs font-label text-label-lg text-red-700 hover:border-red-700 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 1: STUDIO PROJECTS */}
        {tab === 'projects' && (
          <section className="flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <h1 className="font-headline text-headline-lg text-on-surface">
                  Studio Portfolio Projects
                </h1>
                <p className="font-body text-body-md text-on-surface-variant">
                  Add, reorder, or feature projects shown on /studio and /studio/:slug.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewProject}
                className="rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-accent transition-colors duration-state-change cursor-pointer"
              >
                + Add Project
              </button>
            </div>

            {showProjectForm && (
              <form
                onSubmit={handleSaveProject}
                className="rounded-md border border-outline-variant bg-surface-container p-gutter-xl flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
                  <h2 className="font-title text-headline-md text-on-surface">
                    {editingProject ? `Edit: ${editingProject.title}` : 'New Studio Project'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowProjectForm(false)}
                    className="font-mono text-mono-sm text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    Close ✕
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Project Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={pTitle}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPTitle(val);
                        if (!pSlugManual) setPSlug(slugify(val));
                      }}
                      placeholder="Aura Logistics Platform"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                    />
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      URL Slug *
                    </label>
                    <input
                      type="text"
                      required
                      value={pSlug}
                      onChange={(e) => {
                        setPSlugManual(true);
                        setPSlug(slugify(e.target.value));
                      }}
                      placeholder="aura-logistics-platform"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                    />
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Category *
                    </label>
                    <input
                      type="text"
                      required
                      value={pCategory}
                      onChange={(e) => setPCategory(e.target.value)}
                      placeholder="Enterprise / EdTech / Commerce"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                    />
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Status
                    </label>
                    <input
                      type="text"
                      value={pStatus}
                      onChange={(e) => setPStatus(e.target.value)}
                      placeholder="Production / Live / Beta"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label className="font-label text-label-micro uppercase text-on-surface-variant">
                    Short Summary *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={pSummary}
                    onChange={(e) => setPSummary(e.target.value)}
                    placeholder="Concise 1-2 sentence overview for the portfolio grid..."
                    className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                  />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label className="font-label text-label-micro uppercase text-on-surface-variant">
                    Full Case Study Details
                  </label>
                  <textarea
                    rows={4}
                    value={pDetails}
                    onChange={(e) => setPDetails(e.target.value)}
                    placeholder="Architecture, client impact, and delivery details shown on /studio/:slug..."
                    className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Tech Stack (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={pTechStack}
                      onChange={(e) => setPTechStack(e.target.value)}
                      placeholder="Next.js, TypeScript, D1"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                    />
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Live Project URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={pLiveUrl}
                      onChange={(e) => setPLiveUrl(e.target.value)}
                      placeholder="https://example.com"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                    />
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Sort Order
                    </label>
                    <input
                      type="number"
                      value={pSortOrder}
                      onChange={(e) => setPSortOrder(Number(e.target.value))}
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-end">
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Cover Image URL or Upload
                    </label>
                    <input
                      type="text"
                      value={pImageUrl}
                      onChange={(e) => setPImageUrl(e.target.value)}
                      placeholder="/images/studio-preview.svg or https://..."
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                    />
                  </div>

                  <div className="flex items-center gap-gutter-md">
                    <label className="inline-flex items-center gap-gutter-xs rounded-full border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-label text-label-lg cursor-pointer hover:border-primary">
                      <span>{pUploading ? 'Uploading...' : 'Upload Image (max 2MB)'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                        onChange={handleProjectUpload}
                        disabled={pUploading}
                        className="hidden"
                      />
                    </label>
                    {pImageUrl && (
                      <img
                        src={pImageUrl}
                        alt="Preview"
                        className="h-10 w-16 rounded border border-outline-variant object-cover"
                      />
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-xl pt-gutter-xs">
                  <label className="inline-flex items-center gap-gutter-sm font-body text-body-md cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pFeatured}
                      onChange={(e) => setPFeatured(e.target.checked)}
                    />
                    <span>Feature as Flagship Case Study</span>
                  </label>

                  <label className="inline-flex items-center gap-gutter-sm font-body text-body-md cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pPublished}
                      onChange={(e) => setPPublished(e.target.checked)}
                    />
                    <span>Published on /studio</span>
                  </label>
                </div>

                <div className="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                  <button
                    type="button"
                    onClick={() => setShowProjectForm(false)}
                    className="rounded-full border border-outline-variant px-gutter-lg py-gutter-sm font-label text-label-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={pSaving}
                    className="rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-accent cursor-pointer"
                  >
                    {pSaving ? 'Saving...' : editingProject ? 'Update Project' : 'Create Project'}
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 gap-gutter-md">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="rounded-md border border-outline-variant bg-surface-container p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"
                >
                  <div className="flex items-start gap-gutter-md">
                    <img
                      src={project.image_url || '/images/studio-preview.svg'}
                      alt={project.title}
                      className="w-24 h-14 rounded border border-outline-variant object-cover bg-surface-container-low shrink-0"
                    />
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex flex-wrap items-center gap-gutter-sm">
                        <h3 className="font-title text-title-md text-on-surface">{project.title}</h3>
                        <span className="rounded-full border border-outline-variant bg-surface-pill px-gutter-sm py-0.5 font-mono text-mono-sm text-on-surface-variant">
                          {project.category} • {project.status}
                        </span>
                        {project.is_featured && (
                          <span className="rounded-full border border-outline-variant bg-status-beta-bg px-gutter-sm py-0.5 font-mono text-mono-sm text-status-beta">
                            Flagship
                          </span>
                        )}
                        {!project.is_published && (
                          <span className="rounded-full border border-outline-variant bg-surface px-gutter-sm py-0.5 font-mono text-mono-sm text-on-surface-variant">
                            Draft
                          </span>
                        )}
                      </div>
                      <p className="font-body text-body-md text-on-surface-variant line-clamp-1">
                        {project.summary}
                      </p>
                      <span className="font-mono text-mono-sm text-on-surface-variant">
                        /studio/{project.slug}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-gutter-sm shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditProject(project)}
                      className="rounded-full border border-outline-variant px-gutter-md py-gutter-xs font-label text-label-lg hover:border-primary cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProject(project)}
                      className="rounded-full border border-outline-variant px-gutter-md py-gutter-xs font-label text-label-lg text-red-700 hover:border-red-700 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 2: SAAS PRODUCTS */}
        {tab === 'saas' && (
          <section className="flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <h1 className="font-headline text-headline-lg text-on-surface">
                  SaaS Product Links &amp; Directory
                </h1>
                <p className="font-body text-body-md text-on-surface-variant">
                  Connect and manage live SaaS product URLs shown on zafira.lk and /saas.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewSaas}
                className="rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-accent transition-colors duration-state-change cursor-pointer"
              >
                + Add SaaS Product
              </button>
            </div>

            {showSaasForm && (
              <form
                onSubmit={handleSaveSaas}
                className="rounded-md border border-outline-variant bg-surface-container p-gutter-xl flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
                  <h2 className="font-title text-headline-md text-on-surface">
                    {editingSaas ? `Edit: ${editingSaas.name}` : 'New SaaS Product'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowSaasForm(false)}
                    className="font-mono text-mono-sm text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    Close ✕
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={sName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSName(val);
                        if (!sSlugManual) setSSlug(slugify(val));
                      }}
                      placeholder="Zafira CRM"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                    />
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Slug *
                    </label>
                    <input
                      type="text"
                      required
                      value={sSlug}
                      onChange={(e) => {
                        setSSlugManual(true);
                        setSSlug(slugify(e.target.value));
                      }}
                      placeholder="zafira-crm"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                    />
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Domain Label *
                    </label>
                    <input
                      type="text"
                      required
                      value={sDomainLabel}
                      onChange={(e) => setSDomainLabel(e.target.value)}
                      placeholder="crm.zafira.lk"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Live App URL
                    </label>
                    <input
                      type="url"
                      value={sAppUrl}
                      onChange={(e) => setSAppUrl(e.target.value)}
                      placeholder="https://crm.zafira.lk"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                    />
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Docs URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={sDocsUrl}
                      onChange={(e) => setSDocsUrl(e.target.value)}
                      placeholder="https://docs.zafira.lk/crm"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Release Status
                    </label>
                    <select
                      value={sStatus}
                      onChange={(e) => setSStatus(e.target.value as SaasStatus)}
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                    >
                      <option value="live">Live</option>
                      <option value="beta">Beta</option>
                      <option value="coming-soon">Coming Soon</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Material Icon
                    </label>
                    <select
                      value={sIcon}
                      onChange={(e) => setSIcon(e.target.value)}
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                    >
                      {SAAS_ICONS.map((icon) => (
                        <option key={icon} value={icon}>
                          {icon}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Sort Order
                    </label>
                    <input
                      type="number"
                      value={sSortOrder}
                      onChange={(e) => setSSortOrder(Number(e.target.value))}
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label className="font-label text-label-micro uppercase text-on-surface-variant">
                    Tagline *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={sTagline}
                    onChange={(e) => setSTagline(e.target.value)}
                    placeholder="Concise description for the /saas directory..."
                    className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Venture Hub Strip Summary (Optional)
                    </label>
                    <input
                      type="text"
                      value={sHubSummary}
                      onChange={(e) => setSHubSummary(e.target.value)}
                      placeholder="Short 1-line summary for zafira.lk strip"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                    />
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Key Features (one per line)
                    </label>
                    <textarea
                      rows={3}
                      value={sFeatures}
                      onChange={(e) => setSFeatures(e.target.value)}
                      placeholder={'Automated WhatsApp & Email Sync\nInstant Lead Routing'}
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-end">
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-micro uppercase text-on-surface-variant">
                      Preview Image URL or Upload (Optional)
                    </label>
                    <input
                      type="text"
                      value={sImageUrl}
                      onChange={(e) => setSImageUrl(e.target.value)}
                      placeholder="/images/zafira-crm.svg or https://..."
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                    />
                  </div>
                  <div className="flex items-center gap-gutter-md">
                    <label className="inline-flex items-center gap-gutter-xs rounded-full border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-label text-label-lg cursor-pointer hover:border-primary">
                      <span>{sUploading ? 'Uploading...' : 'Upload Preview (max 2MB)'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                        onChange={handleSaasUpload}
                        disabled={sUploading}
                        className="hidden"
                      />
                    </label>
                    {sImageUrl && (
                      <img
                        src={sImageUrl}
                        alt="Preview"
                        className="h-10 w-16 rounded border border-outline-variant object-cover"
                      />
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-xl pt-gutter-xs">
                  <label className="inline-flex items-center gap-gutter-sm font-body text-body-md cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sFlagship}
                      onChange={(e) => setSFlagship(e.target.checked)}
                    />
                    <span>Feature in Flagship Spotlight</span>
                  </label>

                  <label className="inline-flex items-center gap-gutter-sm font-body text-body-md cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sShowOnHub}
                      onChange={(e) => setSShowOnHub(e.target.checked)}
                    />
                    <span>Show in Venture Hub Ecosystem Strip</span>
                  </label>
                </div>

                <div className="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                  <button
                    type="button"
                    onClick={() => setShowSaasForm(false)}
                    className="rounded-full border border-outline-variant px-gutter-lg py-gutter-sm font-label text-label-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={sSaving}
                    className="rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-accent cursor-pointer"
                  >
                    {sSaving ? 'Saving...' : editingSaas ? 'Update Product' : 'Create Product'}
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 gap-gutter-md">
              {saasProducts.map((product) => (
                <div
                  key={product.id}
                  className="rounded-md border border-outline-variant bg-surface-container p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <span className="material-symbols-outlined text-title-md text-on-surface">
                        {product.icon || 'hub'}
                      </span>
                      <h3 className="font-title text-title-md text-on-surface">{product.name}</h3>
                      <span className="font-mono text-mono-sm text-on-surface-variant">
                        ({product.domain_label})
                      </span>
                      <span className="rounded-full border border-outline-variant bg-surface-pill px-gutter-sm py-0.5 font-mono text-mono-sm">
                        {product.status}
                      </span>
                      {product.is_flagship && (
                        <span className="rounded-full border border-outline-variant bg-status-beta-bg px-gutter-sm py-0.5 font-mono text-mono-sm text-status-beta">
                          Flagship
                        </span>
                      )}
                    </div>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {product.tagline}
                    </p>
                    <span className="font-mono text-mono-sm text-on-surface-variant">
                      Link: {product.app_url || 'Not linked (Waitlist)'}
                    </span>
                  </div>

                  <div className="flex items-center gap-gutter-sm shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditSaas(product)}
                      className="rounded-full border border-outline-variant px-gutter-md py-gutter-xs font-label text-label-lg hover:border-primary cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSaas(product)}
                      className="rounded-full border border-outline-variant px-gutter-md py-gutter-xs font-label text-label-lg text-red-700 hover:border-red-700 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 3: INQUIRIES */}
        {tab === 'inquiries' && (
          <section className="flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <h1 className="font-headline text-headline-lg text-on-surface">
                  Customer &amp; Project Inquiries
                </h1>
                <p className="font-body text-body-md text-on-surface-variant">
                  Submissions from Venture Hub, Studio, and SaaS waitlists.
                </p>
              </div>
              <select
                value={inquiryFilter}
                onChange={(e) => setInquiryFilter(e.target.value as 'all' | InquiryBranch)}
                className="rounded-full border border-outline-variant bg-surface-container px-gutter-md py-gutter-xs font-label text-label-lg"
              >
                <option value="all">All Branches</option>
                <option value="studio">Studio</option>
                <option value="saas">SaaS</option>
                <option value="jewellery">Jewellery</option>
                <option value="general">General</option>
              </select>
            </div>

            {filteredInquiries.length === 0 ? (
              <div className="rounded-md border border-outline-variant bg-surface-container p-gutter-xl text-center font-body text-body-md text-on-surface-variant">
                No inquiries found.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-gutter-md">
                {filteredInquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="rounded-md border border-outline-variant bg-surface-container p-gutter-lg flex flex-col gap-gutter-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                      <div className="flex flex-wrap items-center gap-gutter-sm">
                        <span className="rounded-full border border-outline-variant bg-surface-pill px-gutter-sm py-0.5 font-mono text-mono-sm uppercase">
                          {inq.branch}
                        </span>
                        <strong className="font-title text-title-md text-on-surface">
                          {inq.name}
                        </strong>
                        <a
                          href={`mailto:${inq.email}`}
                          className="font-mono text-mono-sm text-accent hover:underline"
                        >
                          {inq.email}
                        </a>
                        {inq.company && (
                          <span className="font-mono text-mono-sm text-on-surface-variant">
                            • {inq.company}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-gutter-sm">
                        <select
                          value={inq.status}
                          onChange={(e) =>
                            handleInquiryStatusChange(inq.id, e.target.value as InquiryStatus)
                          }
                          className="rounded-full border border-outline-variant bg-surface px-gutter-sm py-0.5 font-mono text-mono-sm"
                        >
                          <option value="new">New</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="archived">Archived</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteInquiry(inq.id)}
                          className="font-mono text-mono-sm text-red-700 hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {inq.subject && (
                      <p className="font-title text-label-lg text-on-surface">{inq.subject}</p>
                    )}
                    <p className="font-body text-body-md text-on-surface-variant whitespace-pre-line">
                      {inq.message}
                    </p>
                    <span className="font-mono text-mono-sm text-on-surface-variant">
                      {inq.created_at}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 4: SETTINGS */}
        {tab === 'settings' && (
          <section className="flex flex-col gap-gutter-lg max-w-2xl">
            <div>
              <h1 className="font-headline text-headline-lg text-on-surface">Site Settings</h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Configure Venture Hub headlines, Jewellery storefront link, and contact emails.
              </p>
            </div>

            <form
              onSubmit={handleSaveSettings}
              className="rounded-md border border-outline-variant bg-surface-container p-gutter-xl flex flex-col gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-xs">
                <label className="font-label text-label-micro uppercase text-on-surface-variant">
                  Jewellery Store URL
                </label>
                <input
                  type="url"
                  value={settings.jewellery_url || ''}
                  onChange={(e) => setSettings({ ...settings, jewellery_url: e.target.value })}
                  className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label className="font-label text-label-micro uppercase text-on-surface-variant">
                    Studio Contact Email
                  </label>
                  <input
                    type="email"
                    value={settings.studio_email || ''}
                    onChange={(e) => setSettings({ ...settings, studio_email: e.target.value })}
                    className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                  />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label className="font-label text-label-micro uppercase text-on-surface-variant">
                    SaaS Support Email
                  </label>
                  <input
                    type="email"
                    value={settings.support_email || ''}
                    onChange={(e) => setSettings({ ...settings, support_email: e.target.value })}
                    className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-sm"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label className="font-label text-label-micro uppercase text-on-surface-variant">
                  Venture Hub Headline
                </label>
                <input
                  type="text"
                  value={settings.hub_headline || ''}
                  onChange={(e) => setSettings({ ...settings, hub_headline: e.target.value })}
                  className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label className="font-label text-label-micro uppercase text-on-surface-variant">
                  Venture Hub Subtitle
                </label>
                <textarea
                  rows={3}
                  value={settings.hub_subtitle || ''}
                  onChange={(e) => setSettings({ ...settings, hub_subtitle: e.target.value })}
                  className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                />
              </div>

              <div className="flex justify-end pt-gutter-sm">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-accent cursor-pointer"
                >
                  {savingSettings ? 'Saving...' : 'Save Settings'}
                </button>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
