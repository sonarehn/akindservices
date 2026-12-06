import { useEffect, useState } from 'react';
import { BomDrawer } from './components/BomDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { QuoteModal } from './components/QuoteModal';
import { AuthProvider } from './context/AuthContext';
import { BomProvider } from './context/BomContext';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { DashboardPage } from './pages/DashboardPage';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ServicesPage } from './pages/ServicesPage';
import type { PageId } from './types';

const PAGE_TITLES: Record<PageId, string> = {
  home: 'AK Industrial Services — Engineer, Contractor & Supplier',
  products: 'Products & Live Stock — AK Industrial Services',
  services: 'Engineering Services — AK Industrial Services',
  about: 'About Us — AK Industrial Services',
  contact: 'Contact & Inquiry Tracker — AK Industrial Services',
  dashboard: 'Operations Dashboard — AK Industrial Services',
};

function parseHashToPage(hash: string): PageId {
  const cleaned = hash.replace(/^#\/?/, '').toLowerCase();
  if (cleaned === 'products') return 'products';
  if (cleaned === 'services') return 'services';
  if (cleaned === 'about') return 'about';
  if (cleaned === 'contact') return 'contact';
  if (cleaned === 'dashboard') return 'dashboard';
  return 'home';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>(() =>
    parseHashToPage(window.location.hash)
  );
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteBrand, setQuoteBrand] = useState('General Bulk Inquiry');
  const [prefillService, setPrefillService] = useState<string | undefined>(undefined);
  const [prefillScope, setPrefillScope] = useState<string | undefined>(undefined);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(parseHashToPage(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.title = PAGE_TITLES[currentPage];
  }, [currentPage]);

  const handleNavigate = (page: PageId) => {
    const nextHash = page === 'home' ? '#/' : `#/${page}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenQuote = (brand?: string) => {
    setQuoteBrand(brand || 'General Inquiry');
    setQuoteModalOpen(true);
  };

  const handleScheduleService = (serviceType: string, scopeDetails?: string) => {
    setPrefillService(serviceType);
    setPrefillScope(scopeDetails);
    handleNavigate('contact');
  };

  return (
    <AuthProvider>
      <BomProvider>
        <div className="min-h-screen flex flex-col pb-16 md:pb-0 bg-surface text-on-surface font-body antialiased">
          <Header
            currentPage={currentPage}
            onNavigate={handleNavigate}
            onOpenQuote={handleOpenQuote}
          />

          <main className="flex-1 flex flex-col">
            {currentPage === 'home' && (
              <HomePage onNavigate={handleNavigate} onOpenQuote={handleOpenQuote} />
            )}
            {currentPage === 'products' && <ProductsPage onOpenQuote={handleOpenQuote} />}
            {currentPage === 'services' && (
              <ServicesPage
                onNavigate={handleNavigate}
                onScheduleService={handleScheduleService}
              />
            )}
            {currentPage === 'about' && <AboutPage />}
            {currentPage === 'contact' && (
              <ContactPage
                prefillService={prefillService}
                prefillScope={prefillScope}
                onClearPrefill={() => {
                  setPrefillService(undefined);
                  setPrefillScope(undefined);
                }}
              />
            )}
            {currentPage === 'dashboard' && <DashboardPage onNavigate={handleNavigate} />}
          </main>

          <Footer
            currentPage={currentPage}
            onNavigate={handleNavigate}
            onOpenQuote={handleOpenQuote}
          />

          <QuoteModal
            isOpen={quoteModalOpen}
            initialBrand={quoteBrand}
            onClose={() => setQuoteModalOpen(false)}
            onNavigate={handleNavigate}
          />

          <BomDrawer onNavigate={handleNavigate} />
        </div>
      </BomProvider>
    </AuthProvider>
  );
}
