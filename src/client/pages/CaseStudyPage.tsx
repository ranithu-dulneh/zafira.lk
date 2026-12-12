import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchProjectBySlug } from '../api';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import type { InquiryBranch, Project, SiteSettings } from '../types';

interface CaseStudyPageProps {
  projects: Project[];
  settings: SiteSettings;
  onOpenInquiry: (branch: InquiryBranch, subject?: string) => void;
}

export function CaseStudyPage({ projects, settings, onOpenInquiry }: CaseStudyPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const cached = projects.find((p) => p.slug === slug) ?? null;

  const [project, setProject] = useState<Project | null>(cached);
  const [loading, setLoading] = useState(!cached);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (cached) {
      setProject(cached);
      setLoading(false);
      setNotFound(false);
      return;
    }
    if (!slug) return;
    let active = true;
    setLoading(true);
    fetchProjectBySlug(slug)
      .then((res) => {
        if (!active) return;
        setProject(res.project);
        setNotFound(false);
      })
      .catch(() => {
        if (!active) return;
        setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, cached]);

  useEffect(() => {
    document.title = project
      ? `${project.title} — ZAFIRA STUDIO`
      : 'Case Study — ZAFIRA STUDIO';
  }, [project]);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface">
      <Navbar mode="studio" jewelleryUrl={settings.jewellery_url} onOpenInquiry={onOpenInquiry} />

      <main className="flex-1 w-full max-w-5xl mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
        <div>
          <Link
            to="/studio"
            className="inline-flex items-center gap-gutter-xs font-mono text-mono-sm text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
          >
            ← Back to Studio Portfolio
          </Link>
        </div>

        {loading ? (
          <div className="h-96 rounded-md border border-outline-variant bg-surface-container animate-pulse" />
        ) : notFound || !project ? (
          <div className="rounded-md border border-outline-variant bg-surface-container p-gutter-xl flex flex-col gap-gutter-md items-start">
            <h1 className="font-headline text-headline-lg text-on-surface">
              Case study not found
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              The requested project could not be located or is currently unpublished.
            </p>
            <Link
              to="/studio"
              className="rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg"
            >
              Return to Studio
            </Link>
          </div>
        ) : (
          <article className="animate-fade-up flex flex-col gap-gutter-xl">
            <header className="flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="inline-flex items-center rounded-full border border-outline-variant bg-surface-pill px-gutter-md py-gutter-xs font-label text-label-micro uppercase text-on-surface">
                  {project.category} • {project.status}
                </span>
                {project.is_featured && (
                  <span className="inline-flex items-center rounded-full border border-outline-variant bg-status-beta-bg px-gutter-md py-gutter-xs font-mono text-mono-sm text-status-beta">
                    Flagship Case Study
                  </span>
                )}
              </div>

              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
                {project.title}
              </h1>

              <p className="font-body text-body-lg text-on-surface-variant max-w-3xl text-pretty">
                {project.summary}
              </p>
            </header>

            <div className="editorial-card overflow-hidden rounded-md border border-outline-variant bg-surface-container p-gutter-md">
              <div className="overflow-hidden rounded border border-outline-variant aspect-video bg-surface-container-low">
                <img
                  src={project.image_url || '/images/studio-preview.svg'}
                  alt={project.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
              <div className="lg:col-span-8 editorial-card rounded-md border border-outline-variant bg-surface-container p-gutter-xl flex flex-col gap-gutter-md">
                <h2 className="font-label text-label-micro uppercase text-on-surface-variant">
                  ARCHITECTURAL OVERVIEW
                </h2>
                <div className="font-body text-body-lg text-on-surface whitespace-pre-line">
                  {project.details || project.summary}
                </div>
              </div>

              <aside className="lg:col-span-4 editorial-card rounded-md border border-outline-variant bg-surface-container p-gutter-lg flex flex-col gap-gutter-lg">
                <div className="flex flex-col gap-gutter-sm">
                  <h2 className="font-label text-label-micro uppercase text-on-surface-variant">
                    TECHNOLOGY STACK
                  </h2>
                  <div className="flex flex-wrap gap-gutter-sm">
                    {project.tech_stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-surface-variant"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border-t border-outline-variant pt-gutter-md flex flex-col gap-gutter-sm">
                  {project.live_url && (
                    <a
                      href={project.live_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center rounded-full border border-primary bg-transparent text-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-primary hover:text-on-primary transition-colors duration-state-change"
                    >
                      Visit Live Project ↗
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenInquiry('studio', `Project Inquiry: ${project.title}`)}
                    className="w-full inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change cursor-pointer"
                  >
                    Start a Similar Project →
                  </button>
                </div>
              </aside>
            </div>
          </article>
        )}
      </main>

      <Footer mode="studio" settings={settings} />
    </div>
  );
}
