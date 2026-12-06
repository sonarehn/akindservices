export type PageId = 'home' | 'products' | 'services' | 'about' | 'contact';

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
