import { PrismaClient } from '@prisma/client';
import { generateInvoicePDFBuffer } from '../server/services/pdf-generator.js';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function run() {
  const settings = await prisma.companySettings.findUnique({ where: { id: 'default' } });
  if (!settings) {
    console.error('Settings not found');
    return;
  }
  const invoices = await prisma.invoice.findMany({ include: { items: true, customer: true } });

  const invDir = path.resolve(process.cwd(), 'invoices');
  if (!fs.existsSync(invDir)) fs.mkdirSync(invDir, { recursive: true });

  for (const invoice of invoices) {
    const pdfBuf = await generateInvoicePDFBuffer({
      invoiceNumber: invoice.invoiceNumber,
      invoiceDate: invoice.invoiceDate,
      serviceDate: invoice.serviceDate,
      dueDate: invoice.dueDate,
      customerNumber: invoice.customer?.customerNumber,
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
        street: settings.street,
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

    const targetPath = path.join(invDir, `Rechnung_${invoice.invoiceNumber}.pdf`);
    fs.writeFileSync(targetPath, pdfBuf);
    console.log('✅ Generated PDF in invoices/:', `Rechnung_${invoice.invoiceNumber}.pdf`, `(${pdfBuf.length} bytes)`);
  }
}

run()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
