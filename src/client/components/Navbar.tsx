import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { InquiryBranch } from '../types';

export type ScrollSectionId = 'hub' | 'studio' | 'saas' | 'contact';

interface NavbarProps {
  mode: 'hub' | 'studio' | 'saas';
  jewelleryUrl: string;
  activeSection?: ScrollSectionId;
  scrollProgress?: number;
  onNavigateSection?: (section: ScrollSectionId) => void;
  onOpenInquiry: (branch: InquiryBranch, subject?: string) => void;
}

export function Navbar({
  mode,
  jewelleryUrl,
  activeSection,
  scrollProgress = 0,
  onNavigateSection,
  onOpenInquiry,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentSection: ScrollSectionId =
    activeSection ?? (mode === 'studio' ? 'studio' : mode === 'saas' ? 'saas' : 'hub');

  const ctaLabel =
    currentSection === 'studio'
      ? 'Start a Project'
      : currentSection === 'saas'
        ? 'Request Early Access'
        : 'Inquire';

  const ctaBranch: InquiryBranch =
    currentSection === 'studio' ? 'studio' : currentSection === 'saas' ? 'saas' : 'general';

  const isPrimaryButton = currentSection === 'studio';

  const activePathLabel =
    currentSection === 'studio'
      ? '/studio'
      : currentSection === 'saas'
        ? '/saas'
        : currentSection === 'contact'
          ? '#contact'
          : null;

  function desktopLinkClass(isActive: boolean) {
    return `font-label text-label-lg py-gutter-xs border-b transition-colors duration-state-change ease-state-change cursor-pointer ${
      isActive
        ? 'text-on-surface border-primary'
        : 'text-on-surface-variant border-transparent hover:text-on-surface'
    }`;
  }

  function handleSectionClick(section: ScrollSectionId) {
    setMobileOpen(false);
    if (onNavigateSection) {
      onNavigateSection(section);
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-outline-variant bg-surface/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-page-margin py-gutter-md flex items-center justify-between gap-gutter-lg">
        {/* Left: Wordmark + Active Subpath Indicator */}
        <div className="flex items-baseline gap-gutter-sm">
          {onNavigateSection ? (
            <button
              type="button"
              onClick={() => handleSectionClick('hub')}
              className="font-display text-headline-md tracking-widest text-on-surface hover:text-accent transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              ZAFIRA.LK
            </button>
          ) : (
            <Link
              to="/"
              className="font-display text-headline-md tracking-widest text-on-surface hover:text-accent transition-colors duration-state-change ease-state-change"
            >
              ZAFIRA.LK
            </Link>
          )}

          {activePathLabel && (
            <span className="rounded-full border border-outline-variant bg-surface-pill px-gutter-sm py-0.5 font-mono text-mono-sm text-on-surface-variant">
              {activePathLabel}
            </span>
          )}
        </div>

        {/* Center: Desktop Navigation */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-gutter-xl">
          {onNavigateSection ? (
            <>
              <button
                type="button"
                onClick={() => handleSectionClick('hub')}
                className={desktopLinkClass(currentSection === 'hub')}
              >
                Ventures
              </button>
              <a
                href={jewelleryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={desktopLinkClass(false)}
              >
                Jewellery ↗
              </a>
              <button
                type="button"
                onClick={() => handleSectionClick('studio')}
                className={desktopLinkClass(currentSection === 'studio')}
              >
                Software Studio
              </button>
              <button
                type="button"
                onClick={() => handleSectionClick('saas')}
                className={desktopLinkClass(currentSection === 'saas')}
              >
                SaaS
              </button>
              <button
                type="button"
                onClick={() => handleSectionClick('contact')}
                className={desktopLinkClass(currentSection === 'contact')}
              >
                Contact
              </button>
            </>
          ) : (
            <>
              <Link to="/" className={desktopLinkClass(false)}>
                Ventures
              </Link>
              <a
                href={jewelleryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={desktopLinkClass(false)}
              >
                Jewellery ↗
              </a>
              <Link to="/studio" className={desktopLinkClass(currentSection === 'studio')}>
                Software Studio
              </Link>
              <Link to="/saas" className={desktopLinkClass(currentSection === 'saas')}>
                SaaS
              </Link>
              <button
                type="button"
                onClick={() => onOpenInquiry(ctaBranch)}
                className={desktopLinkClass(false)}
              >
                Contact
              </button>
            </>
          )}
        </nav>

        {/* Right: CTA + Mobile Menu Button */}
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => onOpenInquiry(ctaBranch)}
            className={
              isPrimaryButton
                ? 'hidden sm:inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm transition-all duration-state-change ease-state-change hover:bg-primary-hover focus-visible:outline focus-visible:outline-1 focus-visible:outline-primary cursor-pointer'
                : 'hidden sm:inline-flex items-center justify-center rounded-full border border-primary bg-transparent text-primary px-gutter-lg py-gutter-sm transition-all duration-state-change ease-state-change hover:bg-primary hover:text-on-primary focus-visible:outline focus-visible:outline-1 focus-visible:outline-primary cursor-pointer'
            }
          >
            <span className="font-label text-label-lg">{ctaLabel}</span>
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container p-gutter-sm text-on-surface hover:border-primary transition-colors duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-outline-variant bg-surface-container px-page-margin py-gutter-md flex flex-col gap-gutter-md">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-gutter-sm">
            {onNavigateSection ? (
              <>
                <button
                  type="button"
                  onClick={() => handleSectionClick('hub')}
                  className={`text-left font-label text-label-lg py-gutter-xs cursor-pointer ${
                    currentSection === 'hub' ? 'text-on-surface font-semibold' : 'text-on-surface-variant'
                  }`}
                >
                  Venture Hub (zafira.lk)
                </button>
                <a
                  href={jewelleryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="font-label text-label-lg text-on-surface-variant hover:text-on-surface py-gutter-xs"
                >
                  Zafira Jewellery ↗
                </a>
                <button
                  type="button"
                  onClick={() => handleSectionClick('studio')}
                  className={`text-left font-label text-label-lg py-gutter-xs cursor-pointer ${
                    currentSection === 'studio' ? 'text-on-surface font-semibold' : 'text-on-surface-variant'
                  }`}
                >
                  Zafira Studio (/studio)
                </button>
                <button
                  type="button"
                  onClick={() => handleSectionClick('saas')}
                  className={`text-left font-label text-label-lg py-gutter-xs cursor-pointer ${
                    currentSection === 'saas' ? 'text-on-surface font-semibold' : 'text-on-surface-variant'
                  }`}
                >
                  Zafira SaaS (/saas)
                </button>
                <button
                  type="button"
                  onClick={() => handleSectionClick('contact')}
                  className={`text-left font-label text-label-lg py-gutter-xs cursor-pointer ${
                    currentSection === 'contact' ? 'text-on-surface font-semibold' : 'text-on-surface-variant'
                  }`}
                >
                  Contact (#contact)
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="font-label text-label-lg text-on-surface py-gutter-xs"
                >
                  Venture Hub (zafira.lk)
                </Link>
                <a
                  href={jewelleryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="font-label text-label-lg text-on-surface-variant hover:text-on-surface py-gutter-xs"
                >
                  Zafira Jewellery ↗
                </a>
                <Link
                  to="/studio"
                  onClick={() => setMobileOpen(false)}
                  className="font-label text-label-lg text-on-surface-variant hover:text-on-surface py-gutter-xs"
                >
                  Zafira Studio (/studio)
                </Link>
                <Link
                  to="/saas"
                  onClick={() => setMobileOpen(false)}
                  className="font-label text-label-lg text-on-surface-variant hover:text-on-surface py-gutter-xs"
                >
                  Zafira SaaS (/saas)
                </Link>
              </>
            )}
          </nav>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenInquiry(ctaBranch);
            }}
            className="w-full inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change cursor-pointer"
          >
            {ctaLabel}
          </button>
        </div>
      )}

      {onNavigateSection && (
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-transparent overflow-hidden"
        >
          <div
            className="h-full bg-accent transition-[width] duration-150 ease-out"
            style={{ width: `${Math.max(0, Math.min(100, scrollProgress))}%` }}
          />
        </div>
      )}
    </header>
  );
}
