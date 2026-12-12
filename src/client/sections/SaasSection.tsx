import { useState } from 'react';
import { Reveal } from '../components/Reveal';
import type { InquiryBranch, SaasProduct, SaasStatus } from '../types';

interface SaasSectionProps {
  saasProducts: SaasProduct[];
  loading: boolean;
  onOpenInquiry: (branch: InquiryBranch, subject?: string) => void;
}

type FilterValue = 'all' | SaasStatus;

const FILTER_TABS: Array<{ value: FilterValue; label: string }> = [
  { value: 'all', label: 'All Products' },
  { value: 'live', label: 'Live' },
  { value: 'beta', label: 'Beta' },
  { value: 'coming-soon', label: 'In Development' },
];

export function SaasSection({ saasProducts, loading, onOpenInquiry }: SaasSectionProps) {
  const [filter, setFilter] = useState<FilterValue>('all');

  const flagship = saasProducts.find((p) => p.is_flagship) ?? null;
  const flagshipMatches =
    flagship !== null && (filter === 'all' || flagship.status === filter);

  const gridProducts = saasProducts.filter((p) => {
    if (flagship && p.id === flagship.id && flagshipMatches) return false;
    return filter === 'all' || p.status === filter;
  });

  function renderStatusBadge(status: SaasStatus) {
    if (status === 'live') {
      return (
        <span
          role="status"
          className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-status-live-bg px-gutter-sm py-gutter-xs text-status-live"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-status-live pulse-dot" aria-hidden="true" />
          <span className="font-mono text-mono-sm">Live</span>
        </span>
      );
    }
    if (status === 'beta') {
      return (
        <span
          role="status"
          className="inline-flex items-center rounded-full border border-outline-variant bg-status-beta-bg px-gutter-sm py-gutter-xs text-status-beta"
        >
          <span className="font-mono text-mono-sm">Beta</span>
        </span>
      );
    }
    return (
      <span
        role="status"
        className="inline-flex items-center rounded-full border border-outline-variant bg-surface-pill px-gutter-sm py-gutter-xs text-on-surface-variant"
      >
        <span className="font-mono text-mono-sm">Coming Soon</span>
      </span>
    );
  }

  return (
    <section
      id="saas"
      aria-labelledby="saas-section-heading"
      className="scroll-mt-20 border-t border-outline-variant bg-surface py-section"
    >
      <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-section">
        {/* SaaS Hero */}
        <Reveal>
          <div className="flex flex-col items-start gap-gutter-md max-w-4xl">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="inline-flex items-center rounded-full border border-outline-variant bg-surface-pill px-gutter-md py-gutter-xs text-on-surface">
                <span className="font-label text-label-micro uppercase">
                  ZAFIRA SAAS • PROPRIETARY SOFTWARE SUITE
                </span>
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant">/saas</span>
            </div>

            <h2
              id="saas-section-heading"
              className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
            >
              Focused software built for real-world operations.
            </h2>

            <p className="font-body text-body-lg text-on-surface-variant max-w-2xl text-pretty">
              Independent cloud tools engineered in-house by Zafira. Designed for speed, clarity, and
              everyday business workflows.
            </p>

            {/* Horizontal Filter Pill Bar */}
            <div
              role="tablist"
              aria-label="Filter SaaS products by status"
              className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs"
            >
              {FILTER_TABS.map((tab) => {
                const selected = filter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setFilter(tab.value)}
                    className={`rounded-full border px-gutter-md py-gutter-xs font-label text-label-lg transition-all duration-state-change ease-state-change cursor-pointer ${
                      selected
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-outline-variant bg-surface-container text-on-surface-variant hover:border-accent hover:text-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {loading ? (
          <div className="h-72 rounded-md border border-outline-variant bg-surface-container animate-pulse" />
        ) : (
          <>
            {/* Flagship Product Spotlight */}
            {flagship && flagshipMatches && (
              <Reveal>
                <div aria-label="Flagship Product Spotlight">
                  <article className="group editorial-card rounded-md border border-outline-variant bg-surface-container p-gutter-xl grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl items-center hover:border-accent">
                    <div className="flex flex-col gap-gutter-md">
                      <div className="flex flex-wrap items-center gap-gutter-md">
                        <span
                          role="status"
                          className="inline-flex items-center rounded-full border border-outline-variant bg-surface-pill px-gutter-sm py-gutter-xs text-on-surface"
                        >
                          <span className="font-mono text-mono-sm">
                            {flagship.preview_meta?.badge ||
                              `${flagship.status.toUpperCase()} • FLAGSHIP`}
                          </span>
                        </span>
                        <span className="font-mono text-mono-sm text-on-surface-variant">
                          {flagship.domain_label}
                        </span>
                      </div>

                      <h3 className="font-headline text-headline-lg text-on-surface">
                        {flagship.name}
                      </h3>

                      <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                        {flagship.tagline}
                      </p>

                      {flagship.features.length > 0 && (
                        <ul className="flex flex-col gap-gutter-sm py-gutter-xs">
                          {flagship.features.map((feat) => (
                            <li key={feat} className="flex items-center gap-gutter-sm">
                              <span
                                className="material-symbols-outlined text-title-md text-accent"
                                aria-hidden="true"
                              >
                                check
                              </span>
                              <span className="font-body text-body-md text-on-surface">{feat}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
                        {flagship.app_url && flagship.status !== 'coming-soon' ? (
                          <a
                            href={flagship.app_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus-visible:outline focus-visible:outline-1 focus-visible:outline-primary"
                          >
                            <span className="font-label text-label-lg">Launch App →</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenInquiry('saas', `Early Access: ${flagship.name}`)
                            }
                            className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm transition-colors duration-state-change ease-state-change hover:bg-primary-hover cursor-pointer"
                          >
                            <span className="font-label text-label-lg">Request Access →</span>
                          </button>
                        )}

                        {flagship.docs_url ? (
                          <a
                            href={flagship.docs_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center rounded-full border border-primary bg-transparent text-primary px-gutter-lg py-gutter-sm transition-colors duration-state-change ease-state-change hover:bg-primary hover:text-on-primary"
                          >
                            <span className="font-label text-label-lg">View Docs</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenInquiry('saas', `Documentation / Demo: ${flagship.name}`)
                            }
                            className="inline-flex items-center justify-center rounded-full border border-primary bg-transparent text-primary px-gutter-lg py-gutter-sm transition-colors duration-state-change ease-state-change hover:bg-primary hover:text-on-primary cursor-pointer"
                          >
                            <span className="font-label text-label-lg">Request Demo</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="overflow-hidden rounded border border-[#DFC9A6] bg-[#FBF6EC] p-gutter-sm aspect-video">
                      <img
                        src={flagship.image_url || '/images/zafira-crm.svg'}
                        alt={`${flagship.name} interface preview`}
                        className="w-full h-full object-cover rounded-sm transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                  </article>
                </div>
              </Reveal>
            )}

            {/* SaaS Product Directory Grid */}
            <div aria-labelledby="all-products-heading" className="flex flex-col gap-gutter-md">
              <h3
                id="all-products-heading"
                className="font-label text-label-micro uppercase text-on-surface-variant"
              >
                {filter === 'all' ? 'ALL PRODUCTS' : `${filter.replace('-', ' ').toUpperCase()} PRODUCTS`}
              </h3>

              {gridProducts.length === 0 && !flagshipMatches ? (
                <div className="rounded-md border border-outline-variant bg-surface-container p-gutter-xl text-center">
                  <p className="font-body text-body-md text-on-surface-variant">
                    No SaaS products match this filter yet.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
                  {gridProducts.map((product, idx) => {
                    const meta = product.preview_meta || {};
                    const hasRows = Array.isArray(meta.rows) && meta.rows.length > 0;
                    const hasChart = Array.isArray(meta.chartBars) && meta.chartBars.length > 0;

                    return (
                      <Reveal key={product.id} delay={idx * 90} className="h-full">
                        <article className="group editorial-card h-full flex flex-col justify-between gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg hover:border-accent">
                          <div className="flex flex-col gap-gutter-md">
                            <header className="flex items-center justify-between gap-gutter-sm">
                              <span
                                className="material-symbols-outlined text-headline-md text-accent"
                                aria-hidden="true"
                              >
                                {product.icon || 'hub'}
                              </span>
                              {renderStatusBadge(product.status)}
                            </header>

                            <div className="flex flex-col gap-gutter-xs">
                              <h4 className="font-title text-headline-md text-on-surface">
                                {product.name}
                              </h4>
                              <span className="font-mono text-mono-sm text-on-surface-variant">
                                {product.domain_label}
                              </span>
                            </div>

                            {product.image_url ? (
                              <div className="overflow-hidden rounded border border-outline-variant aspect-video bg-surface-container-low">
                                <img
                                  src={product.image_url}
                                  alt={product.name}
                                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                                />
                              </div>
                            ) : (
                              <div
                                className="rounded border border-outline-variant bg-surface p-gutter-md flex flex-col gap-gutter-sm"
                                aria-hidden="true"
                              >
                                <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-xs">
                                  <span className="font-mono text-mono-sm text-on-surface">
                                    {meta.header || product.name.toUpperCase()}
                                  </span>
                                  <span
                                    className={`font-mono text-mono-sm ${
                                      product.status === 'live'
                                        ? 'text-status-live'
                                        : 'text-on-surface-variant'
                                    }`}
                                  >
                                    {meta.statusText || product.status.toUpperCase()}
                                  </span>
                                </div>

                                {hasChart ? (
                                  <div className="flex items-end gap-gutter-xs h-10 pt-gutter-xs">
                                    {meta.chartBars!.map((height, barIdx) => (
                                      <div
                                        key={barIdx}
                                        style={{ height: `${Math.max(15, Math.min(100, height))}%` }}
                                        className={`flex-1 rounded-sm transition-all duration-300 ${
                                          barIdx === meta.chartBars!.length - 1
                                            ? 'bg-primary'
                                            : barIdx === meta.chartBars!.length - 2
                                              ? 'bg-accent'
                                              : 'bg-outline-variant'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                ) : hasRows ? (
                                  meta.rows!.map((row) => (
                                    <div
                                      key={row.label}
                                      className="flex items-center justify-between"
                                    >
                                      <span className="font-mono text-mono-sm text-on-surface-variant">
                                        {row.label}
                                      </span>
                                      <span className="font-mono text-mono-sm text-on-surface">
                                        {row.value}
                                      </span>
                                    </div>
                                  ))
                                ) : (
                                  (product.features.slice(0, 2).length > 0
                                    ? product.features.slice(0, 2)
                                    : ['Edge Deployment', 'Unified Auth']
                                  ).map((feat) => (
                                    <div key={feat} className="flex items-center justify-between">
                                      <span className="font-mono text-mono-sm text-on-surface-variant truncate">
                                        {feat}
                                      </span>
                                      <span className="font-mono text-mono-sm text-on-surface">
                                        Ready
                                      </span>
                                    </div>
                                  ))
                                )}
                              </div>
                            )}

                            <p className="font-body text-body-md text-on-surface-variant text-pretty">
                              {product.tagline}
                            </p>
                          </div>

                          <footer className="pt-gutter-sm flex items-center justify-between gap-gutter-sm">
                            {product.status === 'coming-soon' || !product.app_url ? (
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenInquiry('saas', `Waitlist: ${product.name}`)
                                }
                                className="inline-flex items-center font-label text-label-lg text-on-surface hover:text-accent transition-colors duration-state-change cursor-pointer"
                              >
                                Join Waitlist →
                              </button>
                            ) : (
                              <a
                                href={product.app_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center font-label text-label-lg text-on-surface hover:text-accent transition-colors duration-state-change"
                              >
                                Open App →
                              </a>
                            )}

                            {product.docs_url && (
                              <a
                                href={product.docs_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-mono text-mono-sm text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
                              >
                                Docs ↗
                              </a>
                            )}
                          </footer>
                        </article>
                      </Reveal>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {/* Engineering Standard Strip */}
        <Reveal>
          <div aria-label="Engineering Standards" className="border-t border-outline-variant pt-gutter-xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-xl">
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-title-md text-accent" aria-hidden="true">
                    bolt
                  </span>
                  <h4 className="font-title text-title-md text-on-surface">Edge-First Speed</h4>
                </div>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  Sub-second load times powered by global Cloudflare edge infrastructure.
                </p>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-title-md text-accent" aria-hidden="true">
                    filter_none
                  </span>
                  <h4 className="font-title text-title-md text-on-surface">Zero-Bloat Design</h4>
                </div>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  Clean, distraction-free interfaces focused only on essential workflows.
                </p>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-title-md text-accent" aria-hidden="true">
                    hub
                  </span>
                  <h4 className="font-title text-title-md text-on-surface">Unified Ecosystem</h4>
                </div>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  Seamless single-sign-on and data compatibility across all Zafira tools.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
