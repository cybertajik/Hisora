import { PrismaClient } from '@prisma/client';
import Decimal from 'decimal.js';
import fs from 'fs';
import path from 'path';
import { generateInvoicePDFBuffer } from '../server/services/pdf-generator.js';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Setting up company settings...');
  const settings = await prisma.companySettings.upsert({
    where: { id: 'default' },
    update: {
      companyName: 'HISORA Technologies GmbH',
      ownerName: 'Maximilian Mustermann',
      street: 'Friedrichstraße',
      houseNumber: '42',
      zip: '10117',
      city: 'Berlin',
      country: 'Deutschland',
      phone: '+49 (0) 30 123456-0',
      whatsapp: '+49 (0) 151 9876543',
      email: 'kontakt@hisora-technologies.de',
      website: 'www.hisora-technologies.de',
      taxNumber: '21/815/08150',
      vatId: 'DE 312 456 789',
      bankName: 'Deutsche Bank Berlin',
      iban: 'DE89 3704 0044 0532 0130 00',
      bic: 'DEUTDEDBFXX',
      defaultPaymentTermsDays: 14,
      defaultNotes: 'Vielen Dank für das entgegengebrachte Vertrauen und die angenehme Zusammenarbeit.',
      defaultPaymentTermsText: 'Zahlbar innerhalb von 14 Tagen rein netto ohne Abzug.',
      defaultVatRate: new Decimal(19.0),
      logoUrl: '/assets/logo.png',
      isConfigured: true,
    },
    create: {
      id: 'default',
      companyName: 'HISORA Technologies GmbH',
      ownerName: 'Maximilian Mustermann',
      street: 'Friedrichstraße',
      houseNumber: '42',
      zip: '10117',
      city: 'Berlin',
      country: 'Deutschland',
      phone: '+49 (0) 30 123456-0',
      whatsapp: '+49 (0) 151 9876543',
      email: 'kontakt@hisora-technologies.de',
      website: 'www.hisora-technologies.de',
      taxNumber: '21/815/08150',
      vatId: 'DE 312 456 789',
      bankName: 'Deutsche Bank Berlin',
      iban: 'DE89 3704 0044 0532 0130 00',
      bic: 'DEUTDEDBFXX',
      defaultPaymentTermsDays: 14,
      defaultNotes: 'Vielen Dank für das entgegengebrachte Vertrauen und die angenehme Zusammenarbeit.',
      defaultPaymentTermsText: 'Zahlbar innerhalb von 14 Tagen rein netto ohne Abzug.',
      defaultVatRate: new Decimal(19.0),
      logoUrl: '/assets/logo.png',
      isConfigured: true,
    },
  });

  console.log('👤 Creating/Updating sample customer...');
  const customer = await prisma.customer.upsert({
    where: { customerNumber: 'KD-1001' },
    update: {
      companyName: 'Okau UG (haftungsbeschränkt)',
      firstName: 'Tobias',
      lastName: 'Weber',
      street: 'Am Stollhenn',
      houseNumber: '28',
      zip: '55120',
      city: 'Mainz',
      country: 'Deutschland',
      email: 'buchhaltung@okau.de',
      phone: '+49 15563 693764',
      customerType: 'Unternehmen',
    },
    create: {
      customerNumber: 'KD-1001',
      companyName: 'Okau UG (haftungsbeschränkt)',
      firstName: 'Tobias',
      lastName: 'Weber',
      street: 'Am Stollhenn',
      houseNumber: '28',
      zip: '55120',
      city: 'Mainz',
      country: 'Deutschland',
      email: 'buchhaltung@okau.de',
      phone: '+49 15563 693764',
      customerType: 'Unternehmen',
    },
  });

  const invoiceNumber = '200826001';
  console.log(`📄 Creating/Updating sample invoice ${invoiceNumber}...`);

  // Remove existing items if invoice exists to prevent duplicates
  const existingInv = await prisma.invoice.findUnique({ where: { invoiceNumber } });
  if (existingInv) {
    await prisma.invoiceItem.deleteMany({ where: { invoiceId: existingInv.id } });
    await prisma.invoice.delete({ where: { id: existingInv.id } });
  }

  const invoice = await prisma.invoice.create({
    data: {
      invoiceNumber,
      invoiceDate: new Date('2026-08-20'),
      serviceDate: new Date('2026-08-20'),
      dueDate: new Date('2026-09-03'),
      paymentTermsDays: 14,
      customerId: customer.id,
      customerName: 'Okau UG (haftungsbeschränkt)',
      customerAddress: 'Am Stollhenn 28\n55120 Mainz\nDeutschland',
      customerEmail: 'buchhaltung@okau.de',
      customerReference: 'PROJ-2026-OKAU',
      status: 'Offen',
      taxTreatment: 'STANDARD_19',
      netAmount: new Decimal(1659.0),
      vatAmount: new Decimal(315.21),
      shippingCost: new Decimal(0.0),
      shippingVatRate: new Decimal(19.0),
      grossAmount: new Decimal(1974.21),
      notes: 'Wir bedanken uns für Ihren Auftrag und freuen uns auf die weitere Zusammenarbeit.',
      paymentTermsText:
        'Bitte überweisen Sie den Gesamtbetrag von 1.974,21 € bis zum 03.09.2026 unter Angabe der Rechnungsnummer 200826001 auf das unten angegebene Bankkonto.',
      items: {
        create: [
          {
            position: 1,
            description: 'IT-Architekturberatung & Systemanalyse',
            quantity: new Decimal(4),
            unit: 'Stunden',
            unitPrice: new Decimal(120.0),
            vatRate: new Decimal(19),
            lineTotalNet: new Decimal(480.0),
            lineTotalGross: new Decimal(571.2),
          },
          {
            position: 2,
            description: 'Implementierung Schnittstellenmodul & Backend-Integration',
            quantity: new Decimal(8),
            unit: 'Stunden',
            unitPrice: new Decimal(95.0),
            vatRate: new Decimal(19),
            lineTotalNet: new Decimal(760.0),
            lineTotalGross: new Decimal(904.4),
          },
          {
            position: 3,
            description: 'Technischer Support & Benutzerschulung',
            quantity: new Decimal(2),
            unit: 'Stunden',
            unitPrice: new Decimal(85.0),
            vatRate: new Decimal(19),
            lineTotalNet: new Decimal(170.0),
            lineTotalGross: new Decimal(202.3),
          },
          {
            position: 4,
            description: 'Software-Lizenzpaket Hisora Pro (Jahreslizenz)',
            quantity: new Decimal(1),
            unit: 'Paket',
            unitPrice: new Decimal(249.0),
            vatRate: new Decimal(19),
            lineTotalNet: new Decimal(249.0),
            lineTotalGross: new Decimal(296.31),
          },
        ],
      },
    },
    include: { items: true, customer: true },
  });

  console.log('📑 Rendering DIN 5008 PDF...');
  const pdfBuffer = await generateInvoicePDFBuffer({
    invoiceNumber: invoice.invoiceNumber,
    invoiceDate: invoice.invoiceDate,
    serviceDate: invoice.serviceDate,
    dueDate: invoice.dueDate,
    customerNumber: customer.customerNumber,
    customerName: invoice.customerName,
    customerAddress: invoice.customerAddress,
    customerVatId: invoice.customerVatId,
    customerReference: invoice.customerReference,
    status: invoice.status,
    taxTreatment: invoice.taxTreatment,
    taxNote: invoice.taxNote,
    netAmount: Number(invoice.netAmount),
    vatAmount: Number(invoice.vatAmount),
    shippingCost: Number(invoice.shippingCost),
    shippingVatRate: Number(invoice.shippingVatRate),
    grossAmount: Number(invoice.grossAmount),
    paymentTermsDays: invoice.paymentTermsDays,
    notes: invoice.notes,
    paymentTermsText: invoice.paymentTermsText,
    items: invoice.items.map((it) => ({
      position: it.position,
      description: it.description,
      quantity: Number(it.quantity),
      unit: it.unit,
      unitPrice: Number(it.unitPrice),
      vatRate: Number(it.vatRate),
      lineTotalNet: Number(it.lineTotalNet),
    })),
    company: {
      companyName: settings.companyName,
      ownerName: settings.ownerName,
      street: `${settings.street} ${settings.houseNumber}`.trim(),
      houseNumber: settings.houseNumber,
      zip: settings.zip,
      city: settings.city,
      country: settings.country,
      phone: settings.phone,
      whatsapp: settings.whatsapp,
      email: settings.email,
      website: settings.website,
      taxNumber: settings.taxNumber,
      vatId: settings.vatId,
      bankName: settings.bankName,
      iban: settings.iban,
      bic: settings.bic,
      logoUrl: settings.logoUrl,
    },
  });

  const invDir = path.resolve(process.cwd(), 'invoices');
  if (!fs.existsSync(invDir)) {
    fs.mkdirSync(invDir, { recursive: true });
  }

  const pdfPath = path.join(invDir, `Rechnung_${invoice.invoiceNumber}.pdf`);
  fs.writeFileSync(pdfPath, pdfBuffer);

  console.log(`✅ Invoice PDF generated successfully at: ${pdfPath}`);
  console.log(`📊 File size: ${pdfBuffer.length} bytes`);
}

main()
  .catch((err) => {
    console.error('Error creating sample invoice:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
