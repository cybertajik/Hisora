import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { InvoiceStatus, TaxTreatment } from '../types';

export function formatEuro(amount: number | undefined | null): string {
  if (amount === undefined || amount === null || isNaN(amount)) return '0,00 €';
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
}

export function formatDate(dateInput: string | Date | undefined | null): string {
  if (!dateInput) return '-';
  try {
    const date = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
    return format(date, 'dd.MM.yyyy', { locale: de });
  } catch (e) {
    return String(dateInput);
  }
}

export function getStatusBadgeConfig(status: InvoiceStatus) {
  switch (status) {
    case 'Entwurf':
      return {
        label: 'Entwurf',
        bg: 'bg-slate-800/80 text-slate-300 border-slate-700',
        dot: 'bg-slate-400',
      };
    case 'Offen':
      return {
        label: 'Offen',
        bg: 'bg-sky-950/80 text-sky-300 border-sky-800',
        dot: 'bg-sky-400 animate-pulse',
      };
    case 'Ueberfaellig':
      return {
        label: 'Überfällig',
        bg: 'bg-rose-950/80 text-rose-300 border-rose-800',
        dot: 'bg-rose-500 animate-ping',
      };
    case 'Bezahlt':
      return {
        label: 'Bezahlt',
        bg: 'bg-emerald-950/80 text-emerald-300 border-emerald-800',
        dot: 'bg-emerald-400',
      };
    case 'Storniert':
      return {
        label: 'Storniert',
        bg: 'bg-zinc-800/80 text-zinc-400 border-zinc-700 line-through',
        dot: 'bg-zinc-500',
      };
    default:
      return {
        label: status,
        bg: 'bg-slate-800 text-slate-300 border-slate-700',
        dot: 'bg-slate-400',
      };
  }
}

export function getTaxTreatmentLabel(treatment: TaxTreatment): string {
  switch (treatment) {
    case 'STANDARD_19':
      return '19% Standard USt';
    case 'REDUCED_7':
      return '7% Ermäßigte USt';
    case 'ZERO_0':
      return '0% Nullsteuersatz';
    case 'STEUERFREI':
      return 'Steuerfrei gem. § 4 UStG';
    case 'REVERSE_CHARGE':
      return 'Reverse Charge (§ 13b UStG)';
    case 'INNERGEMEINSCHAFTLICH':
      return 'EU Innergemeinschaftlich (§ 4 Nr. 1b)';
    case 'EXPORT_DRITTLAND':
      return 'Drittland Ausfuhr (§ 4 Nr. 1a)';
    case 'INDIVIDUELL':
      return 'Individuelle Besteuerung';
    default:
      return treatment;
  }
}
