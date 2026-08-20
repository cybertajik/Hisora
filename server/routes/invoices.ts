import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import Decimal from 'decimal.js';
import { format, addDays } from 'date-fns';
import { InvoiceSchema } from '../validation/schemas.js';
import { calculateInvoice } from '../services/calculations.js';

export function createInvoiceRouter(prisma: PrismaClient) {
  const router = Router();

  // Helper to generate next invoice number
  async function generateNextInvoiceNumber(invoiceDate: Date): Promise<string> {
    const dateCode = format(invoiceDate, 'ddMMyy');
    
    // Find or create sequence for this date code
    const seq = await prisma.invoiceSequence.upsert({
      where: { dateCode },
      update: { lastSequence: { increment: 1 } },
      create: { dateCode, lastSequence: 1 },
    });

    const paddedSeq = String(seq.lastSequence).padStart(3, '0');
    return `${dateCode}${paddedSeq}`;
  }

  // GET next invoice number preview
  router.get('/next-number', async (req, res) => {
    try {
      const dateStr = req.query.date as string;
      const targetDate = dateStr ? new Date(dateStr) : new Date();
      const dateCode = format(targetDate, 'ddMMyy');

      const seq = await prisma.invoiceSequence.findUnique({
        where: { dateCode },
      });

      const nextVal = (seq?.lastSequence || 0) + 1;
      const paddedSeq = String(nextVal).padStart(3, '0');
      const invoiceNumber = `${dateCode}${paddedSeq}`;

      res.json({ success: true, invoiceNumber, dateCode, sequence: nextVal });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // GET all invoices
  router.get('/', async (req, res) => {
    try {
      const { status, search, customerId, fromDate, toDate } = req.query;

      let whereClause: any = {};

      if (status && status !== 'ALL' && typeof status === 'string') {
        whereClause.status = status;
      }

      if (customerId && typeof customerId === 'string') {
        whereClause.customerId = customerId;
      }

      if (search && typeof search === 'string') {
        const query = search.trim();
        whereClause.OR = [
          { invoiceNumber: { contains: query } },
          { customerName: { contains: query } },
          { customerReference: { contains: query } },
        ];
      }

      if (fromDate || toDate) {
        whereClause.invoiceDate = {};
        if (fromDate) whereClause.invoiceDate.gte = new Date(fromDate as string);
        if (toDate) whereClause.invoiceDate.lte = new Date(toDate as string);
      }

      const invoices = await prisma.invoice.findMany({
        where: whereClause,
        orderBy: { invoiceDate: 'desc' },
        include: {
          items: {
            orderBy: { position: 'asc' },
          },
          payments: {
            orderBy: { paymentDate: 'desc' },
          },
          customer: {
            select: {
              customerNumber: true,
              email: true,
              phone: true,
            },
          },
        },
      });

      // Update overdue status dynamically if unpaid and past due date
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const processedInvoices = invoices.map((inv) => {
        let currentStatus = inv.status;
        if (currentStatus === 'Offen' && new Date(inv.dueDate) < today) {
          currentStatus = 'Ueberfaellig';
        }
        return {
          ...inv,
          status: currentStatus,
        };
      });

      res.json({ success: true, data: processedInvoices });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // GET single invoice
  router.get('/:id', async (req, res) => {
    try {
      const invoice = await prisma.invoice.findUnique({
        where: { id: req.params.id },
        include: {
          items: {
            orderBy: { position: 'asc' },
          },
          payments: {
            orderBy: { paymentDate: 'desc' },
          },
          customer: true,
        },
      });

      if (!invoice) {
        return res.status(404).json({ success: false, error: 'Rechnung nicht gefunden' });
      }

      res.json({ success: true, data: invoice });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST create invoice
  router.post('/', async (req, res) => {
    try {
      const validated = InvoiceSchema.parse(req.body);

      const invDate = new Date(validated.invoiceDate);
      const servDate = validated.serviceDate ? new Date(validated.serviceDate) : invDate;
      const termsDays = validated.paymentTermsDays || 14;
      const dDate = validated.dueDate ? new Date(validated.dueDate) : addDays(invDate, termsDays);

      // Calculations with decimal.js
      const calcResult = calculateInvoice(
        validated.items,
        validated.shippingCost,
        validated.shippingVatRate,
        validated.taxTreatment
      );

      // Generate invoice number if not explicitly specified
      let finalInvoiceNumber = validated.invoiceNumber;
      if (!finalInvoiceNumber || finalInvoiceNumber === 'AUTO') {
        finalInvoiceNumber = await generateNextInvoiceNumber(invDate);
      } else {
        // Record sequence update if matching standard pattern
        const match = finalInvoiceNumber.match(/^(\d{6})(\d{3})$/);
        if (match) {
          const dateCode = match[1];
          const seqNum = parseInt(match[2], 10);
          await prisma.invoiceSequence.upsert({
            where: { dateCode },
            update: { lastSequence: { increment: 1 } },
            create: { dateCode, lastSequence: seqNum },
          });
        }
      }

      // Check uniqueness
      const existing = await prisma.invoice.findUnique({
        where: { invoiceNumber: finalInvoiceNumber },
      });
      if (existing) {
        return res.status(400).json({
          success: false,
          error: `Rechnungsnummer ${finalInvoiceNumber} existiert bereits.`,
        });
      }

      const invoice = await prisma.invoice.create({
        data: {
          invoiceNumber: finalInvoiceNumber,
          invoiceDate: invDate,
          serviceDate: servDate,
          dueDate: dDate,
          paymentTermsDays: termsDays,
          customerReference: validated.customerReference || null,
          status: validated.status || 'Offen',
          
          customerId: validated.customerId,
          customerName: validated.customerName,
          customerAddress: validated.customerAddress,
          customerEmail: validated.customerEmail || null,
          customerVatId: validated.customerVatId || null,
          customerTaxNumber: validated.customerTaxNumber || null,

          currency: validated.currency || 'EUR',
          taxTreatment: validated.taxTreatment || 'STANDARD_19',
          taxNote: validated.taxNote || calcResult.taxNote || null,

          netAmount: new Decimal(calcResult.netAmount),
          vatAmount: new Decimal(calcResult.vatAmount),
          shippingCost: new Decimal(calcResult.shippingCost),
          shippingVatRate: new Decimal(validated.shippingVatRate || 19),
          otherCost: new Decimal(validated.otherCost || 0),
          grossAmount: new Decimal(calcResult.grossAmount),

          notes: validated.notes || null,
          paymentTermsText: validated.paymentTermsText || null,

          items: {
            create: calcResult.items.map((item) => ({
              position: item.position,
              productId: item.productId,
              description: item.description,
              quantity: new Decimal(item.quantity),
              unit: item.unit,
              unitPrice: new Decimal(item.unitPrice),
              vatRate: new Decimal(item.vatRate),
              lineTotalNet: new Decimal(item.lineTotalNet),
              lineTotalGross: new Decimal(item.lineTotalGross),
            })),
          },
        },
        include: {
          items: true,
          customer: true,
        },
      });

      res.status(201).json({ success: true, data: invoice });
    } catch (err: any) {
      console.error('Invoice create error:', err);
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // PUT update invoice
  router.put('/:id', async (req, res) => {
    try {
      const validated = InvoiceSchema.parse(req.body);

      const invDate = new Date(validated.invoiceDate);
      const servDate = validated.serviceDate ? new Date(validated.serviceDate) : invDate;
      const termsDays = validated.paymentTermsDays || 14;
      const dDate = validated.dueDate ? new Date(validated.dueDate) : addDays(invDate, termsDays);

      const calcResult = calculateInvoice(
        validated.items,
        validated.shippingCost,
        validated.shippingVatRate,
        validated.taxTreatment
      );

      // Delete existing items and recreate
      await prisma.invoiceItem.deleteMany({
        where: { invoiceId: req.params.id },
      });

      const invoice = await prisma.invoice.update({
        where: { id: req.params.id },
        data: {
          invoiceNumber: validated.invoiceNumber,
          invoiceDate: invDate,
          serviceDate: servDate,
          dueDate: dDate,
          paymentTermsDays: termsDays,
          customerReference: validated.customerReference || null,
          status: validated.status || 'Offen',
          
          customerId: validated.customerId,
          customerName: validated.customerName,
          customerAddress: validated.customerAddress,
          customerEmail: validated.customerEmail || null,
          customerVatId: validated.customerVatId || null,
          customerTaxNumber: validated.customerTaxNumber || null,

          currency: validated.currency || 'EUR',
          taxTreatment: validated.taxTreatment || 'STANDARD_19',
          taxNote: validated.taxNote || calcResult.taxNote || null,

          netAmount: new Decimal(calcResult.netAmount),
          vatAmount: new Decimal(calcResult.vatAmount),
          shippingCost: new Decimal(calcResult.shippingCost),
          shippingVatRate: new Decimal(validated.shippingVatRate || 19),
          otherCost: new Decimal(validated.otherCost || 0),
          grossAmount: new Decimal(calcResult.grossAmount),

          notes: validated.notes || null,
          paymentTermsText: validated.paymentTermsText || null,

          items: {
            create: calcResult.items.map((item) => ({
              position: item.position,
              productId: item.productId,
              description: item.description,
              quantity: new Decimal(item.quantity),
              unit: item.unit,
              unitPrice: new Decimal(item.unitPrice),
              vatRate: new Decimal(item.vatRate),
              lineTotalNet: new Decimal(item.lineTotalNet),
              lineTotalGross: new Decimal(item.lineTotalGross),
            })),
          },
        },
        include: {
          items: true,
          customer: true,
        },
      });

      res.json({ success: true, data: invoice });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // PATCH status update
  router.patch('/:id/status', async (req, res) => {
    try {
      const { status } = req.body;
      const validStatuses = ['Entwurf', 'Offen', 'Ueberfaellig', 'Bezahlt', 'Storniert'];
      
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ success: false, error: 'Ungültiger Status' });
      }

      const updateData: any = { status };
      if (status === 'Bezahlt') {
        updateData.isPaid = true;
        updateData.paidDate = new Date();
      } else if (status === 'Offen' || status === 'Entwurf') {
        updateData.isPaid = false;
        updateData.paidDate = null;
      }

      const invoice = await prisma.invoice.update({
        where: { id: req.params.id },
        data: updateData,
      });

      res.json({ success: true, data: invoice });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST record payment
  router.post('/:id/payments', async (req, res) => {
    try {
      const { amount, paymentMethod, reference, notes, paymentDate } = req.body;
      const invoice = await prisma.invoice.findUnique({
        where: { id: req.params.id },
      });

      if (!invoice) {
        return res.status(404).json({ success: false, error: 'Rechnung nicht gefunden' });
      }

      const payment = await prisma.payment.create({
        data: {
          invoiceId: invoice.id,
          amount: new Decimal(amount || invoice.grossAmount),
          paymentMethod: paymentMethod || 'Überweisung',
          reference: reference || null,
          notes: notes || null,
          paymentDate: paymentDate ? new Date(paymentDate) : new Date(),
        },
      });

      // Update invoice as paid
      await prisma.invoice.update({
        where: { id: invoice.id },
        data: {
          isPaid: true,
          status: 'Bezahlt',
          paidDate: payment.paymentDate,
          paidAmount: payment.amount,
          paymentMethod: payment.paymentMethod,
          paymentReference: payment.reference,
        },
      });

      res.status(201).json({ success: true, data: payment });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // DELETE invoice
  router.delete('/:id', async (req, res) => {
    try {
      await prisma.invoice.delete({
        where: { id: req.params.id },
      });

      res.json({ success: true, message: 'Rechnung gelöscht' });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  return router;
}
