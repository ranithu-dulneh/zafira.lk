import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar, type ScrollSectionId } from '../components/Navbar';
import { Reveal } from '../components/Reveal';
import { ContactSection } from '../sections/ContactSection';
import { SaasSection } from '../sections/SaasSection';
import { StudioSection } from '../sections/StudioSection';
import type {
  Frontier,
  FrontierDesignStyle,
  InquiryBranch,
  Project,
  SaasProduct,
  SiteSettings,
} from '../types';

interface UnifiedSitePageProps {
  settings: SiteSettings;
  frontiers: Frontier[];
  projects: Project[];
  saasProducts: SaasProduct[];
  loading: boolean;
  onOpenInquiry: (branch: InquiryBranch, subject?: string) => void;
}

const SECTION_META: Record<'hub' | 'studio' | 'saas', { path: string; title: string }> = {
  hub: { path: '/', title: 'ZAFIRA.LK — Venture Hub' },
  studio: { path: '/studio', title: 'ZAFIRA STUDIO — Custom Software Development' },
  saas: { path: '/saas', title: 'ZAFIRA SAAS — Proprietary Software Suite' },
};

const MARQUEE_ITEMS = [
  'ZAFIRA JEWELLERY',
  'FINE ATELIER & 18K CRAFT',
  'ZAFIRA STUDIO',
  'BESPOKE DIGITAL ENGINEERING',
  'ZAFIRA SAAS',
  'PROPRIETARY CLOUD TOOLS',
  'COLOMBO → GLOBAL',
];

function pathToSection(pathname: string): ScrollSectionId {
  if (pathname.startsWith('/studio')) return 'studio';
  if (pathname.startsWith('/saas')) return 'saas';
  return 'hub';
}

function getFrontierCardTheme(style: FrontierDesignStyle) {
  if (style === 'obsidian') {
    return {
      card: 'border-[#2E2C28] bg-[#171614] text-[#FAF9F6] hover:border-[#D6C2A3]',
      title: 'text-[#FAF9F6]',
      subtitle: 'text-[#B4AEA4]',
      index: 'text-[#D6C2A3] border-[#332F2A] bg-[#211F1C]',
      eyebrow: 'text-[#D6C2A3]',
      caption: 'text-[#C6C0B6]',
      imageWrap: 'border-[#2E2C28] bg-[#211F1C]',
      button:
        'border-[#D6C2A3]/60 bg-transparent text-[#FAF9F6] hover:bg-[#D6C2A3] hover:text-[#171614] hover:border-[#D6C2A3]',
      accentBar: 'bg-[#D6C2A3]',
    };
  }
  if (style === 'warm-gold') {
    return {
      card: 'border-[#DFC9A6] bg-[#FBF6EC] text-on-surface hover:border-accent',
      title: 'text-on-surface',
      subtitle: 'text-status-beta',
      index: 'text-status-beta border-[#DFC9A6] bg-[#F4EAD5]',
      eyebrow: 'text-status-beta',
      caption: 'text-on-surface-variant',
      imageWrap: 'border-[#E6D7BC] bg-[#F5EFE2]',
      button:
        'border-primary bg-primary text-on-primary hover:bg-primary-hover',
      accentBar: 'bg-accent',
    };
  }
  return {
    card: 'border-outline-variant bg-surface-container text-on-surface hover:border-accent',
    title: 'text-on-surface',
    subtitle: 'text-on-surface-variant',
    index: 'text-on-surface-variant border-outline-variant bg-surface-pill',
    eyebrow: 'text-status-beta',
    caption: 'text-on-surface-variant',
    imageWrap: 'border-outline-variant bg-surface-container-low',
    button:
      'border-primary bg-transparent text-primary hover:bg-primary hover:text-on-primary',
    accentBar: 'bg-accent',
  };
}

