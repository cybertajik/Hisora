import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import Decimal from 'decimal.js';
import fs from 'fs';
import path from 'path';

export function createBackupRouter(prisma: PrismaClient) {
  const router = Router();

  // Export full JSON database
  router.get('/export', async (_req, res) => {
    try {
      const [settings, customers, products, invoices, sequences] = await Promise.all([
        prisma.companySettings.findUnique({ where: { id: 'default' } }),
        prisma.customer.findMany({ include: { invoices: false } }),
        prisma.product.findMany(),
        prisma.invoice.findMany({
          include: {
            items: true,
            payments: true,
          },
        }),
        prisma.invoiceSequence.findMany(),
      ]);

      const backupData = {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        settings,
        customers,
        products,
        invoices,
        sequences,
      };

      const jsonString = JSON.stringify(backupData, null, 2);
      const filename = `hisora_backup_${new Date().toISOString().slice(0, 10)}.json`;

      // Save copy to backups/ directory
      try {
        const backupsDir = path.resolve(process.cwd(), 'backups');
        if (!fs.existsSync(backupsDir)) {
          fs.mkdirSync(backupsDir, { recursive: true });
        }
        fs.writeFileSync(path.join(backupsDir, filename), jsonString, 'utf-8');
      } catch (saveErr) {
        console.warn('Could not save to backups directory:', saveErr);
      }

      res.setHeader('Content-Type', 'application/json');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${filename}"`
      );
      res.send(jsonString);
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Import / Restore JSON database
  router.post('/import', async (req, res) => {
    try {
      const data = req.body;
      if (!data || !data.version) {
        return res.status(400).json({ success: false, error: 'Ungültige Sicherungsdatei' });
      }

      // Restore Settings
      if (data.settings) {
        const { id, createdAt, updatedAt, ...settingData } = data.settings;
        await prisma.companySettings.upsert({
          where: { id: 'default' },
          update: {
            ...settingData,
            defaultVatRate: new Decimal(settingData.defaultVatRate || 19),
          },
          create: {
            id: 'default',
            ...settingData,
            defaultVatRate: new Decimal(settingData.defaultVatRate || 19),
          },
        });
      }

      // Restore Customers
      if (Array.isArray(data.customers)) {
        for (const cust of data.customers) {
          const { id, createdAt, updatedAt, invoices, _count, ...custData } = cust;
          await prisma.customer.upsert({
            where: { customerNumber: cust.customerNumber },
            update: custData,
            create: {
              id: cust.id,
              ...custData,
            },
          });
        }
      }

      // Restore Products
      if (Array.isArray(data.products)) {
        for (const prod of data.products) {
          const { id, createdAt, updatedAt, invoiceItems, ...prodData } = prod;
          if (prod.sku) {
            await prisma.product.upsert({
              where: { sku: prod.sku },
              update: {
                ...prodData,
                defaultPrice: new Decimal(prodData.defaultPrice || 0),
                defaultVatRate: new Decimal(prodData.defaultVatRate || 19),
              },
              create: {
                id: prod.id,
                ...prodData,
                defaultPrice: new Decimal(prodData.defaultPrice || 0),
                defaultVatRate: new Decimal(prodData.defaultVatRate || 19),
              },
            });
          }
        }
      }

      // Restore Invoices
      if (Array.isArray(data.invoices)) {
        for (const inv of data.invoices) {
          const { id, createdAt, updatedAt, items, payments, customer, ...invData } = inv;

          const existing = await prisma.invoice.findUnique({
            where: { invoiceNumber: inv.invoiceNumber },
          });

          if (existing) {
            await prisma.invoiceItem.deleteMany({ where: { invoiceId: existing.id } });
            await prisma.payment.deleteMany({ where: { invoiceId: existing.id } });
            await prisma.invoice.delete({ where: { id: existing.id } });
          }

          await prisma.invoice.create({
            data: {
              id: inv.id,
              ...invData,
              invoiceDate: new Date(invData.invoiceDate),
              serviceDate: new Date(invData.serviceDate || invData.invoiceDate),
              dueDate: new Date(invData.dueDate),
              paidDate: invData.paidDate ? new Date(invData.paidDate) : null,
              netAmount: new Decimal(invData.netAmount),
              vatAmount: new Decimal(invData.vatAmount),
              shippingCost: new Decimal(invData.shippingCost || 0),
              shippingVatRate: new Decimal(invData.shippingVatRate || 19),
              otherCost: new Decimal(invData.otherCost || 0),
              grossAmount: new Decimal(invData.grossAmount),
              paidAmount: invData.paidAmount ? new Decimal(invData.paidAmount) : null,
              items: {
                create: (items || []).map((it: any) => ({
                  position: it.position,
                  productId: it.productId || null,
                  description: it.description,
                  quantity: new Decimal(it.quantity),
                  unit: it.unit,
                  unitPrice: new Decimal(it.unitPrice),
                  vatRate: new Decimal(it.vatRate),
                  lineTotalNet: new Decimal(it.lineTotalNet),
                  lineTotalGross: new Decimal(it.lineTotalGross),
                })),
              },
            },
          });
        }
      }

      // Restore Sequences
      if (Array.isArray(data.sequences)) {
        for (const seq of data.sequences) {
          await prisma.invoiceSequence.upsert({
            where: { dateCode: seq.dateCode },
            update: { lastSequence: seq.lastSequence },
            create: { dateCode: seq.dateCode, lastSequence: seq.lastSequence },
          });
        }
      }

      res.json({ success: true, message: 'Daten erfolgreich wiederhergestellt' });
    } catch (err: any) {
      console.error('Import error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  return router;
}
