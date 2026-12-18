export interface ServiceRateRow {
  id: string;
  hours: string;
  weekdayRate: string;
  saturdayRate: string;
  sundayRate: string;
}

export interface ServiceColumnHeaders {
  hours: string;
  weekday: string;
  saturday: string;
  sunday: string;
}

export interface ServiceSection {
  id: string;
  group: 1 | 2;
  title: string;
  subtitle: string;
  mergeSundayCell: boolean;
  colHeaders: ServiceColumnHeaders;
  rows: ServiceRateRow[];
}

export interface ConditionLine {
  id: string;
  hasRate: boolean;
  prefix: string;
  rate: string;
  text: string;
}

export interface ConditionBlock {
  id: string;
  heading: string;
  inlineFirstLine: boolean;
  lines: ConditionLine[];
}

export interface CompanyInfo {
  name: string;
  tagline: string;
  description: string;
  address: string;
  cityAndDate: string;
  website: string;
  email: string;
  logoBadgeSubtitle: string;
  hotlineTitle: string;
  hotlinePhone1: string;
  hotlineSeparator: string;
  hotlinePhone2: string;
  legalFooterLine1: string;
  legalFooterLine2: string;
  legalFooterLine3: string;
  customLogoDataUrl: string | null;
  accentColor: string;
  showDescriptionOnSheet: boolean;
}

export interface DocumentHeader {
  title: string;
  replacesText: string;
  currency: string;
  unitTextPrefix: string;
  unitTextSuffix: string;
  termsText: string;
  termsUrl: string;
  validUntilText: string;
}

export interface SignatureBlock {
  role: string;
  company: string;
  personName: string;
  signatureImageDataUrl: string | null;
  showVectorSignature: boolean;
}

export interface PriceListDocument {
  schemaVersion: number;
  updatedAt: string;
  company: CompanyInfo;
  header: DocumentHeader;
  sections: ServiceSection[];
  conditions: ConditionBlock[];
  signature: SignatureBlock;
}