export function UnifiedSitePage({
  settings,
  frontiers,
  projects,
  saasProducts,
  loading,
  onOpenInquiry,
}: UnifiedSitePageProps) {
  const location = useLocation();
  const [activeSection, setActiveSection] = useState<ScrollSectionId>(() =>
    pathToSection(location.pathname)
  );
  const [scrollProgress, setScrollProgress] = useState(0);
  const manualScrollUntilRef = useRef<number>(0);

  const scrollToSection = useCallback(
    (section: ScrollSectionId, smooth = true, updateHistory = true) => {
      setActiveSection(section);

      if (section === 'hub' || section === 'studio' || section === 'saas') {
        const meta = SECTION_META[section];
        document.title = meta.title;
        if (updateHistory && window.location.pathname !== meta.path) {
          window.history.pushState(window.history.state, '', meta.path);
        }
      }

      manualScrollUntilRef.current = Date.now() + (smooth ? 750 : 150);

      if (section === 'hub') {
        window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
        return;
      }

      const el = document.getElementById(section);
      if (el) {
        el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
      }
    },
    []
  );

  useEffect(() => {
    const target = pathToSection(location.pathname);
    if (target === 'hub') {
      document.title = SECTION_META.hub.title;
      setActiveSection('hub');
      return;
    }

    if (loading) return;

    const timer = window.setTimeout(() => {
      scrollToSection(target, false, false);
    }, 30);

    return () => window.clearTimeout(timer);
  }, [location.pathname, loading, scrollToSection]);

  useEffect(() => {
    let rafId = 0;

    const evaluateScroll = () => {
      rafId = 0;

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
      setScrollProgress(pct);

      if (Date.now() < manualScrollUntilRef.current) return;

      const triggerY = window.innerHeight * 0.35;
      const orderedIds: ScrollSectionId[] = ['contact', 'saas', 'studio', 'hub'];

      let detected: ScrollSectionId = 'hub';
      for (const id of orderedIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          detected = id;
          break;
        }
      }

      setActiveSection((prev) => (prev === detected ? prev : detected));

      if (detected === 'hub' || detected === 'studio' || detected === 'saas') {
        const meta = SECTION_META[detected];
        if (document.title !== meta.title) {
          document.title = meta.title;
        }
        if (window.location.pathname !== meta.path) {
          window.history.replaceState(window.history.state, '', meta.path);
        }
      }
    };

    const handleScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(evaluateScroll);
    };

    evaluateScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const hubProducts = saasProducts.filter((p) => p.show_on_hub).slice(0, 3);

  const headline = settings.hub_headline || 'One brand. Distinct frontiers.';
  const renderStyledHeadline = () => {
    if (headline === 'One brand. Distinct frontiers.') {
      return (
        <>
          One brand. <span className="italic text-accent">Distinct frontiers.</span>
        </>
      );
    }
    return headline;
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface">
      <Navbar
        mode="hub"
        jewelleryUrl={settings.jewellery_url}
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        onNavigateSection={(sec) => scrollToSection(sec, true, true)}
        onOpenInquiry={onOpenInquiry}
      />

      <main className="flex-1 w-full">
        {/* CHAPTER 1: VENTURE HUB (/) */}
        <section
          id="hub"
          aria-labelledby="hub-section-heading"
          className="scroll-mt-20 hero-atmosphere"
        >
          <div className="max-w-7xl mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
            {/* Hero Section */}
            <Reveal>
              <div className="flex flex-col items-center text-center gap-gutter-md py-gutter-md">
                <span className="inline-flex items-center gap-gutter-sm rounded-full border border-outline-variant bg-surface-container px-gutter-md py-gutter-xs text-on-surface">
                  <span className="w-2 h-2 rounded-full bg-status-live pulse-dot" aria-hidden="true" />
                  <span className="font-label text-label-micro uppercase">
                    ZAFIRA VENTURE GROUP • CENTRAL HUB
                  </span>
                </span>

                <h1
                  id="hub-section-heading"
                  className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
                >
                  {renderStyledHeadline()}
                </h1>

                <p className="font-body text-body-lg text-on-surface-variant max-w-2xl text-pretty">
                  {settings.hub_subtitle ||
                    'Connecting customers across our fine jewellery retail, custom software studio, and proprietary SaaS platforms.'}
                </p>

                {/* Subpath Directory Pill */}
                <div className="inline-flex flex-wrap items-center justify-center gap-gutter-sm rounded-full border border-outline-variant bg-surface-container px-gutter-lg py-gutter-xs">
                  <a
                    href={settings.jewellery_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-mono-sm text-on-surface-variant hover:text-accent transition-colors duration-state-change"
                  >
                    jewellery.zafira.lk ↗
                  </a>
                  <span className="font-mono text-mono-sm text-outline-variant" aria-hidden="true">
                    •
                  </span>
                  <button
                    type="button"
                    onClick={() => scrollToSection('studio')}
                    className="font-mono text-mono-sm text-on-surface-variant hover:text-accent transition-colors duration-state-change cursor-pointer"
                  >
                    zafira.lk/studio
                  </button>
                  <span className="font-mono text-mono-sm text-outline-variant" aria-hidden="true">
                    •
                  </span>
                  <button
                    type="button"
                    onClick={() => scrollToSection('saas')}
                    className="font-mono text-mono-sm text-on-surface-variant hover:text-accent transition-colors duration-state-change cursor-pointer"
                  >
                    zafira.lk/saas
                  </button>
                </div>

                {/* Live Ecosystem Metrics Ribbon */}
                <div className="flex flex-wrap items-center justify-center gap-x-gutter-lg gap-y-gutter-xs pt-gutter-xs font-mono text-mono-sm text-on-surface-variant">
                  <span>
                    <strong className="text-on-surface font-medium">
                      {frontiers.length || 3}
                    </strong>{' '}
                    Active Frontiers
                  </span>
                  <span className="text-outline-variant" aria-hidden="true">
                    /
                  </span>
                  <span>
                    <strong className="text-on-surface font-medium">{projects.length}</strong>{' '}
                    Studio Case Studies
                  </span>
                  <span className="text-outline-variant" aria-hidden="true">
                    /
                  </span>
                  <span>
                    <strong className="text-on-surface font-medium">{saasProducts.length}</strong>{' '}
                    Proprietary SaaS Tools
                  </span>
                  <span className="text-outline-variant" aria-hidden="true">
                    /
                  </span>
                  <span className="text-accent">Colombo → Global</span>
                </div>
              </div>
            </Reveal>

            {/* Primary Venture Router (Dynamic D1 Frontiers) */}
            <div
              id="ventures"
              aria-label="Primary Venture Router"
              className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch"
            >
              {loading ? (
                [0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="h-96 rounded-md border border-outline-variant bg-surface-container p-gutter-lg animate-pulse"
                  />
                ))
              ) : (
                frontiers.map((frontier, idx) => {
                  const theme = getFrontierCardTheme(frontier.design_style);
                  const indexNumber = String(idx + 1).padStart(2, '0');
                  const targetSection =
                    frontier.target_value === 'saas'
                      ? 'saas'
                      : frontier.target_value === 'contact'
                        ? 'contact'
                        : 'studio';

                  return (
                    <Reveal key={frontier.id} delay={idx * 90} className="h-full">
                      <article
                        className={`group relative overflow-hidden editorial-card h-full flex flex-col justify-between rounded-md border p-gutter-lg ${theme.card}`}
                      >
                        {/* Top expanding gold accent bar */}
                        <span
                          aria-hidden="true"
                          className={`absolute top-0 left-0 right-0 h-[3px] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out ${theme.accentBar}`}
                        />

                        <div className="flex flex-col gap-gutter-md">
                          <header className="flex items-center justify-between gap-gutter-sm">
                            <div className="flex items-center gap-gutter-sm min-w-0">
                              <span
                                className={`inline-flex items-center justify-center rounded-full border px-gutter-sm py-0.5 font-mono text-mono-sm ${theme.index}`}
                              >
                                {indexNumber}
                              </span>
                              <h2
                                className={`font-title text-label-lg uppercase tracking-widest truncate ${theme.title}`}
                              >
                                {frontier.title}
                              </h2>
                            </div>
                            <span className={`font-mono text-mono-sm shrink-0 ${theme.subtitle}`}>
                              {frontier.subtitle}
                            </span>
                          </header>

                          <div
                            className={`overflow-hidden rounded border aspect-video p-gutter-xs ${theme.imageWrap}`}
                          >
                            <img
                              src={frontier.image_url || '/images/studio-preview.svg'}
                              alt={frontier.title}
                              className="w-full h-full object-cover rounded-sm transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                            />
                          </div>

                          <div className="flex flex-col gap-gutter-xs">
                            <span
                              className={`font-label text-label-micro uppercase ${theme.eyebrow}`}
                            >
                              {frontier.eyebrow}
                            </span>
                            <p className={`font-body text-body-md text-pretty ${theme.caption}`}>
                              {frontier.caption}
                            </p>
                          </div>
                        </div>

                        <footer className="pt-gutter-lg">
                          {frontier.target_type === 'external' ? (
                            <a
                              href={frontier.target_value}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center justify-between w-full rounded border px-gutter-md py-gutter-sm transition-all duration-state-change ease-state-change focus-visible:outline focus-visible:outline-1 focus-visible:outline-primary ${theme.button}`}
                            >
                              <span className="font-label text-label-lg">{frontier.cta_label}</span>
                              <span
                                aria-hidden="true"
                                className="font-mono text-mono-sm transition-transform duration-200 group-hover:translate-x-1"
                              >
                                ↗
                              </span>
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => scrollToSection(targetSection)}
                              className={`inline-flex items-center justify-between w-full rounded border px-gutter-md py-gutter-sm transition-all duration-state-change ease-state-change focus-visible:outline focus-visible:outline-1 focus-visible:outline-primary cursor-pointer ${theme.button}`}
                            >
                              <span className="font-label text-label-lg">{frontier.cta_label}</span>
                              <span
                                aria-hidden="true"
                                className="font-mono text-mono-sm transition-transform duration-200 group-hover:translate-y-0.5"
                              >
                                ↓
                              </span>
                            </button>
                          )}
                        </footer>
                      </article>
                    </Reveal>
                  );
                })
              )}
            </div>

            {/* Proprietary SaaS Ecosystem Strip */}
            <div aria-labelledby="saas-strip-heading" className="flex flex-col gap-gutter-md pt-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-md">
                <h2
                  id="saas-strip-heading"
                  className="font-label text-label-micro uppercase text-on-surface-variant"
                >
                  PROPRIETARY SAAS ECOSYSTEM
                </h2>
                <button
                  type="button"
                  onClick={() => scrollToSection('saas')}
                  className="font-mono text-mono-sm text-on-surface-variant hover:text-accent transition-colors duration-state-change cursor-pointer"
                >
                  View all ↓
                </button>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
                  {[0, 1, 2].map((idx) => (
                    <div
                      key={idx}
                      className="h-28 rounded-md border border-outline-variant bg-surface-container p-gutter-md animate-pulse"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
                  {hubProducts.map((product, idx) => {
                    const isLive = product.status === 'live';
                    const isBeta = product.status === 'beta';
                    const statusLabel =
                      product.status === 'live'
                        ? 'Live'
                        : product.status === 'beta'
                          ? 'Beta'
                          : 'Coming Soon';

                    const cardInner = (
                      <>
                        <header className="flex items-center justify-between gap-gutter-sm">
                          <div className="flex items-center gap-gutter-sm">
                            <span
                              className="material-symbols-outlined text-title-md text-accent"
                              aria-hidden="true"
                            >
                              {product.icon || 'hub'}
                            </span>
                            <h3 className="font-title text-title-md text-on-surface group-hover:text-accent transition-colors duration-state-change">
                              {product.name}
                            </h3>
                          </div>
                          <span
                            role="status"
                            className={`inline-flex items-center gap-1.5 rounded-full border border-outline-variant px-gutter-sm py-gutter-xs ${
                              isLive
                                ? 'bg-status-live-bg text-status-live'
                                : isBeta
                                  ? 'bg-status-beta-bg text-status-beta'
                                  : 'bg-surface-pill text-on-surface-variant'
                            }`}
                          >
                            {isLive && (
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-status-live pulse-dot"
                                aria-hidden="true"
                              />
                            )}
                            <span className="font-mono text-mono-sm">{statusLabel}</span>
                          </span>
                        </header>
                        <p className="font-body text-body-md text-on-surface-variant">
                          {product.preview_meta?.hubSummary || product.tagline}
                        </p>
                      </>
                    );

                    return (
                      <Reveal key={product.id} delay={idx * 80} className="h-full">
                        {product.app_url && product.status !== 'coming-soon' ? (
                          <a
                            href={product.app_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="editorial-card h-full group flex flex-col justify-between gap-gutter-sm rounded-md border border-outline-variant bg-surface-container p-gutter-md hover:border-accent"
                          >
                            {cardInner}
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => scrollToSection('saas')}
                            className="editorial-card text-left w-full h-full group flex flex-col justify-between gap-gutter-sm rounded-md border border-outline-variant bg-surface-container p-gutter-md hover:border-accent cursor-pointer"
                          >
                            {cardInner}
                          </button>
                        )}
                      </Reveal>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-center pt-gutter-xs">
              <button
                type="button"
                onClick={() => scrollToSection('studio')}
                className="inline-flex items-center gap-gutter-xs rounded-full border border-outline-variant bg-surface-container px-gutter-lg py-gutter-xs font-mono text-mono-sm text-on-surface-variant hover:border-accent hover:text-on-surface transition-all duration-state-change hover:-translate-y-0.5 cursor-pointer"
              >
                ↓ Scroll to explore Studio &amp; SaaS
              </button>
            </div>
          </div>

          {/* Editorial Kinetic Marquee Strip */}
          <div
            aria-hidden="true"
            className="editorial-marquee overflow-hidden border-t border-outline-variant bg-surface-container py-gutter-sm"
          >
            <div className="editorial-marquee-track items-center gap-gutter-xl">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                <div key={idx} className="flex items-center gap-gutter-xl shrink-0">
                  <span className="font-mono text-mono-sm tracking-widest text-on-surface-variant">
                    {item}
                  </span>
                  <span className="text-accent text-xs">◆</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CHAPTER 2: ZAFIRA STUDIO (/studio) */}
        <StudioSection
          projects={projects}
          loading={loading}
          onOpenInquiry={onOpenInquiry}
        />

        {/* CHAPTER 3: ZAFIRA SAAS (/saas) */}
        <SaasSection
          saasProducts={saasProducts}
          loading={loading}
          onOpenInquiry={onOpenInquiry}
        />

        {/* CHAPTER 4: CONTACT / INQUIRY BAND (#contact) */}
        <ContactSection settings={settings} />
      </main>

      <Footer
        mode="hub"
        settings={settings}
        onNavigateSection={(sec) => scrollToSection(sec, true, true)}
      />
    </div>
  );
}
