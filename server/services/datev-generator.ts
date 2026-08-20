import { format } from 'date-fns';

export interface InvoiceForExport {
  invoiceNumber: string;
  invoiceDate: Date | string;
  dueDate?: Date | string;
  grossAmount: number;
  netAmount: number;
  vatAmount: number;
  taxTreatment: string;
  status: string;
  customerName: string;
  customerNumber?: string | null;
}

export function generateDatevCsv(invoices: InvoiceForExport[]): string {
  // DATEV SKR03 standard format header
  // Umsatztrennung: 1400 (Forderungen aus LuL), 8400 (Erlöse 19%), 8300 (Erlöse 7%), 8120 (Steuerfreie Erlöse / § 13b)
  const header = [
    'Umsatz (ohne Soll/Haben-Kz)',
    'Soll/Haben-Kennzeichen',
    'WKZ',
    'Konto',
    'Gegenkonto',
    'BU-Schlüssel',
    'Belegdatum',
    'Belegfeld 1',
    'Buchungstext',
    'USt-Schlüssel',
  ].join(';');

  const rows = invoices.map((inv) => {
    const invDate = typeof inv.invoiceDate === 'string' ? new Date(inv.invoiceDate) : inv.invoiceDate;
    const dateFormatted = format(invDate, 'ddMM'); // DATEV expects DDMM
    const amountStr = inv.grossAmount.toFixed(2).replace('.', ','); // German decimal comma

    let revenueAccount = '8400'; // SKR03 Erlöse 19%
    let buKey = '';

    switch (inv.taxTreatment) {
      case 'REDUCED_7':
        revenueAccount = '8300';
        break;
      case 'STEUERFREI':
      case 'ZERO_0':
        revenueAccount = '8120';
        break;
      case 'REVERSE_CHARGE':
        revenueAccount = '8337';
        buKey = '40';
        break;
      case 'INNERGEMEINSCHAFTLICH':
        revenueAccount = '8125';
        break;
      case 'EXPORT_DRITTLAND':
        revenueAccount = '8120';
        break;
      default:
        revenueAccount = '8400';
    }

    const customerDebitAccount = '1400'; // SKR03 Forderungen
    const cleanCustomer = (inv.customerName || '').replace(/[\n\r;]/g, ' ').trim();
    const text = `Rechnung ${inv.invoiceNumber} - ${cleanCustomer}`;

    return [
      amountStr,
      'S', // Soll
      'EUR',
      customerDebitAccount, // Konto (Forderungen LuL)
      revenueAccount,       // Gegenkonto (Erlöskonto)
      buKey,
      dateFormatted,
      inv.invoiceNumber,
      `"${text.slice(0, 60)}"`,
      '',
    ].join(';');
  });

  return [header, ...rows].join('\r\n');
}

export function generateAgendaCsv(invoices: InvoiceForExport[]): string {
  // Agenda Finanzbuchhaltung ASCII Import format
  const header = [
    'Belegdatum',
    'Belegnummer',
    'Sollkonto',
    'Habenkonto',
    'Umsatz',
    'Buchungstext',
    'Steuerschluessel',
    'Kundennummer',
  ].join(';');

  const rows = invoices.map((inv) => {
    const invDate = typeof inv.invoiceDate === 'string' ? new Date(inv.invoiceDate) : inv.invoiceDate;
    const dateFormatted = format(invDate, 'dd.MM.yyyy');
    const amountStr = inv.grossAmount.toFixed(2).replace('.', ',');

    let revenueAccount = '8400';
    let taxKey = '19';

    if (inv.taxTreatment === 'REDUCED_7') {
      revenueAccount = '8300';
      taxKey = '7';
    } else if (inv.taxTreatment === 'STEUERFREI' || inv.taxTreatment === 'ZERO_0') {
      revenueAccount = '8120';
      taxKey = '0';
    }

    const cleanCustomer = (inv.customerName || '').replace(/[\n\r;]/g, ' ').trim();
    const text = `Rechnung ${inv.invoiceNumber} ${cleanCustomer}`;

    return [
      dateFormatted,
      inv.invoiceNumber,
      '1400',
      revenueAccount,
      amountStr,
      `"${text.slice(0, 60)}"`,
      taxKey,
      inv.customerNumber || '',
    ].join(';');
  });

  return [header, ...rows].join('\r\n');
}

export function generateStandardCsv(invoices: InvoiceForExport[]): string {
  const header = [
    'Rechnungsnummer',
    'Rechnungsdatum',
    'Faelligkeitsdatum',
    'Kunde',
    'Kundennummer',
    'Status',
    'Netto EUR',
    'USt EUR',
    'Brutto EUR',
    'Steuersatz',
  ].join(';');

  const rows = invoices.map((inv) => {
    const invDate = typeof inv.invoiceDate === 'string' ? new Date(inv.invoiceDate) : inv.invoiceDate;
    const dueDateStr = inv.dueDate ? format(typeof inv.dueDate === 'string' ? new Date(inv.dueDate) : inv.dueDate, 'dd.MM.yyyy') : '';
    const cleanCustomer = (inv.customerName || '').replace(/[\n\r;]/g, ' ').trim();

    return [
      inv.invoiceNumber,
      format(invDate, 'dd.MM.yyyy'),
      dueDateStr,
      `"${cleanCustomer}"`,
      inv.customerNumber || '',
      inv.status,
      inv.netAmount.toFixed(2).replace('.', ','),
      inv.vatAmount.toFixed(2).replace('.', ','),
      inv.grossAmount.toFixed(2).replace('.', ','),
      inv.taxTreatment,
    ].join(';');
  });

  return [header, ...rows].join('\r\n');
}
