import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { generateDatevCsv, generateAgendaCsv, generateStandardCsv, InvoiceForExport } from '../services/datev-generator.js';

export function createExportRouter(prisma: PrismaClient) {
  const router = Router();

  router.get('/datev', async (req, res) => {
    try {
      const { fromDate, toDate, status, customerId, format: exportFormat } = req.query;

      let whereClause: any = {};
      if (status && typeof status === 'string' && status !== 'ALL') {
        whereClause.status = status;
      }

      if (customerId && typeof customerId === 'string' && customerId !== 'ALL') {
        whereClause.customerId = customerId;
      }

      if (fromDate || toDate) {
        whereClause.invoiceDate = {};
        if (fromDate) whereClause.invoiceDate.gte = new Date(fromDate as string);
        if (toDate) whereClause.invoiceDate.lte = new Date(toDate as string);
      }

      const invoices = await prisma.invoice.findMany({
        where: whereClause,
        orderBy: { invoiceDate: 'asc' },
        include: {
          customer: {
            select: { customerNumber: true },
          },
        },
      });

      const exportData: InvoiceForExport[] = invoices.map((inv) => ({
        invoiceNumber: inv.invoiceNumber,
        invoiceDate: inv.invoiceDate,
        dueDate: inv.dueDate,
        grossAmount: Number(inv.grossAmount),
        netAmount: Number(inv.netAmount),
        vatAmount: Number(inv.vatAmount),
        taxTreatment: inv.taxTreatment,
        status: inv.status,
        customerName: inv.customerName,
        customerNumber: inv.customer?.customerNumber,
      }));

      const dateStr = new Date().toISOString().slice(0, 10);
      let csvContent = '';
      let filename = '';

      if (exportFormat === 'agenda') {
        csvContent = generateAgendaCsv(exportData);
        filename = `Agenda_Export_${dateStr}.csv`;
      } else if (exportFormat === 'csv') {
        csvContent = generateStandardCsv(exportData);
        filename = `Rechnungen_Export_${dateStr}.csv`;
      } else {
        // Default: DATEV SKR03
        csvContent = generateDatevCsv(exportData);
        filename = `DATEV_SKR03_${dateStr}.csv`;
      }

      // Add UTF-8 BOM so Excel opens German umlauts and commas correctly
      const bom = '\uFEFF';
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${filename}"`
      );
      res.send(bom + csvContent);
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  return router;
}
