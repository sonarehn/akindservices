import { useMemo, useState } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { CATALOG_BRAND_CARDS, PRODUCT_CATEGORY_TABS } from '../data/catalog';
import type { ProductCategory } from '../types';

interface ProductsPageProps {
  onOpenQuote: (brand?: string) => void;
}

function getCardBrandKeys(cardId: string, cardName: string): string[] {
  switch (cardId) {
    case 'cat-meanwell-smisen':
      return ['meanwell', 'smisen'];
    case 'cat-polycab-finolex':
      return ['polycab', 'finolex'];
    case 'cat-flextube-3m':
      return ['flextube', '3m'];
    case 'cat-bajaj-surya':
      return ['bajaj', 'surya'];
    case 'cat-crompton-almonard':
      return ['crompton', 'almonard'];
    case 'cat-equiptronics-beetel':
      return ['equiptronics', 'beetel'];
    case 'cat-stanley-dewalt':
      return ['stanley', 'dewalt'];
    case 'cat-h2-hikvision':
      return ['h2safety', 'hikvision'];
    case 'cat-fibc-patani':
      return ['fibc', 'patani'];
    default:
      return [cardName];
  }
}

export function ProductsPage({ onOpenQuote }: ProductsPageProps) {
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG_BRAND_CARDS.filter((card) => {
      const matchesCat = activeCategory === 'all' || card.category === activeCategory;
      const matchesQuery =
        !q ||
        `${card.name} ${card.subtitle} ${card.specBadge} ${card.description}`
          .toLowerCase()
          .includes(q);
      return matchesCat && matchesQuery;
    });
  }, [activeCategory, searchQuery]);

  return (
    <>
      {/* Page Header & Filter Bar */}
      <section className="border-b border-outline-variant bg-gradient-to-br from-[#F7F9FF] via-[#EEF3FC] to-[#FFF6ED]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 md:py-12 flex flex-col gap-5 md:gap-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 lg:gap-6">
            <div className="flex flex-col gap-2 md:gap-3 max-w-2xl">
              <span className="font-label text-label-md text-secondary tracking-wider">
                AUTHORIZED OEM CATALOG
              </span>
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
                26+ industrial brands &amp; 14 product lines
              </h1>
              <p className="hidden sm:block font-body text-body-lg text-on-surface-variant text-pretty">
                Filter by engineering category or search any OEM partner to request same-day stock
                availability and GST pricing.
              </p>
            </div>

            <div className="w-full lg:w-96">
              <label htmlFor="catalog-search" className="sr-only">
                Search brands or products
              </label>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute left-3.5 md:left-4 text-on-surface-variant text-title-md"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  id="catalog-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search brand, cable, fuse, sensor..."
                  className="w-full rounded-full border border-outline-variant bg-surface-container-lowest pl-10 md:pl-11 pr-4 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-xs"
                />
              </div>
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div
            className="flex items-center gap-2 md:gap-2.5 overflow-x-auto pb-1 sm:flex-wrap"
            role="tablist"
            aria-label="Product categories"
          >
            {PRODUCT_CATEGORY_TABS.map((tab) => {
              const isSelected = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3.5 md:px-4 py-1.5 md:py-2 font-label text-label-md md:text-label-lg transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                    isSelected
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  <span className="hidden md:inline">{tab.label}</span>
                  <span className="md:hidden">{tab.mobileLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Brand Grid */}
      <section className="py-6 md:py-12 bg-surface-container-low/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {filteredCards.length === 0 ? (
            <div className="rounded border border-outline-variant bg-surface-container-lowest p-10 text-center flex flex-col items-center gap-3">
              <span className="material-symbols-outlined text-4xl text-on-surface-variant" aria-hidden="true">
                inventory_2
              </span>
              <h2 className="font-title text-title-lg text-on-surface">No matching brands found</h2>
              <p className="font-body text-body-md text-on-surface-variant max-w-md">
                Try clearing your search query or switching back to All categories to browse all
                authorized partners.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className="mt-2 rounded-full bg-primary px-6 py-2.5 font-label text-label-lg text-on-primary hover:bg-primary-container transition-colors"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 items-stretch">
              {filteredCards.map((card) => {
                const logoKeys = getCardBrandKeys(card.id, card.name);
                return (
                  <article
                    key={card.id}
                    className="h-full flex flex-col justify-between gap-3 md:gap-4 rounded border border-outline-variant bg-surface-container-lowest p-4 md:p-6 shadow-xs hover:shadow-md hover:border-primary/40 transition-all duration-state-change"
                  >
                    <div className="flex flex-col gap-2.5 md:gap-3">
                      <header className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex items-center -space-x-2 shrink-0">
                            {logoKeys.map((key) => (
                              <BrandLogo key={key} brandKey={key} size="md" />
                            ))}
                          </div>
                          <div className="min-w-0">
                            <h2 className="font-title text-title-md md:text-title-lg text-on-surface leading-snug">
                              {card.name}
                            </h2>
                            <span
                              className={`font-label text-label-md ${
                                card.secondaryAccent ? 'text-secondary' : 'text-primary'
                              }`}
                            >
                              {card.subtitle}
                            </span>
                          </div>
                        </div>
                        <span className="font-mono text-mono-sm bg-surface-container-low border border-outline-variant/60 text-on-surface-variant px-2 md:px-2.5 py-0.5 md:py-1 rounded shrink-0">
                          {card.specBadge}
                        </span>
                      </header>
                      <p className="font-body text-body-md text-on-surface-variant text-pretty">
                        {card.description}
                      </p>
                    </div>
                    <footer className="pt-3 md:pt-4 border-t border-outline-variant">
                      <button
                        type="button"
                        onClick={() => onOpenQuote(card.inquiryTopic)}
                        className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:text-secondary transition-colors"
                      >
                        <span>Inquire brand</span>
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          arrow_forward
                        </span>
                      </button>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
