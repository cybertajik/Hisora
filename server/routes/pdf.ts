import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { generateInvoicePDFBuffer } from '../services/pdf-generator.js';

export function createPdfRouter(prisma: PrismaClient) {
  const router = Router();

  router.get('/invoices/:id', async (req, res) => {
    try {
      const invoice = await prisma.invoice.findUnique({
        where: { id: req.params.id },
        include: {
          items: {
            orderBy: { position: 'asc' },
          },
          customer: true,
        },
      });

      if (!invoice) {
        return res.status(404).json({ success: false, error: 'Rechnung nicht gefunden' });
      }

      let settings = await prisma.companySettings.findUnique({
        where: { id: 'default' },
      });

      if (!settings) {
        settings = {
          id: 'default',
          companyName: 'Meine Firma GmbH',
          ownerName: 'Max Mustermann',
          street: 'Musterstraße 1',
          houseNumber: '',
          zip: '10115',
          city: 'Berlin',
          country: 'Deutschland',
          phone: '+49 30 12345678',
          whatsapp: '',
          email: 'info@meinefirma.de',
          website: 'www.meinefirma.de',
          taxNumber: '12/345/67890',
          vatId: 'DE123456789',
          bankName: 'Deutsche Bank',
          iban: 'DE89 3704 0044 0532 0130 00',
          bic: 'COBADEFFXXX',
          defaultPaymentTermsDays: 14,
          defaultNotes: 'Vielen Dank für Ihren Auftrag.',
          defaultPaymentTermsText: 'Zahlbar innerhalb von 14 Tagen rein netto.',
          defaultVatRate: new (await import('decimal.js')).default(19.0),
          invoicePrefix: '',
          logoUrl: '/assets/logo.png',
          isConfigured: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      }

      const pdfBuffer = await generateInvoicePDFBuffer({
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
        items: invoice.items.map((item) => ({
          position: item.position,
          description: item.description,
          quantity: Number(item.quantity),
          unit: item.unit,
          unitPrice: Number(item.unitPrice),
          vatRate: Number(item.vatRate),
          lineTotalNet: Number(item.lineTotalNet),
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

      // Automatically save copy to invoices/ directory
      try {
        const invoicesDir = path.resolve(process.cwd(), 'invoices');
        if (!fs.existsSync(invoicesDir)) {
          fs.mkdirSync(invoicesDir, { recursive: true });
        }
        const filePath = path.join(invoicesDir, `Rechnung_${invoice.invoiceNumber}.pdf`);
        fs.writeFileSync(filePath, pdfBuffer);
      } catch (saveErr) {
        console.warn('Could not save PDF to invoices directory:', saveErr);
      }

      const safeInvoiceNumber = invoice.invoiceNumber.replace(/[^a-zA-Z0-9_\-]/g, '_');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `inline; filename="Rechnung_${safeInvoiceNumber}.pdf"`
      );
      res.send(pdfBuffer);
    } catch (err: any) {
      console.error('PDF error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  return router;
}
