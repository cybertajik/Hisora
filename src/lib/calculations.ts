import Decimal from 'decimal.js';
import { InvoiceItem, InvoiceCalculation, TaxTreatment, VatBreakdownEntry } from '../types';

export function getTaxNoteForTreatment(taxTreatment: TaxTreatment): string {
  switch (taxTreatment) {
    case 'REVERSE_CHARGE':
      return 'Steuerschuldnerschaft des Leistungsempfängers (Reverse Charge gem. § 13b UStG).';
    case 'INNERGEMEINSCHAFTLICH':
      return 'Steuerfreie innergemeinschaftliche Lieferung gem. § 4 Nr. 1b i.V.m. § 6a UStG.';
    case 'EXPORT_DRITTLAND':
      return 'Steuerfreie Ausfuhrlieferung gem. § 4 Nr. 1a i.V.m. § 6 UStG.';
    case 'STEUERFREI':
      return 'Steuerfreie Leistung gem. § 4 UStG.';
    case 'ZERO_0':
      return 'Umsatzsteuerfreier Satz (0%).';
    default:
      return '';
  }
}

export function calculateClientInvoice(
  itemsInput: InvoiceItem[],
  shippingCostInput: number = 0,
  shippingVatRateInput: number = 19,
  taxTreatment: TaxTreatment = 'STANDARD_19'
): InvoiceCalculation {
  const isTaxExempt = [
    'REVERSE_CHARGE',
    'INNERGEMEINSCHAFTLICH',
    'EXPORT_DRITTLAND',
    'STEUERFREI',
    'ZERO_0',
  ].includes(taxTreatment);

  const vatMap = new Map<number, { net: Decimal; vat: Decimal; gross: Decimal }>();

  let totalNet = new Decimal(0);
  let totalVat = new Decimal(0);

  const calculatedItems: InvoiceItem[] = itemsInput.map((item, index) => {
    const qty = new Decimal(item.quantity || 0);
    const price = new Decimal(item.unitPrice || 0);

    const rawRate = isTaxExempt ? 0 : Number(item.vatRate ?? 19);
    const rate = new Decimal(rawRate);

    const lineNet = qty.mul(price).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
    const lineVat = lineNet.mul(rate.div(100)).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
    const lineGross = lineNet.add(lineVat);

    totalNet = totalNet.add(lineNet);
    totalVat = totalVat.add(lineVat);

    const existing = vatMap.get(rawRate) || {
      net: new Decimal(0),
      vat: new Decimal(0),
      gross: new Decimal(0),
    };
    existing.net = existing.net.add(lineNet);
    existing.vat = existing.vat.add(lineVat);
    existing.gross = existing.gross.add(lineGross);
    vatMap.set(rawRate, existing);

    return {
      ...item,
      position: item.position || index + 1,
      quantity: qty.toNumber(),
      unitPrice: price.toNumber(),
      vatRate: rawRate,
      lineTotalNet: lineNet.toNumber(),
      lineTotalGross: lineGross.toNumber(),
    };
  });

  // Shipping
  const shippingNet = new Decimal(shippingCostInput || 0).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  if (shippingNet.gt(0)) {
    const shippingRateNum = isTaxExempt ? 0 : Number(shippingVatRateInput ?? 19);
    const shippingRate = new Decimal(shippingRateNum);
    const shippingVat = shippingNet.mul(shippingRate.div(100)).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
    const shippingGross = shippingNet.add(shippingVat);

    totalNet = totalNet.add(shippingNet);
    totalVat = totalVat.add(shippingVat);

    const existing = vatMap.get(shippingRateNum) || {
      net: new Decimal(0),
      vat: new Decimal(0),
      gross: new Decimal(0),
    };
    existing.net = existing.net.add(shippingNet);
    existing.vat = existing.vat.add(shippingVat);
    existing.gross = existing.gross.add(shippingGross);
    vatMap.set(shippingRateNum, existing);
  }

  const grossTotal = totalNet.add(totalVat).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

  const vatBreakdown: VatBreakdownEntry[] = Array.from(vatMap.entries())
    .map(([rate, vals]) => ({
      rate,
      net: vals.net.toNumber(),
      vat: vals.vat.toNumber(),
      gross: vals.gross.toNumber(),
    }))
    .sort((a, b) => b.rate - a.rate);

  const taxNote = getTaxNoteForTreatment(taxTreatment);

  return {
    netAmount: totalNet.toNumber(),
    vatAmount: totalVat.toNumber(),
    grossAmount: grossTotal.toNumber(),
    shippingCost: shippingNet.toNumber(),
    items: calculatedItems,
    vatBreakdown,
    taxNote,
  };
}
