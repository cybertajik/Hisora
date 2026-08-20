import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import Decimal from 'decimal.js';
import { CompanySettingsSchema } from '../validation/schemas.js';

export function createSettingsRouter(prisma: PrismaClient) {
  const router = Router();

  // GET company settings
  router.get('/', async (_req, res) => {
    try {
      let settings = await prisma.companySettings.findUnique({
        where: { id: 'default' },
      });

      if (!settings) {
        settings = await prisma.companySettings.create({
          data: {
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
      }

      res.json({ success: true, data: settings });
    } catch (err: any) {
      console.error('Settings fetch error:', err);
      res.status(500).json({ success: false, error: 'Fehler beim Laden der Einstellungen' });
    }
  });

  // PUT update company settings
  router.put('/', async (req, res) => {
    try {
      const validated = CompanySettingsSchema.parse(req.body);
      const isConfigured = validated.isConfigured !== undefined ? validated.isConfigured : Boolean(validated.companyName && validated.companyName.trim().length > 0);

      const settings = await prisma.companySettings.upsert({
        where: { id: 'default' },
        update: {
          companyName: validated.companyName,
          ownerName: validated.ownerName,
          street: validated.street,
          houseNumber: validated.houseNumber || '',
          zip: validated.zip,
          city: validated.city,
          country: validated.country,
          phone: validated.phone,
          whatsapp: validated.whatsapp,
          email: validated.email,
          website: validated.website,
          taxNumber: validated.taxNumber,
          vatId: validated.vatId,
          bankName: validated.bankName,
          iban: validated.iban,
          bic: validated.bic,
          defaultPaymentTermsDays: validated.defaultPaymentTermsDays,
          defaultNotes: validated.defaultNotes || null,
          defaultPaymentTermsText: validated.defaultPaymentTermsText || null,
          defaultVatRate: new Decimal(validated.defaultVatRate),
          invoicePrefix: validated.invoicePrefix || '',
          logoUrl: validated.logoUrl || '',
          isConfigured,
        },
        create: {
          id: 'default',
          companyName: validated.companyName,
          ownerName: validated.ownerName,
          street: validated.street,
          houseNumber: validated.houseNumber || '',
          zip: validated.zip,
          city: validated.city,
          country: validated.country,
          phone: validated.phone,
          whatsapp: validated.whatsapp,
          email: validated.email,
          website: validated.website,
          taxNumber: validated.taxNumber,
          vatId: validated.vatId,
          bankName: validated.bankName,
          iban: validated.iban,
          bic: validated.bic,
          defaultPaymentTermsDays: validated.defaultPaymentTermsDays,
          defaultNotes: validated.defaultNotes || null,
          defaultPaymentTermsText: validated.defaultPaymentTermsText || null,
          defaultVatRate: new Decimal(validated.defaultVatRate),
          invoicePrefix: validated.invoicePrefix || '',
          logoUrl: validated.logoUrl || '',
          isConfigured,
        },
      });

      res.json({ success: true, data: settings });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // POST upload company logo
  router.post('/logo', async (req, res) => {
    try {
      const { imageBase64, filename } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ success: false, error: 'Keine Bilddaten übermittelt' });
      }

      const fs = await import('fs');
      const path = await import('path');

      // Extract base64 data and mime type
      let mimeType = 'image/png';
      let base64Data = imageBase64;
      const matches = imageBase64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        mimeType = matches[1];
        base64Data = matches[2];
      }

      const buffer = Buffer.from(base64Data, 'base64');

      // Server-side file size validation (max 5 MB)
      if (buffer.length > 5 * 1024 * 1024) {
        return res.status(400).json({ success: false, error: 'Datei zu groß (max. 5 MB)' });
      }

      // Validate image magic bytes
      const isPng = buffer.length >= 4 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47;
      const isJpeg = buffer.length >= 2 && buffer[0] === 0xFF && buffer[1] === 0xD8;
      if (!isPng && !isJpeg) {
        return res.status(400).json({ success: false, error: 'Ungültiges Bildformat. Nur PNG und JPEG erlaubt.' });
      }

      const ext = isJpeg ? 'jpg' : 'png';
      const logoFileName = `logo.${ext}`;

      const assetsDir = path.resolve(process.cwd(), 'assets');
      const publicAssetsDir = path.resolve(process.cwd(), 'public/assets');

      if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });
      if (!fs.existsSync(publicAssetsDir)) fs.mkdirSync(publicAssetsDir, { recursive: true });

      // Save to assets/ and public/assets/
      fs.writeFileSync(path.join(assetsDir, logoFileName), buffer);
      fs.writeFileSync(path.join(publicAssetsDir, logoFileName), buffer);

      // Clean up the other format to avoid conflicts
      const altFileName = isJpeg ? 'logo.png' : 'logo.jpg';
      try {
        if (fs.existsSync(path.join(assetsDir, altFileName))) fs.unlinkSync(path.join(assetsDir, altFileName));
        if (fs.existsSync(path.join(publicAssetsDir, altFileName))) fs.unlinkSync(path.join(publicAssetsDir, altFileName));
      } catch (_) {}

      const logoUrl = `/assets/${logoFileName}?v=${Date.now()}`;

      const settings = await prisma.companySettings.update({
        where: { id: 'default' },
        data: { logoUrl, isConfigured: true },
      });

      res.json({ success: true, data: settings, logoUrl });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message || 'Fehler beim Speichern des Logos' });
    }
  });

  return router;
}
