import { useMemo, useState } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { ResilientImage } from '../components/ResilientImage';
import {
  CONTACT_INFO,
  DIRECTORY_CATEGORIES,
  FLAGSHIP_BRANDS,
  IMAGE_ASSETS,
} from '../data/catalog';
import type { PageId } from '../types';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
  onOpenQuote: (brand?: string) => void;
}

export function HomePage({ onNavigate, onOpenQuote }: HomePageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const cat of DIRECTORY_CATEGORIES) {
      initial[cat.id] = Boolean(cat.defaultOpen);
    }
    return initial;
  });

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    if (!normalizedQuery) return DIRECTORY_CATEGORIES;
    return DIRECTORY_CATEGORIES.filter((cat) => {
      const catText = `${cat.title} ${cat.description} ${cat.brands
        .map((b) => `${b.label} ${b.mobileLabel}`)
        .join(' ')}`.toLowerCase();
      return catText.includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  const toggleCategory = (id: string) => {
    setOpenCategories((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const scrollToCategories = () => {
    const el = document.getElementById('categories');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* Split Architectural Hero */}
      <section className="border-b border-outline-variant bg-gradient-to-br from-[#F7F9FF] via-[#EEF3FC] to-[#FFF6ED]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 md:py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 flex flex-col gap-5 md:gap-6">
              <div className="inline-flex items-center gap-2 self-start rounded-full border border-secondary/30 bg-surface-container-lowest px-3 md:px-3.5 py-1 md:py-1.5 shadow-xs">
                <span className="material-symbols-outlined text-secondary text-title-md" aria-hidden="true">
                  verified
                </span>
                <span className="font-label text-label-md text-on-surface">
                  Authorized Industrial Dealer · Nagpur
                </span>
              </div>

              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
                Switchgear, cabling &amp; plant supply built for uptime
              </h1>

              <p className="font-body text-body-md md:text-body-lg text-on-surface-variant text-pretty max-w-prose">
                Authorized stockist and engineering supplier for 26+ leading OEMs—delivering LT/HT
                switchgear, control panel accessories, industrial cables, LED lighting, heavy-duty
                fans, and safety gear from Kalmeshwar, Nagpur.
              </p>

              <div className="hidden md:flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenQuote('Bulk BOM / Plant Supply')}
                  className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-on-primary font-label text-label-lg shadow-xs transition-colors duration-state-change ease-state-change hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span>Request bulk quote</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('products')}
                  className="inline-flex items-center justify-center rounded-full border border-secondary/40 bg-surface-container-lowest px-5 py-3 text-secondary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                >
                  <span>Build live BOM</span>
                </button>

                <button
                  type="button"
                  onClick={scrollToCategories}
                  className="inline-flex items-center justify-center rounded-full border border-primary/30 bg-surface-container-lowest px-5 py-3 text-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span>Explore 26 brands</span>
                </button>
              </div>

              {/* Mobile Hero Visual */}
              <div className="lg:hidden rounded border border-outline-variant bg-surface-container-lowest p-1.5 shadow-sm">
                <ResilientImage
                  src={IMAGE_ASSETS.heroSwitchgear}
                  alt="Modern industrial electrical switchgear cabinets and circuit breakers inside an engineering facility"
                  className="w-full h-48 sm:h-64 object-cover rounded-sm"
                  fallbackTitle="LT / HT Switchgear Facility"
                  fallbackIcon="electrical_services"
                />
              </div>

              {/* Key Procurement Metrics */}
              <div className="grid grid-cols-3 gap-3 md:gap-6 pt-3 md:pt-6 border-t border-outline-variant">
                <div className="flex flex-col gap-0.5 md:gap-1">
                  <span className="font-headline text-title-lg md:text-headline-md text-primary tabular-nums">
                    26+
                  </span>
                  <span className="font-body text-label-md md:text-body-md text-on-surface-variant">
                    OEM Partners
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 md:gap-1">
                  <span className="font-headline text-title-lg md:text-headline-md text-secondary tabular-nums">
                    14
                  </span>
                  <span className="font-body text-label-md md:text-body-md text-on-surface-variant">
                    Product Lines
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 md:gap-1">
                  <span className="font-headline text-title-lg md:text-headline-md text-tertiary tabular-nums">
                    441501
                  </span>
                  <span className="font-body text-label-md md:text-body-md text-on-surface-variant">
                    Nagpur Dispatch
                  </span>
                </div>
              </div>
            </div>

            {/* Desktop Hero Visual */}
            <div className="hidden lg:block lg:col-span-6">
              <div className="rounded border border-primary/20 bg-surface-container-lowest p-2.5 shadow-md">
                <ResilientImage
                  src={IMAGE_ASSETS.heroSwitchgear}
                  alt="Modern industrial electrical switchgear cabinets and circuit breakers inside an engineering facility"
                  className="w-full h-96 object-cover rounded-sm"
                  fallbackTitle="LT / HT Switchgear Facility"
                  fallbackIcon="electrical_services"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Tier-1 Partners */}
      <section id="featured-brands" className="py-8 md:py-16 border-b border-outline-variant bg-surface-container-low/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-5 md:gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-1 md:gap-2">
              <span className="font-label text-label-md text-secondary tracking-wider">
                CORE AUTHORIZED PARTNERS
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
                Flagship electrical &amp; automation brands
              </h2>
            </div>
            <button
              type="button"
              onClick={scrollToCategories}
              className="hidden md:inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline self-start md:self-auto"
            >
              <span>View all 26 brands below</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_downward
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 items-stretch">
            {FLAGSHIP_BRANDS.map((brand) => (
              <article
                key={brand.id}
                className={`h-full flex-col justify-between gap-3 md:gap-4 rounded border border-outline-variant bg-surface-container-lowest p-4 md:p-6 shadow-xs hover:shadow-md hover:border-primary/40 transition-all duration-state-change ${
                  brand.showOnMobileHome ? 'flex' : 'hidden md:flex'
                }`}
              >
                <div className="flex flex-col gap-3 md:gap-4">
                  <header className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex items-center -space-x-2 shrink-0">
                        {brand.id === 'bajaj-crompton' ? (
                          <>
                            <BrandLogo brandKey="bajaj" size="md" />
                            <BrandLogo brandKey="crompton" size="md" />
                          </>
                        ) : (
                          <BrandLogo brandKey={brand.name} size="md" />
                        )}
                      </div>
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <h3 className="font-title text-title-md md:text-title-lg text-on-surface leading-snug">
                          {brand.name}
                        </h3>
                        <p className="font-label text-label-md text-primary">{brand.subtitle}</p>
                      </div>
                    </div>
                    <span className="font-mono text-mono-sm text-on-surface-variant bg-surface-container-low border border-outline-variant/60 px-2 md:px-2.5 py-0.5 md:py-1 rounded shrink-0">
                      {brand.specBadge}
                    </span>
                  </header>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    {brand.description}
                  </p>
                </div>
                <footer className="pt-3 md:pt-4 border-t border-outline-variant flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onOpenQuote(brand.inquiryTopic)}
                    className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:text-secondary transition-colors"
                  >
                    <span>Inquire brand</span>
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                </footer>
              </article>
            ))}
          </div>

          <div className="md:hidden">
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline"
            >
              <span>Browse full 17-card brand catalog</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Full 26-Brand Directory via Expandable Category Accordions */}
      <section id="categories" className="py-8 md:py-16 border-b border-outline-variant bg-surface">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-5 md:gap-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-8 items-end">
            <div className="lg:col-span-7 flex flex-col gap-1 md:gap-2">
              <span className="font-label text-label-md text-primary tracking-wider">
                COMPLETE PRODUCT DIRECTORY
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
                Browse all 26+ partner brands by category
              </h2>
            </div>
            <div className="lg:col-span-5">
              <label htmlFor="brand-search" className="sr-only">
                Filter brands or product categories
              </label>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute left-4 text-on-surface-variant text-title-md"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  id="brand-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search brand or product (e.g. Lapp, 3M, HRC fuse)..."
                  className="w-full rounded-full border border-outline-variant bg-surface-container-lowest pl-11 pr-4 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>
            </div>
          </div>

          {filteredCategories.length === 0 ? (
            <div className="rounded border border-outline-variant bg-surface-container-lowest p-8 text-center flex flex-col items-center gap-3">
              <span className="material-symbols-outlined text-3xl text-on-surface-variant" aria-hidden="true">
                search_off
              </span>
              <p className="font-title text-title-md text-on-surface">
                No categories match "{searchQuery}"
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-lg text-primary hover:bg-surface-container-low"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="divide-y divide-outline-variant rounded border border-outline-variant bg-surface-container-lowest overflow-hidden shadow-xs">
              {filteredCategories.map((cat) => {
                const isOpen = normalizedQuery ? true : Boolean(openCategories[cat.id]);
                return (
                  <div key={cat.id} className="catalog-item">
                    <button
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 px-4 md:px-6 py-4 md:py-5 text-left font-title text-title-md md:text-title-lg text-on-surface hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`material-symbols-outlined text-title-lg shrink-0 hidden sm:inline-block ${
                            cat.accentSecondary ? 'text-secondary' : 'text-primary'
                          }`}
                          aria-hidden="true"
                        >
                          {cat.icon}
                        </span>
                        <span className="hidden md:inline">{cat.title}</span>
                        <span className="md:hidden">{cat.mobileTitle}</span>
                        <span className="hidden sm:inline-block font-mono text-mono-sm text-primary bg-surface-container-low px-2.5 py-0.5 rounded shrink-0">
                          {cat.countLabel}
                        </span>
                      </div>
                      <span
                        className={`material-symbols-outlined text-on-surface-variant transition-transform duration-surface-enter shrink-0 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      >
                        expand_more
                      </span>
                    </button>

                    {isOpen && (
                      <div className="border-t border-outline-variant px-4 md:px-6 py-4 md:py-5 bg-surface-container-low/50 flex flex-col gap-3 md:gap-4">
                        <p className="hidden md:block font-body text-body-md text-on-surface-variant">
                          {cat.description}
                        </p>
                        <div className="flex flex-wrap gap-2.5">
                          {cat.brands.map((b) => (
                            <button
                              key={b.label}
                              type="button"
                              onClick={() => onOpenQuote(b.inquiryTopic)}
                              className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest pl-1.5 pr-3.5 py-1.5 font-label text-label-md md:text-label-lg text-on-surface shadow-xs hover:border-primary hover:text-primary transition-all duration-state-change"
                            >
                              <BrandLogo brandKey={b.label} size="sm" />
                              <span className="hidden md:inline">{b.label}</span>
                              <span className="md:hidden">{b.mobileLabel}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Engineering & Supply Capabilities */}
      <section id="capabilities" className="py-8 md:py-16 border-b border-outline-variant bg-surface-container-low/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-5 md:gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-1 md:gap-2 max-w-2xl">
              <span className="font-label text-label-md text-secondary tracking-wider">
                ENGINEERING &amp; PROCUREMENT
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
                Built for industrial contractors &amp; plant maintenance
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline self-start md:self-auto"
            >
              <span>View engineering services</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 items-stretch">
            <article className="rounded border border-outline-variant bg-surface-container-lowest overflow-hidden flex flex-col shadow-xs">
              <ResilientImage
                src={IMAGE_ASSETS.cablesWarehouse}
                alt="Industrial power cables and conduits organized in warehouse"
                className="w-full h-44 md:h-60 object-cover"
                fallbackTitle="Industrial Cables & Conduits Warehouse"
                fallbackIcon="cable"
              />
              <div className="p-4 md:p-6 flex flex-col gap-2 md:gap-3 flex-1 justify-between">
                <div className="flex flex-col gap-2">
                  <h3 className="font-title text-title-md md:text-title-lg text-on-surface">
                    Bulk BOM Fulfillment &amp; Cable Sizing
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    Submit your Bill of Materials for LT/HT cables, cable trays, glands, and
                    switchgear. We consolidate multi-brand orders into a single GST-compliant
                    dispatch from Kalmeshwar.
                  </p>
                </div>
                <span className="font-label text-label-md text-tertiary pt-2">
                  Same-day quote turnaround
                </span>
              </div>
            </article>

            <article className="hidden md:flex rounded border border-outline-variant bg-surface-container-lowest overflow-hidden flex-col shadow-xs">
              <ResilientImage
                src={IMAGE_ASSETS.safetyToolsBench}
                alt="Industrial power tools and safety gear on engineering workbench"
                className="w-full h-60 object-cover"
                fallbackTitle="Tools, Safety & Site Support"
                fallbackIcon="construction"
              />
              <div className="p-6 flex flex-col gap-3 flex-1 justify-between">
                <div className="flex flex-col gap-2">
                  <h3 className="font-title text-title-lg text-on-surface">
                    Tools, Safety &amp; Turnkey Site Support
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    From DeWalt &amp; Stanley power tools to H2 road/plant safety gear and Hikvision
                    AI surveillance, we equip industrial sites across Nagpur and Vidarbha.
                  </p>
                </div>
                <span className="font-label text-label-md text-tertiary pt-2">
                  Genuine OEM warranty
                </span>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Executive Direct Contact Banner (Desktop & Tablet) */}
      <section id="contact" className="hidden md:block py-16 bg-surface">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="rounded border border-primary/30 bg-gradient-to-r from-[#0B1B36] via-[#102A54] to-[#163B70] text-inverse-on-surface p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-md">
            <div className="lg:col-span-7 flex flex-col gap-3">
              <span className="font-label text-label-md text-[#FBBF24] tracking-wider">
                DIRECT PROCUREMENT DESK
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-white">
                Need pricing or stock availability today?
              </h2>
              <p className="font-body text-body-lg text-inverse-on-surface/85 text-pretty">
                Visit our Kalmeshwar office beside Union Bank of India, Katol Road, or call our
                procurement desk directly for immediate dispatch quotes.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-4">
              <a
                href={CONTACT_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-secondary px-6 py-3 text-on-secondary font-label text-label-lg shadow-sm transition-opacity duration-state-change ease-state-change hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBBF24] tabular-nums whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  call
                </span>
                <span>Call {CONTACT_INFO.phoneDisplay}</span>
              </a>

              <button
                type="button"
                onClick={() => onOpenQuote('Direct Procurement Inquiry')}
                className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-[#0B1B36] font-label text-label-lg shadow-sm transition-colors duration-state-change ease-state-change hover:bg-[#EEF2FA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap"
              >
                <span>Send BOM inquiry</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
