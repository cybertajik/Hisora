import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { CustomerSchema } from '../validation/schemas.js';

export function createCustomerRouter(prisma: PrismaClient) {
  const router = Router();

  // GET all customers / search
  router.get('/', async (req, res) => {
    try {
      const { search, archived } = req.query;
      const isArchived = archived === 'true';

      let whereClause: any = {
        archived: isArchived,
      };

      if (search && typeof search === 'string') {
        const query = search.trim();
        whereClause.OR = [
          { companyName: { contains: query } },
          { firstName: { contains: query } },
          { lastName: { contains: query } },
          { customerNumber: { contains: query } },
          { city: { contains: query } },
          { email: { contains: query } },
        ];
      }

      const customers = await prisma.customer.findMany({
        where: whereClause,
        orderBy: { customerNumber: 'asc' },
        include: {
          _count: {
            select: { invoices: true },
          },
        },
      });

      res.json({ success: true, data: customers });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // GET next customer number
  router.get('/next-number', async (_req, res) => {
    try {
      const count = await prisma.customer.count();
      const nextNum = `KD-${1001 + count}`;
      res.json({ success: true, nextNumber: nextNum });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // GET single customer
  router.get('/:id', async (req, res) => {
    try {
      const customer = await prisma.customer.findUnique({
        where: { id: req.params.id },
        include: {
          invoices: {
            orderBy: { invoiceDate: 'desc' },
          },
        },
      });

      if (!customer) {
        return res.status(404).json({ success: false, error: 'Kunde nicht gefunden' });
      }

      res.json({ success: true, data: customer });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST create customer
  router.post('/', async (req, res) => {
    try {
      const validated = CustomerSchema.parse(req.body);

      // Check for duplicate customer number
      const existing = await prisma.customer.findUnique({
        where: { customerNumber: validated.customerNumber },
      });
      if (existing) {
        return res.status(400).json({ success: false, error: 'Kundennummer existiert bereits' });
      }

      const customer = await prisma.customer.create({
        data: {
          customerNumber: validated.customerNumber,
          companyName: validated.companyName || null,
          firstName: validated.firstName || null,
          lastName: validated.lastName || null,
          street: validated.street,
          houseNumber: validated.houseNumber || '',
          zip: validated.zip,
          city: validated.city,
          country: validated.country || 'Deutschland',
          email: validated.email || null,
          phone: validated.phone || null,
          vatId: validated.vatId || null,
          taxNumber: validated.taxNumber || null,
          notes: validated.notes || null,
          customerType: validated.customerType || 'Unternehmen',
          archived: validated.archived || false,
        },
      });

      res.status(201).json({ success: true, data: customer });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // PUT update customer
  router.put('/:id', async (req, res) => {
    try {
      const validated = CustomerSchema.parse(req.body);

      const customer = await prisma.customer.update({
        where: { id: req.params.id },
        data: {
          customerNumber: validated.customerNumber,
          companyName: validated.companyName || null,
          firstName: validated.firstName || null,
          lastName: validated.lastName || null,
          street: validated.street,
          houseNumber: validated.houseNumber || '',
          zip: validated.zip,
          city: validated.city,
          country: validated.country || 'Deutschland',
          email: validated.email || null,
          phone: validated.phone || null,
          vatId: validated.vatId || null,
          taxNumber: validated.taxNumber || null,
          notes: validated.notes || null,
          customerType: validated.customerType,
          archived: validated.archived,
        },
      });

      res.json({ success: true, data: customer });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // DELETE customer
  router.delete('/:id', async (req, res) => {
    try {
      // Check if invoices exist
      const invoiceCount = await prisma.invoice.count({
        where: { customerId: req.params.id },
      });

      if (invoiceCount > 0) {
        // Soft delete / archive
        const customer = await prisma.customer.update({
          where: { id: req.params.id },
          data: { archived: true },
        });
        return res.json({
          success: true,
          message: 'Kunde wurde archiviert, da Rechnungen verknüpft sind.',
          data: customer,
        });
      }

      await prisma.customer.delete({
        where: { id: req.params.id },
      });

      res.json({ success: true, message: 'Kunde erfolgreich gelöscht' });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  return router;
}
