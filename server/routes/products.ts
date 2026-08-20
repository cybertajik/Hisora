import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import Decimal from 'decimal.js';
import { ProductSchema } from '../validation/schemas.js';

export function createProductRouter(prisma: PrismaClient) {
  const router = Router();

  // GET all products
  router.get('/', async (req, res) => {
    try {
      const { search } = req.query;

      let whereClause: any = {};
      if (search && typeof search === 'string') {
        const query = search.trim();
        whereClause.OR = [
          { sku: { contains: query } },
          { description: { contains: query } },
        ];
      }

      const products = await prisma.product.findMany({
        where: whereClause,
        orderBy: { description: 'asc' },
      });

      res.json({ success: true, data: products });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // GET single product
  router.get('/:id', async (req, res) => {
    try {
      const product = await prisma.product.findUnique({
        where: { id: req.params.id },
      });

      if (!product) {
        return res.status(404).json({ success: false, error: 'Produkt nicht gefunden' });
      }

      res.json({ success: true, data: product });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST create product
  router.post('/', async (req, res) => {
    try {
      const validated = ProductSchema.parse(req.body);

      if (validated.sku) {
        const existing = await prisma.product.findUnique({
          where: { sku: validated.sku },
        });
        if (existing) {
          return res.status(400).json({ success: false, error: 'Artikelnummer (SKU) existiert bereits' });
        }
      }

      const product = await prisma.product.create({
        data: {
          sku: validated.sku || null,
          description: validated.description,
          defaultPrice: new Decimal(validated.defaultPrice),
          defaultVatRate: new Decimal(validated.defaultVatRate),
          defaultUnit: validated.defaultUnit,
          notes: validated.notes || null,
        },
      });

      res.status(201).json({ success: true, data: product });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // PUT update product
  router.put('/:id', async (req, res) => {
    try {
      const validated = ProductSchema.parse(req.body);

      const product = await prisma.product.update({
        where: { id: req.params.id },
        data: {
          sku: validated.sku || null,
          description: validated.description,
          defaultPrice: new Decimal(validated.defaultPrice),
          defaultVatRate: new Decimal(validated.defaultVatRate),
          defaultUnit: validated.defaultUnit,
          notes: validated.notes || null,
        },
      });

      res.json({ success: true, data: product });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // DELETE product
  router.delete('/:id', async (req, res) => {
    try {
      await prisma.product.delete({
        where: { id: req.params.id },
      });

      res.json({ success: true, message: 'Produkt gelöscht' });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  return router;
}
