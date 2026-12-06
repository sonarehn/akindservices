import { useState } from 'react';
import { CONTACT_INFO } from '../data/catalog';
import type { PageId } from '../types';

interface HeaderProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenQuote: (brand?: string) => void;
}

const NAV_ITEMS: { id: PageId; label: string; mobileLabel: string }[] = [
  { id: 'home', label: 'Home', mobileLabel: 'Home' },
  { id: 'products', label: 'Products', mobileLabel: 'Products & Stock' },
  { id: 'services', label: 'Services', mobileLabel: 'Engineering Services' },
  { id: 'about', label: 'About', mobileLabel: 'About Us' },
  { id: 'contact', label: 'Contact', mobileLabel: 'Contact & Track' },
  { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Operations Dashboard' },
];

const MOBILE_SUBTITLES: Record<PageId, string> = {
  home: 'Nagpur · 441501',
  products: 'Products & Live Stock',
  services: 'Engineering Services',
  about: 'About Us',
  contact: 'Contact & Inquiry Tracker',
  dashboard: 'Operations Dashboard',
};

export function Header({ currentPage, onNavigate, onOpenQuote }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (page: PageId) => {
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  const handlePrimaryCta = () => {
    if (currentPage === 'contact') {
      const formEl = document.getElementById('inquiry-form');
      if (formEl) {
        formEl.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    onOpenQuote(
      currentPage === 'products' ? 'Bulk Product Inquiry' : 'General Bulk Inquiry'
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant bg-surface-container-lowest">
      {/* Desktop Header */}
      <div className="hidden md:block mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded shrink-0"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-gradient-to-br from-primary to-[#0A2558] text-on-primary font-display text-title-lg border-b-2 border-secondary shadow-xs">
              AK
            </div>
            <div className="flex flex-col">
              <span className="font-title text-title-md text-on-surface leading-tight whitespace-nowrap">
                {CONTACT_INFO.companyName}
              </span>
              <span className="font-label text-label-md text-secondary whitespace-nowrap">
                {CONTACT_INFO.tagline}
              </span>
            </div>
          </button>

          <nav aria-label="Primary" className="flex items-center gap-5 lg:gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-sm ${
                    isActive
                      ? 'text-primary border-b-2 border-primary py-1'
                      : 'text-on-surface-variant hover:text-primary py-1'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-4 shrink-0">
            <a
              href={CONTACT_INFO.phoneHref}
              className="hidden xl:inline-flex items-center gap-2 font-mono text-mono-sm text-on-surface-variant hover:text-primary tabular-nums whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                call
              </span>
              <span>{CONTACT_INFO.phoneDisplay}</span>
            </a>
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-on-primary font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span>{currentPage === 'contact' ? 'Send inquiry' : 'Request quote'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Header */}
      <div className="md:hidden px-4">
        <div className="flex h-14 items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-gradient-to-br from-primary to-[#0A2558] text-on-primary font-display text-title-md border-b-2 border-secondary">
              AK
            </div>
            <div className="flex flex-col">
              <span className="font-title text-title-md text-on-surface leading-tight whitespace-nowrap">
                {CONTACT_INFO.shortName}
              </span>
              <span className="font-label text-label-md text-secondary whitespace-nowrap">
                {MOBILE_SUBTITLES[currentPage]}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="border-t border-outline-variant py-3 flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-2 py-2.5 text-left font-label text-label-lg rounded transition-colors ${
                    isActive
                      ? 'text-primary bg-surface-container-low'
                      : 'text-on-surface hover:bg-surface-container-low/60'
                  }`}
                >
                  {item.mobileLabel}
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
