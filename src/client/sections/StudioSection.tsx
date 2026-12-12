import { Link } from 'react-router-dom';
import { Reveal } from '../components/Reveal';
import type { InquiryBranch, Project } from '../types';

interface StudioSectionProps {
  projects: Project[];
  loading: boolean;
  onOpenInquiry: (branch: InquiryBranch, subject?: string) => void;
}

export function StudioSection({ projects, loading, onOpenInquiry }: StudioSectionProps) {
  const flagship = projects.find((p) => p.is_featured) ?? projects[0] ?? null;
  const sideProjects = projects.filter((p) => p.id !== flagship?.id).slice(0, 3);
  const extraProjects = projects.filter(
    (p) => p.id !== flagship?.id && !sideProjects.some((s) => s.id === p.id)
  );

  return (
    <section
      id="studio"
      aria-labelledby="studio-section-heading"
      className="scroll-mt-20 border-t border-outline-variant bg-surface-alt dot-backdrop py-section"
    >
      <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-section">
        {/* Studio Hero */}
        <Reveal>
          <div className="flex flex-col items-start gap-gutter-md max-w-4xl">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="inline-flex items-center rounded-full border border-outline-variant bg-surface-pill px-gutter-md py-gutter-xs text-on-surface">
                <span className="font-label text-label-micro uppercase">
                  ZAFIRA STUDIO • CUSTOM SOFTWARE DEVELOPMENT
                </span>
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant">/studio</span>
            </div>

            <h2
              id="studio-section-heading"
              className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
            >
              We build high-performance software for complex workflows.
            </h2>

            <p className="font-body text-body-lg text-on-surface-variant max-w-2xl text-pretty">
              The custom digital engineering portfolio of Zafira. Architecting scalable web platforms,
              bespoke business software, and cloud-native infrastructure.
            </p>

            <div className="flex flex-wrap items-center justify-between gap-gutter-md w-full pt-gutter-xs">
              <p className="font-mono text-mono-sm text-on-surface-variant">
                Custom Web Apps • Cloud-Native Architecture • End-to-End Delivery
              </p>
              <button
                type="button"
                onClick={() => onOpenInquiry('studio', 'Custom Software Project')}
                className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change cursor-pointer"
              >
                Start a Project →
              </button>
            </div>
          </div>
        </Reveal>

        {/* Featured Work / Case Studies Bento Grid */}
        <div aria-label="Featured Case Studies" className="flex flex-col gap-gutter-lg">
          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
              <div className="lg:col-span-7 h-96 rounded-md border border-outline-variant bg-surface-container animate-pulse" />
              <div className="lg:col-span-5 h-96 rounded-md border border-outline-variant bg-surface-container animate-pulse" />
            </div>
          ) : projects.length === 0 ? (
            <div className="rounded-md border border-outline-variant bg-surface-container p-gutter-xl text-center">
              <p className="font-body text-body-lg text-on-surface-variant">
                No published studio projects yet. Add projects from the{' '}
                <Link to="/admin" className="text-on-surface underline">
                  Admin Panel
                </Link>
                .
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
                {/* Flagship Project Card */}
                {flagship && (
                  <Reveal className="lg:col-span-7 h-full">
                    <article className="group editorial-card h-full flex flex-col justify-between rounded-md border border-outline-variant bg-surface-container p-gutter-lg hover:border-accent">
                      <div className="flex flex-col gap-gutter-lg">
                        <div className="overflow-hidden rounded border border-outline-variant aspect-video bg-surface-container-low p-gutter-sm">
                          <img
                            src={flagship.image_url || '/images/studio-preview.svg'}
                            alt={flagship.title}
                            className="w-full h-full object-cover rounded-sm transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                        </div>

                        <div className="flex flex-col gap-gutter-sm">
                          <span className="font-label text-label-micro uppercase text-status-beta">
                            FLAGSHIP CASE STUDY • {flagship.category.toUpperCase()}
                          </span>
                          <h3 className="font-headline text-headline-lg text-on-surface">
                            {flagship.title}
                          </h3>
                          <p className="font-body text-body-lg text-on-surface-variant text-pretty max-w-prose">
                            {flagship.summary}
                          </p>
                        </div>
                      </div>

                      <footer className="pt-gutter-xl flex flex-wrap items-center justify-between gap-gutter-md border-t border-outline-variant mt-gutter-lg">
                        <div className="flex flex-wrap items-center gap-gutter-sm">
                          {flagship.tech_stack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-surface-variant"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                        <Link
                          to={`/studio/${flagship.slug}`}
                          className="inline-flex items-center gap-gutter-sm rounded border border-primary bg-transparent text-primary px-gutter-md py-gutter-sm transition-colors duration-state-change ease-state-change hover:bg-primary hover:text-on-primary"
                        >
                          <span className="font-label text-label-lg">View Case Study →</span>
                        </Link>
                      </footer>
                    </article>
                  </Reveal>
                )}

                {/* Right Column (~40%): Up to 3 Stacked Project Cards */}
                {sideProjects.length > 0 && (
                  <div className="lg:col-span-5 grid grid-cols-1 gap-gutter-lg">
                    {sideProjects.map((project, idx) => (
                      <Reveal key={project.id} delay={idx * 90} className="h-full">
                        <article className="editorial-card h-full flex flex-col justify-between gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg hover:border-accent">
                          <div className="flex flex-col gap-gutter-sm">
                            <div className="flex items-center justify-between gap-gutter-sm">
                              <span
                                role="status"
                                className="inline-flex items-center rounded-full border border-outline-variant bg-surface-pill px-gutter-sm py-gutter-xs text-on-surface"
                              >
                                <span className="font-mono text-mono-sm">
                                  {project.category} • {project.status}
                                </span>
                              </span>
                            </div>
                            <h3 className="font-title text-headline-md text-on-surface">
                              {project.title}
                            </h3>
                            <p className="font-body text-body-md text-on-surface-variant text-pretty">
                              {project.summary}
                            </p>
                          </div>
                          <footer className="flex items-center justify-between gap-gutter-sm">
                            <Link
                              to={`/studio/${project.slug}`}
                              className="inline-flex items-center font-label text-label-lg text-on-surface hover:text-accent transition-colors duration-state-change"
                            >
                              View Case Study →
                            </Link>
                            {project.live_url && (
                              <a
                                href={project.live_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-mono text-mono-sm text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
                              >
                                Live ↗
                              </a>
                            )}
                          </footer>
                        </article>
                      </Reveal>
                    ))}
                  </div>
                )}
              </div>

              {/* Overflow Grid for Additional Published Projects */}
              {extraProjects.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg pt-gutter-sm">
                  {extraProjects.map((project, idx) => (
                    <Reveal key={project.id} delay={idx * 80} className="h-full">
                      <article className="editorial-card h-full flex flex-col justify-between gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg hover:border-accent">
                        <div className="flex flex-col gap-gutter-sm">
                          <span className="inline-flex self-start items-center rounded-full border border-outline-variant bg-surface-pill px-gutter-sm py-gutter-xs text-on-surface font-mono text-mono-sm">
                            {project.category} • {project.status}
                          </span>
                          <h3 className="font-title text-headline-md text-on-surface">
                            {project.title}
                          </h3>
                          <p className="font-body text-body-md text-on-surface-variant text-pretty">
                            {project.summary}
                          </p>
                        </div>
                        <footer className="flex items-center justify-between gap-gutter-sm">
                          <Link
                            to={`/studio/${project.slug}`}
                            className="inline-flex items-center font-label text-label-lg text-on-surface hover:text-accent transition-colors duration-state-change"
                          >
                            View Case Study →
                          </Link>
                        </footer>
                      </article>
                    </Reveal>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Core Capabilities & Tech Stack Strip */}
        <div aria-labelledby="capabilities-heading" className="flex flex-col gap-gutter-md">
          <h3
            id="capabilities-heading"
            className="font-label text-label-micro uppercase text-on-surface-variant"
          >
            OUR CORE STACK &amp; CAPABILITIES
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            {[
              {
                num: '01',
                icon: 'web',
                title: 'Full-Stack Web Apps',
                desc: 'React, Next.js, and TypeScript platforms engineered for speed.',
              },
              {
                num: '02',
                icon: 'school',
                title: 'Custom LMS & Portals',
                desc: 'Dedicated learning environments and role-based client portals.',
              },
              {
                num: '03',
                icon: 'cloud_sync',
                title: 'API & Cloud Architecture',
                desc: 'Resilient microservices, PostgreSQL/D1 schemas, and edge infra.',
              },
              {
                num: '04',
                icon: 'architecture',
                title: 'UI/UX Engineering',
                desc: 'Editorial design systems and accessible component libraries.',
              },
            ].map((cap, idx) => (
              <Reveal key={cap.title} delay={idx * 70} className="h-full">
                <div className="group editorial-card h-full flex flex-col gap-gutter-sm rounded-md border border-outline-variant bg-surface-container p-gutter-lg hover:border-accent">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline-variant bg-surface-pill text-accent transition-colors duration-300 group-hover:bg-primary group-hover:text-on-primary group-hover:border-primary">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        {cap.icon}
                      </span>
                    </span>
                    <span className="font-mono text-mono-sm text-on-surface-variant">{cap.num}</span>
                  </div>
                  <h4 className="font-title text-title-md text-on-surface pt-gutter-xs">{cap.title}</h4>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    {cap.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
