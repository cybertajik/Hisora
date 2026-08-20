import { PrismaClient } from '@prisma/client';
import Decimal from 'decimal.js';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding SQLite database for Hisora Offline...');

  // 1. Company Settings (Unconfigured — First-Time Setup Wizard prompts on first run)
  await prisma.companySettings.upsert({
    where: { id: 'default' },
    update: {},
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

  // 2. Example Customer
  const cust1 = await prisma.customer.upsert({
    where: { customerNumber: 'KD-1001' },
    update: {},
    create: {
      customerNumber: 'KD-1001',
      companyName: 'Okau UG',
      street: 'Am Stollhenn',
      houseNumber: '28',
      zip: '55120',
      city: 'Mainz',
      country: 'Deutschland',
      email: 'info@okau.de',
      phone: '+49 15563 693764',
      customerType: 'Unternehmen',
    },
  });

  // 3. Example Products (generic)
  const products = [
    { sku: 'SERV-BERATUNG', description: 'Beratung & Projektplanung', defaultPrice: new Decimal(95.0), defaultVatRate: new Decimal(19), defaultUnit: 'Stunde' },
    { sku: 'SERV-UMSETZUNG', description: 'Umsetzung & Implementierung', defaultPrice: new Decimal(85.0), defaultVatRate: new Decimal(19), defaultUnit: 'Stunde' },
    { sku: 'SERV-SUPPORT', description: 'Technischer Support & Wartung', defaultPrice: new Decimal(65.0), defaultVatRate: new Decimal(19), defaultUnit: 'Stunde' },
    { sku: 'ANFAHRT', description: 'Anfahrtspauschale', defaultPrice: new Decimal(45.0), defaultVatRate: new Decimal(19), defaultUnit: 'Pauschal' },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: {},
      create: p,
    });
  }

  // 4. Example Invoice
  const existingInv = await prisma.invoice.findUnique({ where: { invoiceNumber: '200826001' } });
  if (!existingInv) {
    await prisma.invoice.create({
      data: {
        invoiceNumber: '200826001',
        invoiceDate: new Date('2026-08-20'),
        serviceDate: new Date('2026-08-20'),
        dueDate: new Date('2026-09-03'),
        paymentTermsDays: 14,
        customerId: cust1.id,
        customerName: 'Okau UG',
        customerAddress: 'Am Stollhenn 28\n55120 Mainz',
        customerEmail: 'info@okau.de',
        status: 'Offen',
        taxTreatment: 'STANDARD_19',
        netAmount: new Decimal(275.0),
        vatAmount: new Decimal(52.25),
        shippingCost: new Decimal(0.0),
        shippingVatRate: new Decimal(19.0),
        grossAmount: new Decimal(327.25),
        items: {
          create: [
            { position: 1, description: 'Beratung & Projektplanung', quantity: new Decimal(2), unit: 'Stunde', unitPrice: new Decimal(95.0), vatRate: new Decimal(19), lineTotalNet: new Decimal(190.0), lineTotalGross: new Decimal(226.1) },
            { position: 2, description: 'Technischer Support & Wartung', quantity: new Decimal(1), unit: 'Stunde', unitPrice: new Decimal(85.0), vatRate: new Decimal(19), lineTotalNet: new Decimal(85.0), lineTotalGross: new Decimal(101.15) },
          ],
        },
      },
    });
  }

  // 5. Invoice Sequence
  await prisma.invoiceSequence.upsert({
    where: { dateCode: '200826' },
    update: { lastSequence: 1 },
    create: { dateCode: '200826', lastSequence: 1 },
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
