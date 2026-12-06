import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { formatInr } from '../components/BomDrawer';
import { useAuth } from '../context/AuthContext';
import type {
  BomLineItem,
  CatalogItemRecord,
  DashboardOverviewData,
  InspectionRecord,
  PageId,
  ProductCategory,
  QuoteRecord,
} from '../types';

interface DashboardPageProps {
  onNavigate: (page: PageId) => void;
}

type DashboardTab = 'overview' | 'quotes' | 'inspections' | 'catalog' | 'my-inquiries';

const SIDEBAR_ITEMS: { id: DashboardTab; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: 'dashboard' },
  { id: 'quotes', label: 'Quotes & BOMs', icon: 'receipt_long' },
  { id: 'inspections', label: 'Site Inspections', icon: 'engineering' },
  { id: 'catalog', label: 'Inventory & Catalog', icon: 'inventory_2' },
  { id: 'my-inquiries', label: 'My Inquiries', icon: 'person_search' },
];

const DESK_ASSIGNEES = ['Office Desk', 'Ambarish', 'Rajan', 'Nilesh'];
const FIELD_ENGINEERS = ['Field Team', 'Ambarish', 'Rajan', 'Nilesh'];

const QUOTE_STATUS_COLOR: Record<QuoteRecord['status'], string> = {
  new: 'text-[#D97706]',
  quoted: 'text-primary',
  dispatched: 'text-secondary',
  completed: 'text-[#16A34A]',
};

const INSPECTION_STATUS_COLOR: Record<InspectionRecord['status'], string> = {
  pending: 'text-[#D97706]',
  scheduled: 'text-primary',
  in_progress: 'text-secondary',
  completed: 'text-[#16A34A]',
};

