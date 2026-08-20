export type CustomerType = 'Privatkunde' | 'Unternehmen' | 'Ausland_EU' | 'Ausland_Drittland';

export interface Customer {
  id: string;
  customerNumber: string;
  companyName?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  street: string;
  houseNumber?: string;
  zip: string;
  city: string;
  country: string;
  email?: string | null;
  phone?: string | null;
  vatId?: string | null;
  taxNumber?: string | null;
  notes?: string | null;
  customerType: CustomerType;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    invoices: number;
  };
}

export interface Product {
  id: string;
  sku?: string | null;
  description: string;
  defaultPrice: number;
  defaultVatRate: number;
  defaultUnit: string;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type InvoiceStatus = 'Entwurf' | 'Offen' | 'Ueberfaellig' | 'Bezahlt' | 'Storniert';

export type TaxTreatment =
  | 'STANDARD_19'
  | 'REDUCED_7'
  | 'ZERO_0'
  | 'STEUERFREI'
  | 'REVERSE_CHARGE'
  | 'INNERGEMEINSCHAFTLICH'
  | 'EXPORT_DRITTLAND'
  | 'INDIVIDUELL';

export interface InvoiceItem {
  id?: string;
  position: number;
  productId?: string | null;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  vatRate: number;
  lineTotalNet: number;
  lineTotalGross?: number;
}

export interface Payment {
  id: string;
  invoiceId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  reference?: string | null;
  notes?: string | null;
  createdAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  serviceDate: string;
  dueDate: string;
  paymentTermsDays: number;
  customerReference?: string | null;
  status: InvoiceStatus;
  
  customerId: string;
  customerName: string;
  customerAddress: string;
  customerEmail?: string | null;
  customerVatId?: string | null;
  customerTaxNumber?: string | null;

  currency: string;
  taxTreatment: TaxTreatment;
  taxNote?: string | null;
  
  netAmount: number;
  vatAmount: number;
  shippingCost: number;
  shippingVatRate: number;
  otherCost: number;
  grossAmount: number;

  isPaid: boolean;
  paidDate?: string | null;
  paidAmount?: number | null;
  paymentMethod?: string | null;
  paymentReference?: string | null;
  
  notes?: string | null;
  paymentTermsText?: string | null;

  createdAt: string;
  updatedAt: string;

  items: InvoiceItem[];
  payments?: Payment[];
  customer?: Partial<Customer>;
}

export interface CompanySettings {
  id: string;
  companyName: string;
  ownerName: string;
  street: string;
  houseNumber?: string;
  zip: string;
  city: string;
  country: string;
  phone: string;
  whatsapp?: string;
  email: string;
  website: string;
  taxNumber: string;
  vatId: string;
  bankName: string;
  iban: string;
  bic: string;
  defaultPaymentTermsDays: number;
  defaultNotes?: string | null;
  defaultPaymentTermsText?: string | null;
  defaultVatRate: number;
  invoicePrefix: string;
  logoUrl: string;
  isConfigured?: boolean;
}

export interface VatBreakdownEntry {
  rate: number;
  net: number;
  vat: number;
  gross: number;
}

export interface InvoiceCalculation {
  netAmount: number;
  vatAmount: number;
  grossAmount: number;
  shippingCost: number;
  items: InvoiceItem[];
  vatBreakdown: VatBreakdownEntry[];
  taxNote: string;
}
