import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { fetchBootstrap } from './api';
import { InquiryModal } from './components/InquiryModal';
import { AdminPage } from './pages/AdminPage';
import { CaseStudyPage } from './pages/CaseStudyPage';
import { UnifiedSitePage } from './pages/UnifiedSitePage';
import type { Frontier, InquiryBranch, Project, SaasProduct, SiteSettings } from './types';

const DEFAULT_SETTINGS: SiteSettings = {
  jewellery_url: 'https://jewellery.zafira.lk',
  studio_email: 'studio@zafira.lk',
  support_email: 'support@zafira.lk',
  hub_headline: 'One brand. Distinct frontiers.',
  hub_subtitle:
    'Connecting customers across our fine jewellery retail, custom software studio, and proprietary SaaS platforms.',
};

export function App() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [frontiers, setFrontiers] = useState<Frontier[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [saasProducts, setSaasProducts] = useState<SaasProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryBranch, setInquiryBranch] = useState<InquiryBranch>('general');
  const [inquirySubject, setInquirySubject] = useState('');

  const loadBootstrap = useCallback(async () => {
    try {
      const data = await fetchBootstrap();
      setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
      setFrontiers(data.frontiers ?? []);
      setProjects(data.projects);
      setSaasProducts(data.saasProducts);
    } catch {
      // Keep default settings if offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBootstrap();
  }, [loadBootstrap]);

  function openInquiry(branch: InquiryBranch, subject = '') {
    setInquiryBranch(branch);
    setInquirySubject(subject);
    setInquiryOpen(true);
  }

  const unifiedElement = (
    <UnifiedSitePage
      settings={settings}
      frontiers={frontiers}
      projects={projects}
      saasProducts={saasProducts}
      loading={loading}
      onOpenInquiry={openInquiry}
    />
  );

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={unifiedElement} />
        <Route path="/studio" element={unifiedElement} />
        <Route path="/saas" element={unifiedElement} />
        <Route
          path="/studio/:slug"
          element={
            <CaseStudyPage
              projects={projects}
              settings={settings}
              onOpenInquiry={openInquiry}
            />
          }
        />
        <Route path="/admin" element={<AdminPage onDataChanged={() => void loadBootstrap()} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <InquiryModal
        open={inquiryOpen}
        initialBranch={inquiryBranch}
        initialSubject={inquirySubject}
        onClose={() => setInquiryOpen(false)}
      />
    </BrowserRouter>
  );
}

export default App;
