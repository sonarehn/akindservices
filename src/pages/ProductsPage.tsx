import { useEffect, useMemo, useState } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { formatInr } from '../components/BomDrawer';
import { useBom } from '../context/BomContext';
import { CATALOG_BRAND_CARDS, PRODUCT_CATEGORY_TABS } from '../data/catalog';
import type { CatalogItemRecord, ProductCategory } from '../types';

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

const STOCK_STATUS_STYLES: Record<
  CatalogItemRecord['stockStatus'],
  { label: string; colorClass: string }
> = {
  in_stock: { label: 'In Stock', colorClass: 'text-[#16A34A]' },
  low_stock: { label: 'Low Stock', colorClass: 'text-[#D97706]' },
  on_order: { label: 'On Order', colorClass: 'text-[#DC2626]' },
};

export function ProductsPage({ onOpenQuote }: ProductsPageProps) {
  const { addItem, totalItemsCount, setDrawerOpen } = useBom();

  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'both' | 'stock' | 'brands'>('both');

  const [catalogItems, setCatalogItems] = useState<CatalogItemRecord[]>([]);
  const [loadingStock, setLoadingStock] = useState(true);
  const [stockError, setStockError] = useState('');
  const [skuQuantities, setSkuQuantities] = useState<Record<string, number>>({});
  const [recentlyAddedSku, setRecentlyAddedSku] = useState<string | null>(null);

  const loadCatalog = async () => {
    setLoadingStock(true);
    setStockError('');
    try {
      const res = await fetch('/api/catalog');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to fetch stock catalog.');
      }
      setCatalogItems(Array.isArray(data.items) ? data.items : []);
    } catch (err: unknown) {
      setStockError(
        err instanceof Error ? err.message : 'Unable to load live stock at the moment.'
      );
    } finally {
      setLoadingStock(false);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const filteredSkus = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalogItems.filter((item) => {
      const matchesCat = activeCategory === 'all' || item.category === activeCategory;
      const matchesQuery =
        !q ||
        `${item.sku} ${item.brand} ${item.name} ${item.specRating} ${item.description}`
          .toLowerCase()
          .includes(q);
      return matchesCat && matchesQuery;
    });
  }, [catalogItems, activeCategory, searchQuery]);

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

  const getQty = (sku: string) => skuQuantities[sku] ?? 1;

  const setQty = (sku: string, nextQty: number) => {
    setSkuQuantities((prev) => ({ ...prev, [sku]: Math.max(1, Math.min(999, nextQty)) }));
  };

  const handleAddToBom = (item: CatalogItemRecord) => {
    const qty = getQty(item.sku);
    addItem(
      {
        sku: item.sku,
        brand: item.brand,
        name: item.name,
        specRating: item.specRating,
        unitPriceInr: item.unitPriceInr,
      },
      qty
    );
    setRecentlyAddedSku(item.sku);
    window.setTimeout(() => {
      setRecentlyAddedSku((curr) => (curr === item.sku ? null : curr));
    }, 1500);
  };

  return (
    <>
      {/* Page Header & Filter Bar */}
      <section className="border-b border-outline-variant bg-gradient-to-br from-[#F7F9FF] via-[#EEF3FC] to-[#FFF6ED]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 md:py-12 flex flex-col gap-5 md:gap-7">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 lg:gap-6">
            <div className="flex flex-col gap-2 md:gap-3 max-w-2xl">
              <span className="font-label text-label-md text-secondary tracking-wider">
                AUTHORIZED OEM CATALOG &amp; LIVE STOCK
              </span>
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
                26+ industrial brands &amp; ready Kalmeshwar stock
              </h1>
              <p className="hidden sm:block font-body text-body-lg text-on-surface-variant text-pretty">
                Add stocked OEM components directly to your multi-brand BOM Quote List, or browse
                all authorized partner lines for project pricing.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              <div className="w-full sm:w-80">
                <label htmlFor="catalog-search" className="sr-only">
                  Search brands, SKUs, or products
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
                    placeholder="Search SKU, brand, cable, fuse..."
                    className="w-full rounded-full border border-outline-variant bg-surface-container-lowest pl-10 md:pl-11 pr-4 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-xs"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-secondary px-5 py-2.5 text-on-secondary font-label text-label-lg shadow-xs hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 tabular-nums"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  receipt_long
                </span>
                <span>BOM List ({totalItemsCount})</span>
              </button>
            </div>
          </div>

          {/* Category Filter Tabs + View Mode Toggle */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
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

            <div className="inline-flex rounded border border-outline-variant bg-surface-container-lowest p-0.5 self-start shrink-0">
              {[
                { id: 'both', label: 'All View' },
                { id: 'stock', label: `Live Stock (${filteredSkus.length})` },
                { id: 'brands', label: `Brands (${filteredCards.length})` },
              ].map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setViewMode(mode.id as 'both' | 'stock' | 'brands')}
                  className={`px-3 py-1.5 rounded-sm font-label text-label-md transition-colors whitespace-nowrap tabular-nums ${
                    viewMode === mode.id
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Live Stock & Quick BOM Builder Section */}
      {viewMode !== 'brands' && (
        <section className="py-6 md:py-10 bg-surface border-b border-outline-variant">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <span className="font-label text-label-md text-primary tracking-wider">
                  READY STOCK &amp; BOM BUILDER
                </span>
                <h2 className="font-headline text-title-lg md:text-headline-md text-on-surface">
                  Fast-moving industrial SKUs — add directly to your BOM
                </h2>
              </div>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                Ex-Kalmeshwar indicative rates (INR, ex-GST)
              </span>
            </div>

            {stockError ? (
              <div className="rounded border border-error bg-error-container p-4 flex items-center justify-between gap-4">
                <span className="font-body text-body-md text-on-error-container">{stockError}</span>
                <button
                  type="button"
                  onClick={loadCatalog}
                  className="rounded-full border border-on-error-container/30 px-4 py-1.5 font-label text-label-md text-on-error-container hover:bg-white/20"
                >
                  Retry
                </button>
              </div>
            ) : loadingStock ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((idx) => (
                  <div
                    key={idx}
                    className="h-44 rounded border border-outline-variant bg-surface-container-low animate-pulse"
                  />
                ))}
              </div>
            ) : filteredSkus.length === 0 ? (
              <div className="rounded border border-outline-variant bg-surface-container-low/50 p-8 text-center flex flex-col items-center gap-2">
                <p className="font-title text-title-md text-on-surface">
                  No stocked SKUs match your current filter
                </p>
                <p className="font-body text-body-md text-on-surface-variant">
                  You can still request any specific rating or non-stock OEM part via our custom
                  quote desk.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenQuote(searchQuery || 'Custom Part Request')}
                  className="mt-2 rounded-full bg-primary px-5 py-2 font-label text-label-lg text-on-primary hover:bg-primary-container"
                >
                  Request Custom Part Quote
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredSkus.map((item) => {
                  const statusMeta = STOCK_STATUS_STYLES[item.stockStatus];
                  const qty = getQty(item.sku);
                  const isAdded = recentlyAddedSku === item.sku;
                  return (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between gap-3 rounded border border-outline-variant bg-surface-container-lowest p-4 shadow-xs hover:border-primary/40 transition-colors"
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <BrandLogo brandKey={item.brand} size="sm" />
                            <div className="min-w-0">
                              <div className="font-label text-label-md text-primary truncate">
                                {item.brand}
                              </div>
                              <div className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                                {item.sku}
                              </div>
                            </div>
                          </div>
                          <span className={`font-label text-label-md shrink-0 ${statusMeta.colorClass}`}>
                            {statusMeta.label} · <span className="tabular-nums">{item.stockQty}</span>
                          </span>
                        </div>

                        <h3 className="font-title text-title-md text-on-surface leading-snug">
                          {item.name}
                        </h3>
                        <p className="font-body text-body-md text-on-surface-variant line-clamp-2">
                          {item.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-3">
                        <div>
                          <div className="font-headline text-title-lg text-on-surface tabular-nums">
                            {formatInr(item.unitPriceInr)}
                          </div>
                          <div className="font-mono text-mono-sm text-on-surface-variant">
                            {item.specRating}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="inline-flex items-center rounded border border-outline-variant bg-surface">
                            <button
                              type="button"
                              onClick={() => setQty(item.sku, qty - 1)}
                              aria-label={`Decrease quantity for ${item.name}`}
                              className="h-8 w-7 flex items-center justify-center text-on-surface hover:bg-surface-container-low"
                            >
                              -
                            </button>
                            <span className="px-2 font-mono text-mono-sm tabular-nums text-on-surface">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => setQty(item.sku, qty + 1)}
                              aria-label={`Increase quantity for ${item.name}`}
                              className="h-8 w-7 flex items-center justify-center text-on-surface hover:bg-surface-container-low"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAddToBom(item)}
                            className={`rounded-full px-3.5 py-2 font-label text-label-md transition-colors whitespace-nowrap ${
                              isAdded
                                ? 'bg-[#16A34A] text-white'
                                : 'bg-primary text-on-primary hover:bg-primary-container'
                            }`}
                          >
                            {isAdded ? 'Added' : 'Add to BOM'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Brand Directory Grid */}
      {viewMode !== 'stock' && (
        <section className="py-6 md:py-12 bg-surface-container-low/50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-5">
            <div>
              <span className="font-label text-label-md text-secondary tracking-wider">
                AUTHORIZED OEM PARTNERSHIPS
              </span>
              <h2 className="font-headline text-title-lg md:text-headline-md text-on-surface">
                Brand-wise product lines &amp; direct OEM procurement
              </h2>
            </div>

            {filteredCards.length === 0 ? (
              <div className="rounded border border-outline-variant bg-surface-container-lowest p-10 text-center flex flex-col items-center gap-3">
                <span className="material-symbols-outlined text-4xl text-on-surface-variant" aria-hidden="true">
                  inventory_2
                </span>
                <h3 className="font-title text-title-lg text-on-surface">No matching brands found</h3>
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
                              <h3 className="font-title text-title-md md:text-title-lg text-on-surface leading-snug">
                                {card.name}
                              </h3>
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
      )}
    </>
  );
}
