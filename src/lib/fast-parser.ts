import { InvoiceItem } from '../types';

/**
 * Fast item parser adhering strictly to the user specification:
 * Syntax: [item description] x[qty] [price] [vat];
 * Example: "white candy x6 5,99 7; nails x1 14,12 19"
 * Multiple items can be separated by semicolon (;) and/or newlines.
 */
export function parseFastItems(rawText: string, defaultVatRate: number = 19): InvoiceItem[] {
  if (!rawText || !rawText.trim()) return [];

  // Split by semicolon and/or newlines
  const entries = rawText
    .split(/[;\r\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const items: InvoiceItem[] = [];

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];

    // Match: [item description] x[qty] [price per item] [vat rate]?
    // e.g. "white candy x6 5,99 7"
    // e.g. "nails x1 14,12 19"
    // e.g. "left spirals x3 11,99"
    // e.g. "led 24v strips osram 1.5m x5 15,64 7"
    const match = entry.match(
      /^(.*?)\s+[xX]\s*(\d+(?:[.,]\d+)?)\s+(\d+(?:[.,]\d+)?)(?:\s+(\d+(?:[.,]\d+)?)\s*%?)?$/i
    );

    if (match) {
      const desc = match[1].trim();
      const qtyStr = match[2].replace(',', '.');
      const priceStr = match[3].replace(',', '.');
      const vatStr = match[4] ? match[4].replace(',', '.') : null;

      const qty = parseFloat(qtyStr);
      const price = parseFloat(priceStr);
      const vat = vatStr !== null ? parseFloat(vatStr) : defaultVatRate;

      if (desc && !isNaN(qty) && !isNaN(price)) {
        items.push({
          position: items.length + 1,
          description: desc,
          quantity: qty,
          unit: 'Stück',
          unitPrice: price,
          vatRate: !isNaN(vat) ? vat : defaultVatRate,
          lineTotalNet: Number((qty * price).toFixed(2)),
        });
        continue;
      }
    }

    // Fallback: [item description] [price] [vat rate]?
    const simpleMatch = entry.match(/^(.*?)\s+(\d+(?:[.,]\d+)?)(?:\s+(\d+(?:[.,]\d+)?)\s*%?)?$/i);
    if (simpleMatch) {
      const desc = simpleMatch[1].trim();
      const price = parseFloat(simpleMatch[2].replace(',', '.'));
      const vat = simpleMatch[3] ? parseFloat(simpleMatch[3].replace(',', '.')) : defaultVatRate;

      if (desc && !isNaN(price)) {
        items.push({
          position: items.length + 1,
          description: desc,
          quantity: 1,
          unit: 'Stück',
          unitPrice: price,
          vatRate: !isNaN(vat) ? vat : defaultVatRate,
          lineTotalNet: price,
        });
        continue;
      }
    }

    // Fallback: Just description
    if (entry.trim()) {
      items.push({
        position: items.length + 1,
        description: entry.trim(),
        quantity: 1,
        unit: 'Stück',
        unitPrice: 0,
        vatRate: defaultVatRate,
        lineTotalNet: 0,
      });
    }
  }

  return items;
}
