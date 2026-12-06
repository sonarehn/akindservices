export type PageId = 'home' | 'products' | 'services' | 'about' | 'contact' | 'dashboard';

export type ProductCategory = 'all' | 'switchgear' | 'cables' | 'lighting' | 'automation' | 'safety';

export interface FlagshipBrand {
  id: string;
  name: string;
  subtitle: string;
  specBadge: string;
  mobileSpecBadge: string;
  description: string;
  inquiryTopic: string;
  showOnMobileHome?: boolean;
}

export interface DirectoryBrandButton {
  label: string;
  mobileLabel: string;
  inquiryTopic: string;
}

export interface DirectoryCategory {
  id: string;
  icon: string;
  title: string;
  mobileTitle: string;
  countLabel: string;
  description: string;
  defaultOpen?: boolean;
  accentSecondary?: boolean;
  brands: DirectoryBrandButton[];
}

export interface CatalogCard {
  id: string;
  category: Exclude<ProductCategory, 'all'>;
  name: string;
  subtitle: string;
  specBadge: string;
  description: string;
  inquiryTopic: string;
  secondaryAccent?: boolean;
}

export interface ServiceItem {
  id: string;
  icon: string;
  title: string;
  description: string;
  footerTag: string;
  secondaryAccent?: boolean;
}

export interface TeamLine {
  label: string;
  mobileLabel: string;
  phoneDisplay: string;
  phoneHref: string;
}

export interface CatalogItemRecord {
  id: number;
  sku: string;
  brand: string;
  name: string;
  category: Exclude<ProductCategory, 'all'>;
  specRating: string;
  unitPriceInr: number;
  stockQty: number;
  stockStatus: 'in_stock' | 'low_stock' | 'on_order';
  description: string;
  updatedAt?: string;
}

export interface BomLineItem {
  sku: string;
  brand: string;
  name: string;
  specRating: string;
  unitPriceInr: number;
  quantity: number;
}

export interface QuoteRecord {
  id: number;
  referenceCode: string;
  userId?: number | null;
  brand: string;
  companyName: string;
  contactPhone: string;
  contactEmail?: string | null;
  notes?: string | null;
  itemsJson?: string | null;
  estimatedTotalInr: number;
  status: 'new' | 'quoted' | 'dispatched' | 'completed';
  assignedTo: string;
  internalNotes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InspectionRecord {
  id: number;
  referenceCode: string;
  userId?: number | null;
  serviceType: string;
  companyName: string;
  contactPhone: string;
  contactEmail?: string | null;
  siteLocation: string;
  preferredDate?: string | null;
  scopeDetails: string;
  status: 'pending' | 'scheduled' | 'in_progress' | 'completed';
  assignedEngineer: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardOverviewData {
  stats: {
    totalQuotes: number;
    pendingQuotes: number;
    totalInspections: number;
    activeInspections: number;
    totalSkus: number;
    lowStockCount: number;
    totalPipelineInr: number;
  };
  quotes: QuoteRecord[];
  inspections: InspectionRecord[];
  catalog: CatalogItemRecord[];
}
