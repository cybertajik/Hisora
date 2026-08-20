import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface PDFInvoiceData {
  invoiceNumber: string;
  invoiceDate: Date | string;
  serviceDate?: Date | string;
  dueDate: Date | string;
  customerNumber?: string;
  customerName: string;
  customerAddress: string;
  customerVatId?: string | null;
  customerReference?: string | null;
  status: string;
  taxTreatment: string;
  taxNote?: string | null;
  netAmount: number;
  vatAmount: number;
  shippingCost: number;
  shippingVatRate: number;
  grossAmount: number;
  paymentTermsDays: number;
  notes?: string | null;
  paymentTermsText?: string | null;
  items: Array<{
    position: number;
    description: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    vatRate: number;
    lineTotalNet: number;
  }>;
  company: {
    companyName: string;
    ownerName: string;
    street: string;
    houseNumber?: string;
    zip: string;
    city: string;
    country: string;
    phone: string;
    whatsapp?: string;
    email: string;
    website: string;
    taxNumber: string;
    vatId: string;
    bankName: string;
    iban: string;
    bic: string;
    logoUrl?: string;
  };
}

export function formatEuro(amount: number | undefined | null): string {
  if (amount === undefined || amount === null) return '0,00 €';
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
}

export function generateInvoicePDFBuffer(data: PDFInvoiceData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const pageMargin = 45;
      const pageWidth = 595.28;
      const pageHeight = 841.89;
      const contentWidth = pageWidth - pageMargin * 2;

      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 45, bottom: 85, left: 45, right: 45 },
        bufferPages: true,
        autoFirstPage: true,
        info: {
          Title: `Rechnung ${data.invoiceNumber}`,
          Author: data.company.companyName,
          Subject: `Rechnung Nr. ${data.invoiceNumber}`,
          Keywords: 'Rechnung, Hisora, Invoice, Faktura',
        },
      });

      const buffers: Buffer[] = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', (err) => reject(err));

      const invDate = typeof data.invoiceDate === 'string' ? new Date(data.invoiceDate) : data.invoiceDate;
      const dDate = typeof data.dueDate === 'string' ? new Date(data.dueDate) : data.dueDate;

      // DIN 5008 Folding marks (left margin on page 1)
      doc.save();
      doc.strokeColor('#cbd5e1').lineWidth(0.5);
      doc.moveTo(10, 246.6).lineTo(20, 246.6).stroke(); // Fold mark 1 (87mm)
      doc.moveTo(10, 420.9).lineTo(25, 420.9).stroke(); // Punch mark (148.5mm center)
      doc.moveTo(10, 595.3).lineTo(20, 595.3).stroke(); // Fold mark 2 (210mm)
      doc.restore();

      // --- 1. HEADER (Logo 1.5x bigger on right top; top-left company text removed) ---
      let logoDrawn = false;
      const logoCandidates = [
        path.resolve(process.cwd(), 'public/assets/logo.png'),
        path.resolve(process.cwd(), 'assets/logo.png'),
        path.resolve(process.cwd(), 'public/assets/logo.jpg'),
        path.resolve(process.cwd(), 'assets/logo.jpg'),
        path.resolve(process.cwd(), 'public/assets/logo.jpeg'),
        path.resolve(process.cwd(), 'assets/logo.jpeg'),
        path.resolve(__dirname, '../../public/assets/logo.png'),
        path.resolve(__dirname, '../../assets/logo.png'),
      ];

      const maxLogoWidth = 160;
      const maxLogoHeight = 75;
      for (const logoPath of logoCandidates) {
        if (fs.existsSync(logoPath)) {
          try {
            doc.image(logoPath, pageWidth - pageMargin - maxLogoWidth, 28, {
              fit: [maxLogoWidth, maxLogoHeight],
              align: 'right',
            });
            logoDrawn = true;
            break;
          } catch (e) {
            // ignore
          }
        }
      }

      if (!logoDrawn) {
        doc
          .font('Helvetica-Bold')
          .fontSize(22)
          .fillColor('#0284c7')
          .text(data.company.companyName.toUpperCase(), pageWidth - pageMargin - 200, 32, {
            width: 200,
            align: 'right',
          });
      }

      // --- 2. DIN 5008 RECIPIENT WINDOW (Address field) ---
      // Sender single line
      const senderLine = `${data.company.companyName} • ${data.company.street} • ${data.company.zip} ${data.company.city}`;
      doc
        .font('Helvetica')
        .fontSize(7.5)
        .fillColor('#64748b')
        .text(senderLine, pageMargin, 115);

      // Underline sender line
      doc
        .strokeColor('#e2e8f0')
        .lineWidth(0.5)
        .moveTo(pageMargin, 126)
        .lineTo(pageMargin + 250, 126)
        .stroke();

      // Recipient Address
      doc
        .font('Helvetica-Bold')
        .fontSize(10.5)
        .fillColor('#0f172a')
        .text(data.customerName, pageMargin, 134, { width: 250 });

      const cleanCustomerAddress = (data.customerAddress || '')
        .split('\n')
        .filter(
          (l) =>
            !l.toLowerCase().includes('ust-id') &&
            !l.toLowerCase().includes('steuernummer') &&
            !l.toLowerCase().includes('steuer-nr')
        )
        .join('\n');

      doc
        .font('Helvetica')
        .fontSize(10)
        .fillColor('#334155')
        .text(cleanCustomerAddress, pageMargin, doc.y + 2, { width: 250 });

      // --- 3. METADATA BLOCK (Right side: Datum, Fälligkeitsdatum, optional Referenz) ---
      const metaX = pageWidth - pageMargin - 190;
      let metaY = 130;

      const metaRow = (label: string, value: string, isBold = false) => {
        doc.font('Helvetica').fontSize(9.5).fillColor('#64748b').text(label, metaX, metaY, { width: 95 });
        doc
          .font(isBold ? 'Helvetica-Bold' : 'Helvetica')
          .fontSize(9.5)
          .fillColor('#0f172a')
          .text(value, metaX + 95, metaY, { width: 95, align: 'right' });
        metaY += 15;
      };

      metaRow('Rechnungs-Nr.:', data.invoiceNumber, true);
      metaRow('Rechnungsdatum:', format(invDate, 'dd.MM.yyyy'));
      metaRow('Fälligkeitsdatum:', format(dDate, 'dd.MM.yyyy'));
      if (data.customerReference) {
        metaRow('Ihre Referenz:', data.customerReference);
      }

      // --- 4. TITLE (14pt - exactly 4pt bigger than the 10pt table) ---
      const titleY = Math.max(doc.y + 25, metaY + 15, 225);
      doc
        .font('Helvetica-Bold')
        .fontSize(14)
        .fillColor('#0f172a')
        .text(`RECHNUNG Nr. ${data.invoiceNumber}`, pageMargin, titleY);

      doc
        .font('Helvetica')
        .fontSize(10)
        .fillColor('#64748b')
        .text(`Vielen Dank für Ihren Auftrag. Wir berechnen Ihnen die folgenden Positionen:`, pageMargin, titleY + 20);

      // --- 5. ITEMS TABLE (10pt font size, wide Gesamt column for large numbers) ---
      const tableTop = titleY + 42;
      let curY = tableTop;

      // Table Header Background
      doc
        .rect(pageMargin, curY, contentWidth, 24)
        .fill('#f1f5f9');

      // Table Header Text (10pt bold)
      doc.font('Helvetica-Bold').fontSize(10).fillColor('#334155');
      doc.text('Pos.', pageMargin + 6, curY + 6, { width: 24 });
      doc.text('Bezeichnung', pageMargin + 32, curY + 6, { width: 185 });
      doc.text('Menge', pageMargin + 220, curY + 6, { width: 45, align: 'right' });
      doc.text('Einheit', pageMargin + 270, curY + 6, { width: 38 });
      doc.text('Einzelpreis', pageMargin + 310, curY + 6, { width: 65, align: 'right' });
      doc.text('USt.', pageMargin + 380, curY + 6, { width: 30, align: 'center' });
      doc.text('Gesamt', pageMargin + 415, curY + 6, { width: contentWidth - 415, align: 'right' });

      curY += 28;

      // Table Rows (10pt text)
      doc.font('Helvetica').fontSize(10).fillColor('#0f172a');

      data.items.forEach((item, index) => {
        const rowHeight = 22;

        // Alternate row background
        if (index % 2 === 1) {
          doc.rect(pageMargin, curY - 2, contentWidth, rowHeight).fill('#f8fafc');
        }

        doc.fillColor('#0f172a');
        doc.text(String(item.position || index + 1), pageMargin + 6, curY + 4, { width: 24 });
        doc.text(item.description, pageMargin + 32, curY + 4, { width: 185 });
        doc.text(String(item.quantity), pageMargin + 220, curY + 4, { width: 45, align: 'right' });
        doc.text(item.unit || 'Stück', pageMargin + 270, curY + 4, { width: 38 });
        doc.text(formatEuro(item.unitPrice), pageMargin + 310, curY + 4, { width: 65, align: 'right' });
        doc.text(`${item.vatRate}%`, pageMargin + 380, curY + 4, { width: 30, align: 'center' });
        doc.text(formatEuro(item.lineTotalNet), pageMargin + 415, curY + 4, { width: contentWidth - 415, align: 'right' });

        // Row bottom border
        doc.strokeColor('#f1f5f9').lineWidth(0.5).moveTo(pageMargin, curY + 20).lineTo(pageMargin + contentWidth, curY + 20).stroke();

        curY += rowHeight;
      });

      // --- 6. SUMMARY / TOTALS BOX MERGED TO THE RIGHT (10pt, wide for large amounts) ---
      curY += 12;
      const sumBoxWidth = 320;
      const sumBoxX = pageWidth - pageMargin - sumBoxWidth;

      const sumRow = (label: string, value: string, isTotal = false) => {
        if (isTotal) {
          doc.rect(sumBoxX, curY, sumBoxWidth, 26).fill('#e0f2fe');
          doc.font('Helvetica-Bold').fontSize(11.5).fillColor('#0369a1');
          doc.text(label, sumBoxX + 10, curY + 6, { width: sumBoxWidth - 125, align: 'right' });
          doc.text(value, sumBoxX + sumBoxWidth - 110, curY + 6, { width: 100, align: 'right' });
          curY += 30;
        } else {
          doc.font('Helvetica').fontSize(10).fillColor('#64748b');
          doc.text(label, sumBoxX, curY, { width: sumBoxWidth - 105, align: 'right' });
          doc.font('Helvetica-Bold').fontSize(10).fillColor('#0f172a');
          doc.text(value, sumBoxX + sumBoxWidth - 100, curY, { width: 95, align: 'right' });
          curY += 16;
        }
      };

      sumRow('Zwischensumme (Netto):', formatEuro(data.netAmount));

      if (data.shippingCost > 0) {
        sumRow(`Versandkosten (${data.shippingVatRate}% USt):`, formatEuro(data.shippingCost));
      }

      // Group VAT values by VAT rate (19%, 7%, etc.) to show separately merged to right
      const vatMap: { [rate: number]: { net: number; vat: number } } = {};
      data.items.forEach((item) => {
        const rate = item.vatRate;
        const itemNet = Number(item.lineTotalNet);
        const itemVat = Number((itemNet * (rate / 100)).toFixed(2));
        if (!vatMap[rate]) {
          vatMap[rate] = { net: 0, vat: 0 };
        }
        vatMap[rate].net += itemNet;
        vatMap[rate].vat += itemVat;
      });

      if (data.shippingCost > 0) {
        const sRate = data.shippingVatRate;
        const sNet = Number(data.shippingCost);
        const sVat = Number((sNet * (sRate / 100)).toFixed(2));
        if (!vatMap[sRate]) {
          vatMap[sRate] = { net: 0, vat: 0 };
        }
        vatMap[sRate].net += sNet;
        vatMap[sRate].vat += sVat;
      }

      const activeRates = Object.keys(vatMap)
        .map(Number)
        .sort((a, b) => b - a);

      if (activeRates.length > 0) {
        activeRates.forEach((rate) => {
          const g = vatMap[rate];
          if (rate === 0) {
            sumRow('Umsatzsteuer (0%):', '0,00 €');
          } else {
            sumRow(`zzgl. ${rate}% USt (auf ${formatEuro(g.net)}):`, formatEuro(g.vat));
          }
        });
      } else if (data.vatAmount > 0) {
        sumRow('Umsatzsteuer:', formatEuro(data.vatAmount));
      } else {
        sumRow('Umsatzsteuer (0%):', '0,00 €');
      }

      curY += 4;
      sumRow('Gesamtbetrag (Brutto):', formatEuro(data.grossAmount), true);

      // --- 7. TAX NOTES & PAYMENT INSTRUCTIONS (10pt) ---
      curY += 15;

      if (data.taxNote) {
        doc.font('Helvetica-Oblique').fontSize(9.5).fillColor('#64748b').text(data.taxNote, pageMargin, curY, { width: 330 });
        curY += 18;
      }

      const paymentText =
        data.paymentTermsText ||
        `Bitte überweisen Sie den Rechnungsbetrag von ${formatEuro(data.grossAmount)} bis zum ${format(dDate, 'dd.MM.yyyy')} unter Angabe der Rechnungsnummer ${data.invoiceNumber} auf unser Konto.`;

      doc.font('Helvetica-Bold').fontSize(10).fillColor('#0f172a').text('Zahlungshinweis:', pageMargin, curY);
      doc.font('Helvetica').fontSize(10).fillColor('#334155').text(paymentText, pageMargin, curY + 14, { width: 330 });

      if (data.notes) {
        doc.font('Helvetica').fontSize(9.5).fillColor('#64748b').text(data.notes, pageMargin, doc.y + 8, { width: 330 });
      }

      // --- 8. MULTI-PAGE HEADERS (Page 2 onwards) & FOOTERS (Locked on Every Page) ---
      const pageRange = doc.bufferedPageRange();
      const totalPages = pageRange.count;

      for (let i = 0; i < totalPages; i++) {
        doc.switchToPage(i);
        doc.save();
        doc.page.margins.bottom = 0;

        // Page 2 onwards: Header in one line: "RECHNUNG Nr. ... | <firm name> | Datum: ... | Fälligkeitsdatum: ..."
        if (i > 0) {
          const headerY = 28;
          doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#0f172a');
          const headerText = `RECHNUNG Nr. ${data.invoiceNumber}  •  ${data.company.companyName}  •  Datum: ${format(invDate, 'dd.MM.yyyy')}  •  Fälligkeitsdatum: ${format(dDate, 'dd.MM.yyyy')}`;
          doc.text(headerText, pageMargin, headerY, { width: contentWidth, align: 'center', lineBreak: false });
          doc.strokeColor('#cbd5e1').lineWidth(0.5).moveTo(pageMargin, headerY + 14).lineTo(pageWidth - pageMargin, headerY + 14).stroke();
        }

        // Footer on every page: Left aligned, Center aligned, Right aligned
        const footerY = pageHeight - 65;
        const col1Width = 145;
        const col2Width = 215;
        const col3Width = 145;
        const col1X = pageMargin;
        const col2X = pageMargin + col1Width;
        const col3X = pageWidth - pageMargin - col3Width;

        doc.strokeColor('#cbd5e1').lineWidth(0.5).moveTo(pageMargin, footerY - 8).lineTo(pageWidth - pageMargin, footerY - 8).stroke();

        // Col 1 (Left aligned): Company & Owner & Address
        doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#0f172a').text(data.company.companyName, col1X, footerY, { width: col1Width, align: 'left', lineBreak: false });
        doc.font('Helvetica').fontSize(6.8).fillColor('#64748b').text(`Inhaber: ${data.company.ownerName}`, col1X, footerY + 10, { width: col1Width, align: 'left', lineBreak: false });
        doc.text(`${data.company.street}`, col1X, footerY + 19, { width: col1Width, align: 'left', lineBreak: false });
        doc.text(`${data.company.zip} ${data.company.city}`, col1X, footerY + 28, { width: col1Width, align: 'left', lineBreak: false });

        // Col 2 (Center aligned): Contact & Tax
        doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#0f172a').text('Kontakt & Steuern', col2X, footerY, { width: col2Width, align: 'center', lineBreak: false });

        const phoneEmail = [
          data.company.phone ? `Tel: ${data.company.phone}` : '',
          data.company.email ? `E-Mail: ${data.company.email}` : '',
        ].filter(Boolean).join(' • ');

        const taxLine = [
          data.company.taxNumber ? `St.-Nr: ${data.company.taxNumber}` : '',
          data.company.vatId ? `USt-ID: ${data.company.vatId}` : '',
        ].filter(Boolean).join(' • ');

        doc.font('Helvetica').fontSize(6.8).fillColor('#64748b').text(phoneEmail, col2X, footerY + 10, { width: col2Width, align: 'center', lineBreak: false });
        if (data.company.website) {
          doc.text(`Web: ${data.company.website}`, col2X, footerY + 19, { width: col2Width, align: 'center', lineBreak: false });
          doc.text(taxLine, col2X, footerY + 28, { width: col2Width, align: 'center', lineBreak: false });
        } else {
          doc.text(taxLine, col2X, footerY + 19, { width: col2Width, align: 'center', lineBreak: false });
        }

        // Col 3 (Right aligned): Bank Details
        doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#0f172a').text('Bankverbindung', col3X, footerY, { width: col3Width, align: 'right', lineBreak: false });
        doc.font('Helvetica').fontSize(6.8).fillColor('#64748b').text(`Bank: ${data.company.bankName}`, col3X, footerY + 10, { width: col3Width, align: 'right', lineBreak: false });
        doc.text(`IBAN: ${data.company.iban}`, col3X, footerY + 19, { width: col3Width, align: 'right', lineBreak: false });
        doc.text(`BIC: ${data.company.bic}`, col3X, footerY + 28, { width: col3Width, align: 'right', lineBreak: false });

        // Page Numbering: always shows "Seite 1 von X"
        doc.font('Helvetica').fontSize(7).fillColor('#94a3b8').text(`Seite ${i + 1} von ${totalPages}`, pageMargin, footerY + 38, {
          width: contentWidth,
          align: 'center',
          lineBreak: false,
        });

        doc.restore();
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
