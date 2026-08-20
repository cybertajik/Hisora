import { z } from 'zod';

export const CustomerSchema = z.object({
  id: z.string().optional(),
  customerNumber: z.string().min(1, 'Kundennummer ist erforderlich'),
  companyName: z.string().nullable().optional(),
  firstName: z.string().nullable().optional(),
  lastName: z.string().nullable().optional(),
  street: z.string().min(1, 'Straße ist erforderlich'),
  houseNumber: z.string().default(''),
  zip: z.string().min(1, 'PLZ ist erforderlich'),
  city: z.string().min(1, 'Stadt ist erforderlich'),
  country: z.string().default('Deutschland'),
  email: z.string().email('Ungültige E-Mail-Adresse').nullable().optional().or(z.literal('')),
  phone: z.string().nullable().optional(),
  vatId: z.string().nullable().optional(),
  taxNumber: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  customerType: z.enum(['Privatkunde', 'Unternehmen', 'Ausland_EU', 'Ausland_Drittland']).default('Unternehmen'),
  archived: z.boolean().default(false),
});

export const ProductSchema = z.object({
  id: z.string().optional(),
  sku: z.string().nullable().optional(),
  description: z.string().min(1, 'Beschreibung ist erforderlich'),
  defaultPrice: z.number().or(z.string()).transform((val) => Number(val)),
  defaultVatRate: z.number().or(z.string()).transform((val) => Number(val)).default(19),
  defaultUnit: z.string().default('Stück'),
  notes: z.string().nullable().optional(),
});

export const InvoiceItemSchema = z.object({
  id: z.string().optional(),
  position: z.number().int().positive().optional(),
  productId: z.string().nullable().optional(),
  description: z.string().min(1, 'Positionsbeschreibung darf nicht leer sein'),
  quantity: z.number().or(z.string()).transform((val) => Number(val)),
  unit: z.string().default('Stück'),
  unitPrice: z.number().or(z.string()).transform((val) => Number(val)),
  vatRate: z.number().or(z.string()).transform((val) => Number(val)).default(19),
  lineTotalNet: z.number().or(z.string()).optional(),
  lineTotalGross: z.number().or(z.string()).optional(),
});

export const InvoiceSchema = z.object({
  id: z.string().optional(),
  invoiceNumber: z.string().min(1, 'Rechnungsnummer ist erforderlich'),
  invoiceDate: z.string().or(z.date()),
  serviceDate: z.string().or(z.date()).optional(),
  dueDate: z.string().or(z.date()).optional(),
  paymentTermsDays: z.number().int().default(14),
  customerReference: z.string().nullable().optional(),
  status: z.enum(['Entwurf', 'Offen', 'Ueberfaellig', 'Bezahlt', 'Storniert']).default('Offen'),
  
  customerId: z.string().min(1, 'Kunde ist erforderlich'),
  customerName: z.string().min(1, 'Kundenname ist erforderlich'),
  customerAddress: z.string().min(1, 'Kundenadresse ist erforderlich'),
  customerEmail: z.string().nullable().optional(),
  customerVatId: z.string().nullable().optional(),
  customerTaxNumber: z.string().nullable().optional(),

  currency: z.string().default('EUR'),
  taxTreatment: z.enum([
    'STANDARD_19',
    'REDUCED_7',
    'ZERO_0',
    'STEUERFREI',
    'REVERSE_CHARGE',
    'INNERGEMEINSCHAFTLICH',
    'EXPORT_DRITTLAND',
    'INDIVIDUELL',
  ]).default('STANDARD_19'),
  taxNote: z.string().nullable().optional(),

  shippingCost: z.number().or(z.string()).transform((val) => Number(val)).default(0),
  shippingVatRate: z.number().or(z.string()).transform((val) => Number(val)).default(19),
  otherCost: z.number().or(z.string()).transform((val) => Number(val)).default(0),
  
  notes: z.string().nullable().optional(),
  paymentTermsText: z.string().nullable().optional(),

  items: z.array(InvoiceItemSchema).min(1, 'Mindestens eine Position erforderlich'),
});

export const CompanySettingsSchema = z.object({
  companyName: z.string().default(''),
  ownerName: z.string().default(''),
  street: z.string().default(''),
  houseNumber: z.string().default(''),
  zip: z.string().default(''),
  city: z.string().default(''),
  country: z.string().default('Deutschland'),
  phone: z.string().default(''),
  whatsapp: z.string().default(''),
  email: z.string().default(''),
  website: z.string().default(''),
  taxNumber: z.string().default(''),
  vatId: z.string().default(''),
  bankName: z.string().default(''),
  iban: z.string().default(''),
  bic: z.string().default(''),
  defaultPaymentTermsDays: z.number().int().default(14),
  defaultNotes: z.string().nullable().optional(),
  defaultPaymentTermsText: z.string().nullable().optional(),
  defaultVatRate: z.number().or(z.string()).transform((val) => Number(val)).default(19),
  invoicePrefix: z.string().default(''),
  logoUrl: z.string().default('/assets/logo.png'),
  isConfigured: z.boolean().default(false).optional(),
});
