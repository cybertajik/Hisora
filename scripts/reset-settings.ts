import { PrismaClient } from '@prisma/client';
import Decimal from 'decimal.js';

const prisma = new PrismaClient();

async function reset() {
  await prisma.companySettings.upsert({
    where: { id: 'default' },
    update: {
      companyName: '',
      ownerName: '',
      street: '',
      houseNumber: '',
      zip: '',
      city: '',
      country: 'Deutschland',
      phone: '',
      whatsapp: '',
      email: '',
      website: '',
      taxNumber: '',
      vatId: '',
      bankName: '',
      iban: '',
      bic: '',
      defaultPaymentTermsDays: 14,
      defaultNotes: 'Vielen Dank für Ihren Auftrag.',
      defaultPaymentTermsText: 'Zahlbar innerhalb von 14 Tagen rein netto ohne Abzug.',
      defaultVatRate: new Decimal(19.0),
      invoicePrefix: '',
      logoUrl: '',
      isConfigured: false,
    },
    create: {
      id: 'default',
      companyName: '',
      ownerName: '',
      street: '',
      houseNumber: '',
      zip: '',
      city: '',
      country: 'Deutschland',
      phone: '',
      whatsapp: '',
      email: '',
      website: '',
      taxNumber: '',
      vatId: '',
      bankName: '',
      iban: '',
      bic: '',
      defaultPaymentTermsDays: 14,
      defaultNotes: 'Vielen Dank für Ihren Auftrag.',
      defaultPaymentTermsText: 'Zahlbar innerhalb von 14 Tagen rein netto ohne Abzug.',
      defaultVatRate: new Decimal(19.0),
      invoicePrefix: '',
      logoUrl: '',
      isConfigured: false,
    },
  });
  console.log('Company settings reset to clean unconfigured state!');
  await prisma.$disconnect();
}

reset();
