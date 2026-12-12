import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar, type ScrollSectionId } from '../components/Navbar';
import { Reveal } from '../components/Reveal';
import { ContactSection } from '../sections/ContactSection';
import { SaasSection } from '../sections/SaasSection';
import { StudioSection } from '../sections/StudioSection';
import type { InquiryBranch, Project, SaasProduct, SiteSettings } from '../types';

interface UnifiedSitePageProps {
  settings: SiteSettings;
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

function pathToSection(pathname: string): ScrollSectionId {
  if (pathname.startsWith('/studio')) return 'studio';
  if (pathname.startsWith('/saas')) return 'saas';
  return 'hub';
}

export function UnifiedSitePage({
  settings,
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

  // Sync scroll position when arriving directly at /studio or /saas (or via Back/Forward)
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

  // Scroll spy & progress bar: detect visible chapter & sync URL via replaceState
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
          className="scroll-mt-20 max-w-7xl mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-xl"
        >
          {/* Hero Section */}
          <Reveal>
            <div className="flex flex-col items-center text-center gap-gutter-md py-gutter-sm">
              <span className="inline-flex items-center rounded-full border border-outline-variant bg-surface-pill px-gutter-md py-gutter-xs text-on-surface">
                <span className="font-label text-label-micro uppercase">
                  ZAFIRA VENTURE GROUP • CENTRAL HUB
                </span>
              </span>

              <h1
                id="hub-section-heading"
                className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
              >
                {settings.hub_headline || 'One brand. Distinct frontiers.'}
              </h1>

              <p className="font-body text-body-lg text-on-surface-variant max-w-2xl text-pretty">
                {settings.hub_subtitle ||
                  'Connecting customers across our fine jewellery retail, custom software studio, and proprietary SaaS platforms.'}
              </p>

              <div className="inline-flex flex-wrap items-center justify-center gap-gutter-sm rounded-full border border-outline-variant bg-surface-container px-gutter-lg py-gutter-xs">
                <a
                  href={settings.jewellery_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-mono-sm text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
                >
                  jewellery.zafira.lk
                </a>
                <span className="font-mono text-mono-sm text-outline-variant" aria-hidden="true">
                  •
                </span>
                <button
                  type="button"
                  onClick={() => scrollToSection('studio')}
                  className="font-mono text-mono-sm text-on-surface-variant hover:text-on-surface transition-colors duration-state-change cursor-pointer"
                >
                  zafira.lk/studio
                </button>
                <span className="font-mono text-mono-sm text-outline-variant" aria-hidden="true">
                  •
                </span>
                <button
                  type="button"
                  onClick={() => scrollToSection('saas')}
                  className="font-mono text-mono-sm text-on-surface-variant hover:text-on-surface transition-colors duration-state-change cursor-pointer"
                >
                  zafira.lk/saas
                </button>
              </div>
            </div>
          </Reveal>

          {/* Primary Venture Router (3-Column Equal Grid) */}
          <div
            id="ventures"
            aria-label="Primary Venture Router"
            className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch"
          >
            {/* Card 1: Zafira Jewellery */}
            <Reveal delay={0} className="h-full">
              <article className="group editorial-card h-full flex flex-col justify-between rounded-md border border-outline-variant bg-surface-container p-gutter-lg hover:border-accent">
                <div className="flex flex-col gap-gutter-md">
                  <header className="flex items-baseline justify-between gap-gutter-sm">
                    <h2 className="font-title text-label-lg uppercase tracking-widest text-on-surface">
                      ZAFIRA JEWELLERY
                    </h2>
                    <span className="font-mono text-mono-sm text-on-surface-variant">
                      jewellery.zafira.lk
                    </span>
                  </header>
                  <div className="overflow-hidden rounded border border-outline-variant aspect-video bg-surface-container-low">
                    <img
                      src="/images/jewellery-preview.svg"
                      alt="Minimalist 18k gold fine jewellery editorial illustration"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-micro uppercase text-status-beta">
                      FINE RETAIL &amp; ATELIER
                    </span>
                    <p className="font-body text-body-md text-on-surface-variant text-pretty">
                      Timeless handcrafted fine jewellery, curated collections, and everyday elegance.
                    </p>
                  </div>
                </div>
                <footer className="pt-gutter-lg">
                  <a
                    href={settings.jewellery_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between w-full rounded border border-primary bg-transparent text-primary px-gutter-md py-gutter-sm transition-colors duration-state-change ease-state-change hover:bg-primary hover:text-on-primary focus-visible:outline focus-visible:outline-1 focus-visible:outline-primary"
                  >
                    <span className="font-label text-label-lg">Visit Online Store →</span>
                  </a>
                </footer>
              </article>
            </Reveal>

            {/* Card 2: Zafira Studio */}
            <Reveal delay={90} className="h-full">
              <article className="group editorial-card h-full flex flex-col justify-between rounded-md border border-outline-variant bg-surface-container p-gutter-lg hover:border-accent">
                <div className="flex flex-col gap-gutter-md">
                  <header className="flex items-baseline justify-between gap-gutter-sm">
                    <h2 className="font-title text-label-lg uppercase tracking-widest text-on-surface">
                      ZAFIRA STUDIO
                    </h2>
                    <span className="font-mono text-mono-sm text-on-surface-variant">
                      zafira.lk/studio
                    </span>
                  </header>
                  <div className="overflow-hidden rounded border border-outline-variant aspect-video bg-surface-container-low p-gutter-xs">
                    <img
                      src="/images/studio-preview.svg"
                      alt="Minimalist light-mode UI wireframe and web architecture mockup"
                      className="w-full h-full object-cover rounded-sm transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-micro uppercase text-status-beta">
                      CUSTOM SOFTWARE DEVELOPMENT
                    </span>
                    <p className="font-body text-body-md text-on-surface-variant text-pretty">
                      Bespoke web applications, learning platforms, and scalable digital engineering.
                    </p>
                  </div>
                </div>
                <footer className="pt-gutter-lg">
                  <button
                    type="button"
                    onClick={() => scrollToSection('studio')}
                    className="inline-flex items-center justify-between w-full rounded border border-primary bg-transparent text-primary px-gutter-md py-gutter-sm transition-colors duration-state-change ease-state-change hover:bg-primary hover:text-on-primary focus-visible:outline focus-visible:outline-1 focus-visible:outline-primary cursor-pointer"
                  >
                    <span className="font-label text-label-lg">Explore Portfolio ↓</span>
                  </button>
                </footer>
              </article>
            </Reveal>

            {/* Card 3: Zafira SaaS */}
            <Reveal delay={180} className="h-full">
              <article className="group editorial-card h-full flex flex-col justify-between rounded-md border border-outline-variant bg-surface-container p-gutter-lg hover:border-accent">
                <div className="flex flex-col gap-gutter-md">
                  <header className="flex items-baseline justify-between gap-gutter-sm">
                    <h2 className="font-title text-label-lg uppercase tracking-widest text-on-surface">
                      ZAFIRA SAAS
                    </h2>
                    <span className="font-mono text-mono-sm text-on-surface-variant">
                      zafira.lk/saas
                    </span>
                  </header>
                  <div className="overflow-hidden rounded border border-outline-variant aspect-video bg-surface-container-low p-gutter-xs">
                    <img
                      src="/images/saas-preview.svg"
                      alt="Minimal light-mode SaaS analytics dashboard interface preview"
                      className="w-full h-full object-cover rounded-sm transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-micro uppercase text-status-beta">
                      PROPRIETARY PRODUCTS
                    </span>
                    <p className="font-body text-body-md text-on-surface-variant text-pretty">
                      In-house cloud applications and workflow automation tools built for real businesses.
                    </p>
                  </div>
                </div>
                <footer className="pt-gutter-lg">
                  <button
                    type="button"
                    onClick={() => scrollToSection('saas')}
                    className="inline-flex items-center justify-between w-full rounded border border-primary bg-transparent text-primary px-gutter-md py-gutter-sm transition-colors duration-state-change ease-state-change hover:bg-primary hover:text-on-primary focus-visible:outline focus-visible:outline-1 focus-visible:outline-primary cursor-pointer"
                  >
                    <span className="font-label text-label-lg">Browse SaaS Products ↓</span>
                  </button>
                </footer>
              </article>
            </Reveal>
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
                className="font-mono text-mono-sm text-on-surface-variant hover:text-on-surface transition-colors duration-state-change cursor-pointer"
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
                            className="material-symbols-outlined text-title-md text-on-surface"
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
                          className={`inline-flex items-center rounded-full border border-outline-variant px-gutter-sm py-gutter-xs ${
                            isLive
                              ? 'bg-status-live-bg text-status-live'
                              : isBeta
                                ? 'bg-status-beta-bg text-status-beta'
                                : 'bg-surface-pill text-on-surface-variant'
                          }`}
                        >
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