const STOCK_STATUS_COLOR: Record<CatalogItemRecord['stockStatus'], string> = {
  in_stock: 'text-[#16A34A]',
  low_stock: 'text-[#D97706]',
  on_order: 'text-[#DC2626]',
};

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const { user, loading: authLoading, authError, signInWithGoogle, signOut, getToken } = useAuth();

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [data, setData] = useState<DashboardOverviewData | null>(null);
  const [myQuotes, setMyQuotes] = useState<QuoteRecord[]>([]);
  const [myInspections, setMyInspections] = useState<InspectionRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [apiError, setApiError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  // Filters & search
  const [quoteSearch, setQuoteSearch] = useState('');
  const [quoteStatusFilter, setQuoteStatusFilter] = useState<'all' | QuoteRecord['status']>('all');
  const [selectedQuoteId, setSelectedQuoteId] = useState<number | null>(null);
  const [editTotal, setEditTotal] = useState<string>('');
  const [editInternalNotes, setEditInternalNotes] = useState<string>('');

  const [inspectionSearch, setInspectionSearch] = useState('');
  const [inspectionStatusFilter, setInspectionStatusFilter] = useState<
    'all' | InspectionRecord['status']
  >('all');

  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState<ProductCategory>('all');
  const [showAddSku, setShowAddSku] = useState(false);
  const [newSku, setNewSku] = useState({
    sku: '',
    brand: 'Siemens',
    name: '',
    category: 'switchgear' as Exclude<ProductCategory, 'all'>,
    specRating: '',
    unitPriceInr: '',
    stockQty: '25',
    description: '',
  });
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    const token = await getToken();
    if (!token) return;

    setLoadingData(true);
    setApiError('');
    try {
      const [overviewRes, myRes] = await Promise.all([
        fetch('/api/dashboard/overview', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch('/api/my-inquiries', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const overviewJson = await overviewRes.json();
      if (!overviewRes.ok) {
        throw new Error(overviewJson.error || 'Failed to load operations overview.');
      }
      setData(overviewJson);

      if (myRes.ok) {
        const myJson = await myRes.json();
        setMyQuotes(Array.isArray(myJson.quotes) ? myJson.quotes : []);
        setMyInspections(Array.isArray(myJson.inspections) ? myJson.inspections : []);
      }
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Unable to load dashboard data.');
    } finally {
      setLoadingData(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (user) {
      fetchDashboard();
    } else {
      setData(null);
    }
  }, [user, fetchDashboard]);

  const authHeaders = async () => {
    const token = await getToken();
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  // Quote mutations
  const handleUpdateQuote = async (
    id: number,
    payload: Partial<{
      status: QuoteRecord['status'];
      assignedTo: string;
      estimatedTotalInr: number;
      internalNotes: string;
    }>
  ) => {
    setBusyId(`quote-${id}`);
    setApiError('');
    try {
      const headers = await authHeaders();
      const res = await fetch(`/api/dashboard/quotes/${id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update quote.');
      await fetchDashboard();
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Unable to update quote.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteQuote = async (id: number) => {
    setBusyId(`quote-del-${id}`);
    setApiError('');
    try {
      const headers = await authHeaders();
      const res = await fetch(`/api/dashboard/quotes/${id}`, {
        method: 'DELETE',
        headers,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete quote.');
      setConfirmDeleteKey(null);
      if (selectedQuoteId === id) setSelectedQuoteId(null);
      await fetchDashboard();
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Unable to delete quote.');
    } finally {
      setBusyId(null);
    }
  };

  // Inspection mutations
  const handleUpdateInspection = async (
    id: number,
    payload: Partial<{
      status: InspectionRecord['status'];
      assignedEngineer: string;
    }>
  ) => {
    setBusyId(`insp-${id}`);
    setApiError('');
    try {
      const headers = await authHeaders();
      const res = await fetch(`/api/dashboard/inspections/${id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update site inspection.');
      await fetchDashboard();
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Unable to update inspection.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteInspection = async (id: number) => {
    setBusyId(`insp-del-${id}`);
    setApiError('');
    try {
      const headers = await authHeaders();
      const res = await fetch(`/api/dashboard/inspections/${id}`, {
        method: 'DELETE',
        headers,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete inspection.');
      setConfirmDeleteKey(null);
      await fetchDashboard();
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Unable to delete inspection.');
    } finally {
      setBusyId(null);
    }
  };

  // Catalog mutations
  const handleUpdateCatalog = async (
    id: number,
    payload: Partial<{
      stockQty: number;
      stockStatus: CatalogItemRecord['stockStatus'];
      unitPriceInr: number;
    }>
  ) => {
    setBusyId(`cat-${id}`);
    setApiError('');
    try {
      const headers = await authHeaders();
      const res = await fetch(`/api/dashboard/catalog/${id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update SKU.');
      await fetchDashboard();
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Unable to update SKU.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateSku = async (e: FormEvent) => {
    e.preventDefault();
    if (!newSku.sku.trim() || !newSku.name.trim()) {
      setApiError('SKU code and product name are required.');
      return;
    }
    setBusyId('cat-create');
    setApiError('');
    try {
      const headers = await authHeaders();
      const res = await fetch('/api/dashboard/catalog', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          sku: newSku.sku.trim(),
          brand: newSku.brand.trim(),
          name: newSku.name.trim(),
          category: newSku.category,
          specRating: newSku.specRating.trim() || 'Standard',
          unitPriceInr: Number(newSku.unitPriceInr) || 0,
          stockQty: Number(newSku.stockQty) || 0,
          description: newSku.description.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to add catalog SKU.');
      setNewSku({
        sku: '',
        brand: 'Siemens',
        name: '',
        category: 'switchgear',
        specRating: '',
        unitPriceInr: '',
        stockQty: '25',
        description: '',
      });
      setShowAddSku(false);
      await fetchDashboard();
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Unable to create catalog SKU.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteSku = async (id: number) => {
    setBusyId(`cat-del-${id}`);
    setApiError('');
    try {
      const headers = await authHeaders();
      const res = await fetch(`/api/dashboard/catalog/${id}`, {
        method: 'DELETE',
        headers,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete catalog SKU.');
      setConfirmDeleteKey(null);
      await fetchDashboard();
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Unable to delete catalog SKU.');
    } finally {
      setBusyId(null);
    }
  };

  const filteredQuotes = useMemo(() => {
    const q = quoteSearch.trim().toLowerCase();
    return (data?.quotes || []).filter((item) => {
      const statusOk = quoteStatusFilter === 'all' || item.status === quoteStatusFilter;
      const queryOk =
        !q ||
        `${item.referenceCode} ${item.companyName} ${item.brand} ${item.contactPhone}`
          .toLowerCase()
          .includes(q);
      return statusOk && queryOk;
    });
  }, [data, quoteSearch, quoteStatusFilter]);

  const filteredInspections = useMemo(() => {
    const q = inspectionSearch.trim().toLowerCase();
    return (data?.inspections || []).filter((item) => {
      const statusOk =
        inspectionStatusFilter === 'all' || item.status === inspectionStatusFilter;
      const queryOk =
        !q ||
        `${item.referenceCode} ${item.companyName} ${item.serviceType} ${item.siteLocation}`
          .toLowerCase()
          .includes(q);
      return statusOk && queryOk;
    });
  }, [data, inspectionSearch, inspectionStatusFilter]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return (data?.catalog || []).filter((item) => {
      const catOk = catalogCategoryFilter === 'all' || item.category === catalogCategoryFilter;
      const queryOk =
        !q ||
        `${item.sku} ${item.brand} ${item.name} ${item.specRating}`.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [data, catalogSearch, catalogCategoryFilter]);

  const selectedQuote = useMemo(
    () => (data?.quotes || []).find((q) => q.id === selectedQuoteId) || null,
    [data, selectedQuoteId]
  );

  // Loading auth state
  if (authLoading) {
    return (
      <section className="py-20 bg-surface">
        <div className="mx-auto max-w-md px-4 text-center flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="font-body text-body-md text-on-surface-variant">
            Checking portal session...
          </p>
        </div>
      </section>
    );
  }

  // Unauthenticated Sign-In Gate
  if (!user) {
    return (
      <section className="py-12 md:py-20 bg-gradient-to-br from-[#F7F9FF] via-[#EEF3FC] to-[#FFF6ED]">
        <div className="mx-auto max-w-lg px-4">
          <div className="rounded border border-outline-variant bg-surface-container-lowest p-6 md:p-8 shadow-sm flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded bg-gradient-to-br from-primary to-[#0A2558] text-on-primary font-display text-title-lg border-b-2 border-secondary">
                AK
              </div>
              <div>
                <span className="font-label text-label-md text-secondary tracking-wider">
                  PORTAL ACCESS
                </span>
                <h1 className="font-headline text-title-lg md:text-headline-md text-on-surface">
                  Operations &amp; Customer Dashboard
                </h1>
              </div>
            </div>

            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Sign in with Google to manage incoming BOM quotes, schedule site inspections, adjust
              Kalmeshwar inventory levels, or review your organization&apos;s past inquiries.
            </p>

            {authError && (
              <div
                role="alert"
                className="rounded border border-error bg-error-container px-4 py-3 text-on-error-container font-body text-body-md"
              >
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={signInWithGoogle}
              className="w-full inline-flex items-center justify-center gap-3 rounded-full bg-primary px-6 py-3 font-label text-label-lg text-on-primary hover:bg-primary-container transition-colors shadow-xs"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                login
              </span>
              <span>Sign in with Google</span>
            </button>

            <div className="border-t border-outline-variant pt-4 flex items-center justify-between gap-3">
              <span className="font-body text-label-md text-on-surface-variant">
                Want to check a quote without signing in?
              </span>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="font-label text-label-md text-primary hover:underline whitespace-nowrap"
              >
                Use Reference Tracker
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const activeLabel = SIDEBAR_ITEMS.find((s) => s.id === activeTab)?.label || 'Overview';

  return (
    <section className="flex-1 bg-surface-container-low/40 border-b border-outline-variant">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="rounded border border-outline-variant bg-surface-container-lowest overflow-hidden shadow-xs flex flex-col lg:flex-row min-h-[640px]">
          {/* Sidebar Navigation (240px desktop) */}
          <aside className="lg:w-60 shrink-0 border-b lg:border-b-0 lg:border-r border-outline-variant bg-surface flex flex-col justify-between">
            <div className="p-4 flex flex-col gap-1">
              <div className="px-2 pb-3 mb-2 border-b border-outline-variant">
                <div className="font-label text-label-md text-secondary tracking-wider">
                  KALMESHWAR DESK
                </div>
                <div className="font-title text-title-md text-on-surface">Operations Portal</div>
              </div>

              <div className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
                {SIDEBAR_ITEMS.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded text-left font-label text-label-md md:text-label-lg whitespace-nowrap transition-colors ${
                        isActive
                          ? 'bg-primary text-on-primary'
                          : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                      }`}
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="hidden lg:flex flex-col gap-2 p-4 border-t border-outline-variant bg-surface-container-low/40">
              <div className="font-label text-label-md text-on-surface-variant">Signed in as</div>
              <div className="font-mono text-mono-sm text-on-surface truncate" title={user.email || ''}>
                {user.email}
              </div>
              <button
                type="button"
                onClick={signOut}
                className="mt-1 inline-flex items-center justify-center gap-1.5 rounded border border-outline-variant bg-surface-container-lowest px-3 py-1.5 font-label text-label-md text-on-surface hover:border-error hover:text-error transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  logout
                </span>
                <span>Sign out</span>
              </button>
            </div>
          </aside>

          {/* Main Workspace Canvas */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Top Bar Contract: Breadcrumb left, max 2 actions right */}
            <div className="border-b border-outline-variant px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 bg-surface-container-lowest">
              <div className="flex items-center gap-2 text-body-md">
                <span className="font-label text-label-md text-on-surface-variant">
                  AK Operations
                </span>
                <span className="text-outline">/</span>
                <h1 className="font-title text-title-md text-on-surface">{activeLabel}</h1>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={fetchDashboard}
                  disabled={loadingData}
                  className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3.5 py-1.5 font-label text-label-md text-on-surface hover:bg-surface-container-low whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    refresh
                  </span>
                  <span>{loadingData ? 'Refreshing...' : 'Refresh'}</span>
                </button>
                <button
                  type="button"
                  onClick={signOut}
                  className="lg:hidden inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface px-3.5 py-1.5 font-label text-label-md text-on-surface whitespace-nowrap shrink-0"
                >
                  Sign out
                </button>
              </div>
            </div>

            {/* Error Banner */}
            {apiError && (
              <div
                role="alert"
                className="mx-5 mt-4 rounded border border-error bg-error-container px-4 py-2.5 text-on-error-container font-body text-body-md flex items-center justify-between gap-3"
              >
                <span>{apiError}</span>
                <button
                  type="button"
                  onClick={() => setApiError('')}
                  className="font-label text-label-md underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Tab Content */}
            <div className="p-5 flex-1 flex flex-col gap-6 overflow-x-auto">
              {/* OVERVIEW TAB */}
              {activeTab === 'overview' && (
                <>
                  {loadingData && !data ? (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className="h-24 rounded border border-outline-variant bg-surface-container-low animate-pulse"
                        />
                      ))}
                    </div>
                  ) : data ? (
                    <>
                      {/* 4 Flat Single-Elevation KPI Cards */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="rounded border border-outline-variant bg-surface p-4 flex flex-col gap-1">
                          <span className="font-label text-label-md text-on-surface-variant">
                            QUOTE REQUESTS
                          </span>
                          <div className="font-headline text-headline-md text-primary tabular-nums">
                            {data.stats.totalQuotes}
                          </div>
                          <span className="font-body text-label-md text-[#D97706] tabular-nums">
                            {data.stats.pendingQuotes} pending desk review
                          </span>
                        </div>

                        <div className="rounded border border-outline-variant bg-surface p-4 flex flex-col gap-1">
                          <span className="font-label text-label-md text-on-surface-variant">
                            SITE INSPECTIONS
                          </span>
                          <div className="font-headline text-headline-md text-secondary tabular-nums">
                            {data.stats.totalInspections}
                          </div>
                          <span className="font-body text-label-md text-on-surface-variant tabular-nums">
                            {data.stats.activeInspections} active visits
                          </span>
                        </div>

                        <div className="rounded border border-outline-variant bg-surface p-4 flex flex-col gap-1">
                          <span className="font-label text-label-md text-on-surface-variant">
                            STOCKED SKUS
                          </span>
                          <div className="font-headline text-headline-md text-on-surface tabular-nums">
                            {data.stats.totalSkus}
                          </div>
                          <span
                            className={`font-body text-label-md tabular-nums ${
                              data.stats.lowStockCount > 0 ? 'text-[#DC2626]' : 'text-[#16A34A]'
                            }`}
                          >
                            {data.stats.lowStockCount} low-stock alerts
                          </span>
                        </div>

                        <div className="rounded border border-outline-variant bg-surface p-4 flex flex-col gap-1">
                          <span className="font-label text-label-md text-on-surface-variant">
                            QUOTE PIPELINE (INR)
                          </span>
                          <div className="font-headline text-headline-md text-[#16A34A] tabular-nums">
                            {formatInr(data.stats.totalPipelineInr)}
                          </div>
                          <span className="font-body text-label-md text-on-surface-variant">
                            Indicative ex-GST value
                          </span>
                        </div>
                      </div>

                      {/* Recent Activity Split */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        <div className="rounded border border-outline-variant bg-surface flex flex-col">
                          <div className="px-4 py-3 border-b border-outline-variant flex items-center justify-between">
                            <h2 className="font-title text-title-md text-on-surface">
                              Recent Quotes &amp; BOMs
                            </h2>
                            <button
                              type="button"
                              onClick={() => setActiveTab('quotes')}
                              className="font-label text-label-md text-primary hover:underline"
                            >
                              Manage all
                            </button>
                          </div>
                          <div className="divide-y divide-outline-variant">
                            {data.quotes.slice(0, 5).map((q) => (
                              <div
                                key={q.id}
                                className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-surface-container-low/50"
                              >
                                <div className="min-w-0">
                                  <div className="font-title text-body-md font-bold text-on-surface truncate">
                                    {q.companyName}
                                  </div>
                                  <div className="font-mono text-mono-sm text-on-surface-variant truncate tabular-nums">
                                    {q.referenceCode} · {q.brand}
                                  </div>
                                </div>
                                <div className="text-right shrink-0">
                                  <div className="font-mono text-mono-sm text-on-surface tabular-nums">
                                    {formatInr(q.estimatedTotalInr)}
                                  </div>
                                  <div className={`font-label text-label-md uppercase ${QUOTE_STATUS_COLOR[q.status]}`}>
                                    {q.status}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="rounded border border-outline-variant bg-surface flex flex-col">
                          <div className="px-4 py-3 border-b border-outline-variant flex items-center justify-between">
                            <h2 className="font-title text-title-md text-on-surface">
                              Upcoming Site Inspections
                            </h2>
                            <button
                              type="button"
                              onClick={() => setActiveTab('inspections')}
                              className="font-label text-label-md text-primary hover:underline"
                            >
                              Manage all
                            </button>
                          </div>
                          <div className="divide-y divide-outline-variant">
                            {data.inspections.slice(0, 5).map((insp) => (
                              <div
                                key={insp.id}
                                className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-surface-container-low/50"
                              >
                                <div className="min-w-0">
                                  <div className="font-title text-body-md font-bold text-on-surface truncate">
                                    {insp.companyName}
                                  </div>
                                  <div className="font-mono text-mono-sm text-on-surface-variant truncate">
                                    {insp.referenceCode} · {insp.siteLocation}
                                  </div>
                                </div>
                                <div className="text-right shrink-0">
                                  <div className="font-label text-label-md text-on-surface">
                                    {insp.assignedEngineer}
                                  </div>
                                  <div
                                    className={`font-label text-label-md uppercase ${
                                      INSPECTION_STATUS_COLOR[insp.status]
                                    }`}
                                  >
                                    {insp.status.replace('_', ' ')}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </>
                  ) : null}
                </>
              )}

              {/* QUOTES & BOMS TAB */}
              {activeTab === 'quotes' && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <input
                      type="search"
                      value={quoteSearch}
                      onChange={(e) => setQuoteSearch(e.target.value)}
                      placeholder="Search ref code, company, or brand..."
                      className="w-full sm:w-72 rounded border border-outline-variant bg-surface px-3.5 py-2 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {(['all', 'new', 'quoted', 'dispatched', 'completed'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setQuoteStatusFilter(st)}
                          className={`rounded-full px-3 py-1 font-label text-label-md capitalize ${
                            quoteStatusFilter === st
                              ? 'bg-primary text-on-primary'
                              : 'border border-outline-variant bg-surface text-on-surface-variant'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredQuotes.length === 0 ? (
                    <div className="rounded border border-outline-variant bg-surface p-8 text-center">
                      <p className="font-title text-title-md text-on-surface">
                        No quote inquiries match your filter
                      </p>
                    </div>
                  ) : (
                    <div className="rounded border border-outline-variant bg-surface overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[780px]">
                        <thead>
                          <tr className="border-b border-outline-variant bg-surface-container-low/60 font-label text-label-md text-on-surface-variant">
                            <th className="py-2.5 px-3">Ref Code</th>
                            <th className="py-2.5 px-3">Customer / Company</th>
                            <th className="py-2.5 px-3">Brand / BOM</th>
                            <th className="py-2.5 px-3 text-right">Estimate (INR)</th>
                            <th className="py-2.5 px-3">Assigned</th>
                            <th className="py-2.5 px-3">Status</th>
                            <th className="py-2.5 px-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant font-body text-body-md">
                          {filteredQuotes.map((q) => {
                            const isDelConfirm = confirmDeleteKey === `quote-${q.id}`;
                            return (
                              <tr key={q.id} className="h-11 hover:bg-surface-container-low/40">
                                <td className="py-2 px-3 font-mono text-mono-sm text-primary tabular-nums whitespace-nowrap">
                                  {q.referenceCode}
                                </td>
                                <td className="py-2 px-3">
                                  <div className="font-bold text-on-surface">{q.companyName}</div>
                                  <div className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                                    {q.contactPhone}
                                  </div>
                                </td>
                                <td className="py-2 px-3 max-w-[220px] truncate" title={q.brand}>
                                  {q.brand}
                                </td>
                                <td className="py-2 px-3 text-right font-mono text-mono-sm tabular-nums whitespace-nowrap">
                                  {formatInr(q.estimatedTotalInr)}
                                </td>
                                <td className="py-2 px-3">
                                  <select
                                    aria-label={`Assign ${q.referenceCode}`}
                                    value={q.assignedTo}
                                    disabled={busyId === `quote-${q.id}`}
                                    onChange={(e) =>
                                      handleUpdateQuote(q.id, { assignedTo: e.target.value })
                                    }
                                    className="rounded border border-outline-variant bg-surface-container-lowest px-2 py-1 font-label text-label-md"
                                  >
                                    {DESK_ASSIGNEES.map((a) => (
                                      <option key={a} value={a}>
                                        {a}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                                <td className="py-2 px-3">
                                  <select
                                    aria-label={`Status for ${q.referenceCode}`}
                                    value={q.status}
                                    disabled={busyId === `quote-${q.id}`}
                                    onChange={(e) =>
                                      handleUpdateQuote(q.id, {
                                        status: e.target.value as QuoteRecord['status'],
                                      })
                                    }
                                    className={`rounded border border-outline-variant bg-surface-container-lowest px-2 py-1 font-label text-label-md uppercase ${
                                      QUOTE_STATUS_COLOR[q.status]
                                    }`}
                                  >
                                    <option value="new">new</option>
                                    <option value="quoted">quoted</option>
                                    <option value="dispatched">dispatched</option>
                                    <option value="completed">completed</option>
                                  </select>
                                </td>
                                <td className="py-2 px-3 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedQuoteId(q.id);
                                        setEditTotal(String(q.estimatedTotalInr || 0));
                                        setEditInternalNotes(q.internalNotes || '');
                                      }}
                                      className="font-label text-label-md text-primary hover:underline"
                                    >
                                      Edit
                                    </button>
                                    {isDelConfirm ? (
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteQuote(q.id)}
                                        className="font-label text-label-md text-error underline"
                                      >
                                        Confirm
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteKey(`quote-${q.id}`)}
                                        className="font-label text-label-md text-on-surface-variant hover:text-error"
                                      >
                                        Delete
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Selected Quote Detail / Edit Panel */}
                  {selectedQuote && (
                    <div className="rounded border border-primary/30 bg-surface p-4 flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-3 border-b border-outline-variant pb-3">
                        <div>
                          <div className="font-mono text-mono-sm text-primary tabular-nums">
                            {selectedQuote.referenceCode} · {selectedQuote.companyName}
                          </div>
                          <h3 className="font-title text-title-md text-on-surface">
                            {selectedQuote.brand}
                          </h3>
                          {selectedQuote.notes && (
                            <p className="font-body text-body-md text-on-surface-variant mt-1">
                              Customer Notes: {selectedQuote.notes}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedQuoteId(null)}
                          className="font-label text-label-md text-on-surface-variant hover:text-on-surface"
                        >
                          Close
                        </button>
                      </div>

                      {selectedQuote.itemsJson && (() => {
                        try {
                          const parsed = JSON.parse(selectedQuote.itemsJson) as BomLineItem[];
                          if (Array.isArray(parsed) && parsed.length > 0) {
                            return (
                              <div className="rounded border border-outline-variant bg-surface-container-low/50 p-3">
                                <div className="font-label text-label-md text-on-surface-variant mb-1.5">
                                  BOM LINE ITEMS
                                </div>
                                <div className="divide-y divide-outline-variant">
                                  {parsed.map((item) => (
                                    <div key={item.sku} className="py-1 flex justify-between text-body-md">
                                      <span>
                                        <span className="font-mono text-mono-sm text-primary">
                                          {item.sku}
                                        </span>{' '}
                                        {item.name}
                                      </span>
                                      <span className="font-mono text-mono-sm tabular-nums">
                                        {item.quantity} &times; {formatInr(item.unitPriceInr)}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          }
                        } catch {
                          return null;
                        }
                        return null;
                      })()}

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                        <div className="md:col-span-3 flex flex-col gap-1">
                          <label className="font-label text-label-md text-on-surface">
                            Quoted Total (INR)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={editTotal}
                            onChange={(e) => setEditTotal(e.target.value)}
                            className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-mono-sm tabular-nums"
                          />
                        </div>
                        <div className="md:col-span-7 flex flex-col gap-1">
                          <label className="font-label text-label-md text-on-surface">
                            Desk / Dispatch Remarks (visible to customer tracker)
                          </label>
                          <input
                            type="text"
                            value={editInternalNotes}
                            onChange={(e) => setEditInternalNotes(e.target.value)}
                            placeholder="e.g. Stock reserved at Kalmeshwar; GST proforma sent."
                            className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateQuote(selectedQuote.id, {
                                estimatedTotalInr: Number(editTotal) || 0,
                                internalNotes: editInternalNotes,
                              })
                            }
                            className="w-full rounded-full bg-primary py-2 px-4 font-label text-label-md text-on-primary hover:bg-primary-container"
                          >
                            Save Quote
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SITE INSPECTIONS TAB */}
              {activeTab === 'inspections' && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <input
                      type="search"
                      value={inspectionSearch}
                      onChange={(e) => setInspectionSearch(e.target.value)}
                      placeholder="Search ref code, plant, or MIDC location..."
                      className="w-full sm:w-72 rounded border border-outline-variant bg-surface px-3.5 py-2 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {(['all', 'pending', 'scheduled', 'in_progress', 'completed'] as const).map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setInspectionStatusFilter(st)}
                            className={`rounded-full px-3 py-1 font-label text-label-md capitalize ${
                              inspectionStatusFilter === st
                                ? 'bg-primary text-on-primary'
                                : 'border border-outline-variant bg-surface text-on-surface-variant'
                            }`}
                          >
                            {st.replace('_', ' ')}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  {filteredInspections.length === 0 ? (
                    <div className="rounded border border-outline-variant bg-surface p-8 text-center">
                      <p className="font-title text-title-md text-on-surface">
                        No site inspection requests match your filter
                      </p>
                    </div>
                  ) : (
                    <div className="rounded border border-outline-variant bg-surface overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[800px]">
                        <thead>
                          <tr className="border-b border-outline-variant bg-surface-container-low/60 font-label text-label-md text-on-surface-variant">
                            <th className="py-2.5 px-3">Ref Code</th>
                            <th className="py-2.5 px-3">Client &amp; Location</th>
                            <th className="py-2.5 px-3">Service &amp; Scope</th>
                            <th className="py-2.5 px-3">Visit Date</th>
                            <th className="py-2.5 px-3">Engineer</th>
                            <th className="py-2.5 px-3">Status</th>
                            <th className="py-2.5 px-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant font-body text-body-md">
                          {filteredInspections.map((insp) => {
                            const isDelConfirm = confirmDeleteKey === `insp-${insp.id}`;
                            return (
                              <tr key={insp.id} className="hover:bg-surface-container-low/40">
                                <td className="py-2.5 px-3 font-mono text-mono-sm text-primary tabular-nums whitespace-nowrap">
                                  {insp.referenceCode}
                                </td>
                                <td className="py-2.5 px-3">
                                  <div className="font-bold text-on-surface">{insp.companyName}</div>
                                  <div className="text-label-md text-on-surface-variant">
                                    {insp.siteLocation} ·{' '}
                                    <span className="font-mono tabular-nums">
                                      {insp.contactPhone}
                                    </span>
                                  </div>
                                </td>
                                <td className="py-2.5 px-3 max-w-[240px]">
                                  <div className="font-bold text-on-surface truncate">
                                    {insp.serviceType}
                                  </div>
                                  <div className="text-label-md text-on-surface-variant line-clamp-1">
                                    {insp.scopeDetails}
                                  </div>
                                </td>
                                <td className="py-2.5 px-3 font-mono text-mono-sm tabular-nums whitespace-nowrap">
                                  {insp.preferredDate || 'TBD'}
                                </td>
                                <td className="py-2.5 px-3">
                                  <select
                                    aria-label={`Assign engineer for ${insp.referenceCode}`}
                                    value={insp.assignedEngineer}
                                    disabled={busyId === `insp-${insp.id}`}
                                    onChange={(e) =>
                                      handleUpdateInspection(insp.id, {
                                        assignedEngineer: e.target.value,
                                      })
                                    }
                                    className="rounded border border-outline-variant bg-surface-container-lowest px-2 py-1 font-label text-label-md"
                                  >
                                    {FIELD_ENGINEERS.map((eng) => (
                                      <option key={eng} value={eng}>
                                        {eng}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                                <td className="py-2.5 px-3">
                                  <select
                                    aria-label={`Status for ${insp.referenceCode}`}
                                    value={insp.status}
                                    disabled={busyId === `insp-${insp.id}`}
                                    onChange={(e) =>
                                      handleUpdateInspection(insp.id, {
                                        status: e.target.value as InspectionRecord['status'],
                                      })
                                    }
                                    className={`rounded border border-outline-variant bg-surface-container-lowest px-2 py-1 font-label text-label-md uppercase ${
                                      INSPECTION_STATUS_COLOR[insp.status]
                                    }`}
                                  >
                                    <option value="pending">pending</option>
                                    <option value="scheduled">scheduled</option>
                                    <option value="in_progress">in progress</option>
                                    <option value="completed">completed</option>
                                  </select>
                                </td>
                                <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                  {isDelConfirm ? (
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteInspection(insp.id)}
                                      className="font-label text-label-md text-error underline"
                                    >
                                      Confirm
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteKey(`insp-${insp.id}`)}
                                      className="font-label text-label-md text-on-surface-variant hover:text-error"
                                    >
                                      Delete
                                    </button>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* INVENTORY & CATALOG TAB */}
              {activeTab === 'catalog' && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="search"
                        value={catalogSearch}
                        onChange={(e) => setCatalogSearch(e.target.value)}
                        placeholder="Search SKU or OEM brand..."
                        className="w-full sm:w-64 rounded border border-outline-variant bg-surface px-3.5 py-2 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                      />
                      <select
                        aria-label="Filter catalog category"
                        value={catalogCategoryFilter}
                        onChange={(e) =>
                          setCatalogCategoryFilter(e.target.value as ProductCategory)
                        }
                        className="rounded border border-outline-variant bg-surface px-3 py-2 font-label text-label-md"
                      >
                        <option value="all">All Categories</option>
                        <option value="switchgear">Switchgear</option>
                        <option value="cables">Cables</option>
                        <option value="lighting">Lighting</option>
                        <option value="automation">Automation</option>
                        <option value="safety">Safety &amp; Tools</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowAddSku((prev) => !prev)}
                      className="rounded-full bg-secondary px-4 py-2 font-label text-label-md text-on-secondary hover:opacity-90 whitespace-nowrap self-start"
                    >
                      {showAddSku ? 'Close New SKU Form' : '+ Add New SKU'}
                    </button>
                  </div>

                  {showAddSku && (
                    <form
                      onSubmit={handleCreateSku}
                      className="rounded border border-primary/30 bg-surface p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
                    >
                      <input
                        type="text"
                        required
                        placeholder="SKU Code (e.g. SIE-MCB-63A)"
                        value={newSku.sku}
                        onChange={(e) => setNewSku({ ...newSku, sku: e.target.value })}
                        className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-mono-sm"
                      />
                      <input
                        type="text"
                        required
                        placeholder="OEM Brand (e.g. Siemens)"
                        value={newSku.brand}
                        onChange={(e) => setNewSku({ ...newSku, brand: e.target.value })}
                        className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Product Name"
                        value={newSku.name}
                        onChange={(e) => setNewSku({ ...newSku, name: e.target.value })}
                        className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md sm:col-span-2"
                      />
                      <select
                        value={newSku.category}
                        onChange={(e) =>
                          setNewSku({
                            ...newSku,
                            category: e.target.value as Exclude<ProductCategory, 'all'>,
                          })
                        }
                        className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md"
                      >
                        <option value="switchgear">Switchgear</option>
                        <option value="cables">Cables</option>
                        <option value="lighting">Lighting</option>
                        <option value="automation">Automation</option>
                        <option value="safety">Safety &amp; Tools</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Spec Rating (e.g. 63A 10kA)"
                        value={newSku.specRating}
                        onChange={(e) => setNewSku({ ...newSku, specRating: e.target.value })}
                        className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-mono-sm"
                      />
                      <input
                        type="number"
                        min={0}
                        required
                        placeholder="Unit Price (INR)"
                        value={newSku.unitPriceInr}
                        onChange={(e) => setNewSku({ ...newSku, unitPriceInr: e.target.value })}
                        className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-mono-sm tabular-nums"
                      />
                      <input
                        type="number"
                        min={0}
                        required
                        placeholder="Initial Stock Qty"
                        value={newSku.stockQty}
                        onChange={(e) => setNewSku({ ...newSku, stockQty: e.target.value })}
                        className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-mono-sm tabular-nums"
                      />
                      <input
                        type="text"
                        placeholder="Short technical description"
                        value={newSku.description}
                        onChange={(e) => setNewSku({ ...newSku, description: e.target.value })}
                        className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md sm:col-span-2 lg:col-span-3"
                      />
                      <button
                        type="submit"
                        disabled={busyId === 'cat-create'}
                        className="rounded-full bg-primary py-2 px-4 font-label text-label-md text-on-primary hover:bg-primary-container"
                      >
                        Save SKU
                      </button>
                    </form>
                  )}

                  <div className="rounded border border-outline-variant bg-surface overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[780px]">
                      <thead>
                        <tr className="border-b border-outline-variant bg-surface-container-low/60 font-label text-label-md text-on-surface-variant">
                          <th className="py-2.5 px-3">SKU &amp; Brand</th>
                          <th className="py-2.5 px-3">Product Name &amp; Rating</th>
                          <th className="py-2.5 px-3 text-right">Unit Price (INR)</th>
                          <th className="py-2.5 px-3 text-center">Stock Qty</th>
                          <th className="py-2.5 px-3">Availability</th>
                          <th className="py-2.5 px-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant font-body text-body-md">
                        {filteredCatalog.map((item) => {
                          const isDelConfirm = confirmDeleteKey === `cat-${item.id}`;
                          return (
                            <tr key={item.id} className="h-12 hover:bg-surface-container-low/40">
                              <td className="py-2 px-3">
                                <div className="flex items-center gap-2">
                                  <BrandLogo brandKey={item.brand} size="sm" />
                                  <div>
                                    <div className="font-mono text-mono-sm text-primary">
                                      {item.sku}
                                    </div>
                                    <div className="text-label-md text-on-surface-variant">
                                      {item.brand}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-2 px-3">
                                <div className="font-bold text-on-surface">{item.name}</div>
                                <div className="font-mono text-mono-sm text-on-surface-variant">
                                  {item.specRating}
                                </div>
                              </td>
                              <td className="py-2 px-3 text-right font-mono text-mono-sm tabular-nums whitespace-nowrap">
                                {formatInr(item.unitPriceInr)}
                              </td>
                              <td className="py-2 px-3 text-center">
                                <div className="inline-flex items-center rounded border border-outline-variant bg-surface-container-lowest">
                                  <button
                                    type="button"
                                    disabled={busyId === `cat-${item.id}`}
                                    onClick={() =>
                                      handleUpdateCatalog(item.id, {
                                        stockQty: Math.max(0, item.stockQty - 5),
                                      })
                                    }
                                    className="px-2 py-1 hover:bg-surface-container-low"
                                  >
                                    -5
                                  </button>
                                  <span className="px-2.5 font-mono text-mono-sm tabular-nums">
                                    {item.stockQty}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={busyId === `cat-${item.id}`}
                                    onClick={() =>
                                      handleUpdateCatalog(item.id, {
                                        stockQty: item.stockQty + 5,
                                      })
                                    }
                                    className="px-2 py-1 hover:bg-surface-container-low"
                                  >
                                    +5
                                  </button>
                                </div>
                              </td>
                              <td className="py-2 px-3">
                                <select
                                  aria-label={`Stock status for ${item.sku}`}
                                  value={item.stockStatus}
                                  disabled={busyId === `cat-${item.id}`}
                                  onChange={(e) =>
                                    handleUpdateCatalog(item.id, {
                                      stockStatus: e.target.value as CatalogItemRecord['stockStatus'],
                                    })
                                  }
                                  className={`rounded border border-outline-variant bg-surface-container-lowest px-2 py-1 font-label text-label-md ${
                                    STOCK_STATUS_COLOR[item.stockStatus]
                                  }`}
                                >
                                  <option value="in_stock">In Stock</option>
                                  <option value="low_stock">Low Stock</option>
                                  <option value="on_order">On Order</option>
                                </select>
                              </td>
                              <td className="py-2 px-3 text-right whitespace-nowrap">
                                {isDelConfirm ? (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteSku(item.id)}
                                    className="font-label text-label-md text-error underline"
                                  >
                                    Confirm
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteKey(`cat-${item.id}`)}
                                    className="font-label text-label-md text-on-surface-variant hover:text-error"
                                  >
                                    Delete
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* MY INQUIRIES TAB */}
              {activeTab === 'my-inquiries' && (
                <div className="flex flex-col gap-5">
                  {myQuotes.length === 0 && myInspections.length === 0 ? (
                    <div className="rounded border border-outline-variant bg-surface p-10 text-center flex flex-col items-center gap-3">
                      <span className="material-symbols-outlined text-4xl text-on-surface-variant" aria-hidden="true">
                        assignment
                      </span>
                      <h2 className="font-title text-title-lg text-on-surface">
                        No inquiries linked to {user.email} yet
                      </h2>
                      <p className="font-body text-body-md text-on-surface-variant max-w-md">
                        Any BOM quotes or site inspection requests you submit while signed in will
                        appear automatically in this portal view.
                      </p>
                      <div className="flex gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => onNavigate('products')}
                          className="rounded-full bg-primary px-5 py-2 font-label text-label-lg text-on-primary"
                        >
                          Browse Live Stock
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('contact')}
                          className="rounded-full border border-outline-variant px-5 py-2 font-label text-label-lg text-on-surface"
                        >
                          Schedule Inspection
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      <div className="rounded border border-outline-variant bg-surface p-4 flex flex-col gap-3">
                        <h2 className="font-title text-title-md text-on-surface">
                          Your Material &amp; BOM Quotes ({myQuotes.length})
                        </h2>
                        <div className="divide-y divide-outline-variant">
                          {myQuotes.map((q) => (
                            <div key={q.id} className="py-2.5 flex items-center justify-between gap-2">
                              <div>
                                <div className="font-mono text-mono-sm text-primary tabular-nums">
                                  {q.referenceCode}
                                </div>
                                <div className="font-bold text-on-surface">{q.brand}</div>
                              </div>
                              <div className="text-right">
                                <div className="font-mono text-mono-sm tabular-nums">
                                  {formatInr(q.estimatedTotalInr)}
                                </div>
                                <div className={`font-label text-label-md uppercase ${QUOTE_STATUS_COLOR[q.status]}`}>
                                  {q.status}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded border border-outline-variant bg-surface p-4 flex flex-col gap-3">
                        <h2 className="font-title text-title-md text-on-surface">
                          Your Site Inspections ({myInspections.length})
                        </h2>
                        <div className="divide-y divide-outline-variant">
                          {myInspections.map((insp) => (
                            <div key={insp.id} className="py-2.5 flex items-center justify-between gap-2">
                              <div>
                                <div className="font-mono text-mono-sm text-primary tabular-nums">
                                  {insp.referenceCode}
                                </div>
                                <div className="font-bold text-on-surface">{insp.serviceType}</div>
                                <div className="text-label-md text-on-surface-variant">
                                  {insp.siteLocation}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-label text-label-md text-on-surface">
                                  {insp.assignedEngineer}
                                </div>
                                <div
                                  className={`font-label text-label-md uppercase ${
                                    INSPECTION_STATUS_COLOR[insp.status]
                                  }`}
                                >
                                  {insp.status.replace('_', ' ')}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
