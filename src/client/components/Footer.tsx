import { Link } from 'react-router-dom';
import type { SiteSettings } from '../types';
import type { ScrollSectionId } from './Navbar';

interface FooterProps {
  mode: 'hub' | 'studio' | 'saas';
  settings: SiteSettings;
  onNavigateSection?: (section: ScrollSectionId) => void;
}

export function Footer({ mode, settings, onNavigateSection }: FooterProps) {
  return (
    <footer className="w-full border-t border-outline-variant bg-surface">
      <div className="max-w-7xl mx-auto px-page-margin py-gutter-lg flex flex-col md:flex-row items-center justify-between gap-gutter-md">
        {mode === 'hub' ? (
          <>
            <p className="font-mono text-mono-sm text-on-surface-variant text-center md:text-left">
              Directory:{' '}
              <a
                href={settings.jewellery_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-on-surface transition-colors duration-state-change"
              >
                jewellery.zafira.lk
              </a>{' '}
              |{' '}
              {onNavigateSection ? (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('studio')}
                    className="hover:text-on-surface transition-colors duration-state-change cursor-pointer"
                  >
                    /studio
                  </button>{' '}
                  |{' '}
                  <button
                    type="button"
                    onClick={() => onNavigateSection('saas')}
                    className="hover:text-on-surface transition-colors duration-state-change cursor-pointer"
                  >
                    /saas
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/studio"
                    className="hover:text-on-surface transition-colors duration-state-change"
                  >
                    /studio
                  </Link>{' '}
                  |{' '}
                  <Link
                    to="/saas"
                    className="hover:text-on-surface transition-colors duration-state-change"
                  >
                    /saas
                  </Link>
                </>
              )}
            </p>
            <p className="font-mono text-mono-sm text-on-surface-variant flex items-center gap-gutter-md">
              <span>Colombo, Sri Lanka • © 2026 Zafira</span>
              <Link
                to="/admin"
                className="text-on-surface-variant/70 hover:text-on-surface transition-colors duration-state-change"
              >
                Admin
              </Link>
            </p>
          </>
        ) : (
          <>
            <p className="font-mono text-mono-sm text-on-surface-variant">
              {mode === 'studio'
                ? 'ZAFIRA STUDIO — Part of the Zafira.lk Ecosystem'
                : 'ZAFIRA SAAS — Part of the Zafira.lk Ecosystem'}
            </p>
            <p className="font-mono text-mono-sm text-on-surface-variant flex flex-wrap items-center gap-gutter-sm">
              <a
                href={`mailto:${mode === 'studio' ? settings.studio_email : settings.support_email}`}
                className="hover:text-on-surface transition-colors duration-state-change"
              >
                {mode === 'studio' ? settings.studio_email : settings.support_email}
              </a>
              <span aria-hidden="true">•</span>
              <Link to="/" className="hover:text-on-surface transition-colors duration-state-change">
                Return to zafira.lk ↑
              </Link>
              <span aria-hidden="true">•</span>
              <Link
                to="/admin"
                className="text-on-surface-variant/70 hover:text-on-surface transition-colors duration-state-change"
              >
                Admin
              </Link>
            </p>
          </>
        )}
      </div>
    </footer>
  );
}
