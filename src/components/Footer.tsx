import { BrandLogo } from './BrandLogo';
import { CONTACT_INFO, KEY_PARTNER_TAGS } from '../data/catalog';
import type { PageId } from '../types';

interface FooterProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenQuote: (brand?: string) => void;
}

const FOOTER_LINKS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'products', label: 'Products & Live Stock' },
  { id: 'services', label: 'Engineering Services' },
  { id: 'about', label: 'About Us' },
  { id: 'contact', label: 'Contact & Track' },
  { id: 'dashboard', label: 'Operations Dashboard' },
];

export function Footer({ currentPage, onNavigate, onOpenQuote }: FooterProps) {
  return (
    <>
      <footer className="bg-inverse-surface text-inverse-on-surface border-t border-outline-variant">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 md:py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 md:pb-10 border-b border-outline/30">
            <div className="md:col-span-4 flex flex-col gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-primary text-on-primary font-display text-title-md border-b-2 border-secondary">
                  AK
                </div>
                <span className="font-title text-title-lg text-inverse-on-surface">
                  {CONTACT_INFO.companyName}
                </span>
              </div>
              <p className="font-body text-body-md text-inverse-on-surface/80 text-pretty">
                {CONTACT_INFO.address}
              </p>
              <a
                href={CONTACT_INFO.phoneHref}
                className="font-body text-body-md font-bold text-[#FBBF24] tabular-nums hover:underline self-start"
              >
                Tel: {CONTACT_INFO.phoneDisplay}
              </a>
            </div>

            <div className="md:col-span-3 flex flex-col gap-3">
              <span className="font-label text-label-md text-inverse-on-surface/70 tracking-wider">
                NAVIGATION
              </span>
              <div className="flex flex-col items-start gap-2">
                {FOOTER_LINKS.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className="font-body text-body-md text-inverse-on-surface/90 hover:text-[#FBBF24] hover:underline text-left transition-colors"
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-5 flex flex-col gap-3">
              <span className="font-label text-label-md text-inverse-on-surface/70 tracking-wider">
                KEY AUTHORIZED PARTNERS
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {KEY_PARTNER_TAGS.map((partner) => (
                  <button
                    key={partner}
                    type="button"
                    onClick={() => onOpenQuote(partner)}
                    className="inline-flex items-center gap-2 rounded border border-white/15 bg-white/5 px-2.5 py-2 text-left font-body text-body-md text-inverse-on-surface hover:bg-white/10 hover:border-[#FBBF24]/60 transition-colors"
                  >
                    <BrandLogo brandKey={partner} size="sm" />
                    <span className="truncate">{partner}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="font-body text-body-md text-inverse-on-surface/70">
              © 2026 {CONTACT_INFO.companyName}. All Rights Reserved.
            </p>
            <span className="font-body text-body-md text-inverse-on-surface/70">
              {CONTACT_INFO.locationTag}
            </span>
          </div>
        </div>
      </footer>

      {/* Sticky Mobile Action Dock */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-outline-variant bg-surface-container-lowest px-4 py-2.5 flex items-center gap-3">
        {currentPage === 'contact' ? (
          <a
            href={CONTACT_INFO.phoneHref}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-secondary px-4 py-2.5 font-label text-label-lg text-on-secondary tabular-nums whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              call
            </span>
            <span>Call {CONTACT_INFO.phoneDisplay}</span>
          </a>
        ) : (
          <>
            <a
              href={CONTACT_INFO.phoneHref}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-outline-variant bg-surface px-4 py-2.5 font-label text-label-lg text-on-surface tabular-nums whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-md text-secondary" aria-hidden="true">
                call
              </span>
              <span>Call desk</span>
            </a>

            {currentPage === 'services' ? (
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="flex-1 inline-flex items-center justify-center rounded-full bg-primary px-4 py-2.5 text-on-primary font-label text-label-lg whitespace-nowrap"
              >
                <span>Book inspection</span>
              </button>
            ) : currentPage === 'about' ? (
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="flex-1 inline-flex items-center justify-center rounded-full bg-primary px-4 py-2.5 text-on-primary font-label text-label-lg whitespace-nowrap"
              >
                <span>Contact us</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onOpenQuote(
                    currentPage === 'products' ? 'Products Inquiry' : 'Mobile Quick Quote'
                  )
                }
                className="flex-1 inline-flex items-center justify-center rounded-full bg-primary px-4 py-2.5 text-on-primary font-label text-label-lg whitespace-nowrap"
              >
                <span>Request quote</span>
              </button>
            )}
          </>
        )}
      </div>
    </>
  );
}
