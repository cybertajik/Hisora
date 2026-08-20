import React from 'react';
import {
  TrendingUp,
  Clock,
  AlertOctagon,
  FileText,
  PlusCircle,
  Download,
  ArrowRight,
} from 'lucide-react';
import { Invoice } from '../../types';
import { formatEuro, formatDate, getStatusBadgeConfig } from '../../lib/formatters';
import { useTranslation } from '../../lib/i18n';

interface DashboardViewProps {
  invoices: Invoice[];
  onNewInvoice: () => void;
  onViewInvoice: (invoice: Invoice) => void;
  onNavigateTab: (tab: any) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  invoices,
  onNewInvoice,
  onViewInvoice,
  onNavigateTab,
}) => {
  const { t } = useTranslation();

  // Calculations
  const totalRevenue = invoices
    .filter((i) => i.status === 'Bezahlt')
    .reduce((sum, i) => sum + Number(i.grossAmount), 0);

  const openInvoices = invoices.filter((i) => i.status === 'Offen');
  const openAmount = openInvoices.reduce((sum, i) => sum + Number(i.grossAmount), 0);

  const overdueInvoices = invoices.filter((i) => i.status === 'Ueberfaellig');
  const overdueAmount = overdueInvoices.reduce((sum, i) => sum + Number(i.grossAmount), 0);

  const paidCount = invoices.filter((i) => i.status === 'Bezahlt').length;
  const recentInvoices = invoices.slice(0, 5);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-900 via-slate-900 to-slate-900 dark:from-brand-950 dark:via-slate-900 dark:to-slate-900 border border-brand-800/30 p-8 shadow-xl text-white">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              {t('dash.welcomeTitle', 'Willkommen bei HISORA')}
            </h1>
            <p className="text-slate-300 dark:text-slate-400 mt-1 max-w-xl text-sm leading-relaxed">
              {t('dash.welcomeSubtitle', 'Ihr lokales Offline-Fakturasystem für schnelle Rechnungserstellung, rechtssichere DIN 5008 Belege, Fast Item Parsing und DATEV SKR03 Export.')}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={onNewInvoice}
              className="flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-2xl font-semibold shadow-lg shadow-emerald-950/40 transition-all hover:scale-105"
            >
              <PlusCircle className="w-5 h-5" />
              <span>{t('dash.writeInvoice', 'Rechnung schreiben')}</span>
            </button>
            <button
              onClick={() => onNavigateTab('settings')}
              className="flex items-center space-x-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-2xl text-sm font-medium border border-white/20 transition-colors backdrop-blur-sm"
            >
              <Download className="w-4 h-4" />
              <span>{t('dash.backupExport', 'Backup & Export')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* 1. Total Paid Revenue */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t('dash.paidRevenue', 'Bezahlter Umsatz')}
            </span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {formatEuro(totalRevenue)}
            </div>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-medium">
              {paidCount} {t('dash.paidInvoicesCount', 'bezahlte Rechnungen')}
            </p>
          </div>
        </div>

        {/* 2. Open Receivables */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t('dash.openReceivables', 'Offene Posten')}
            </span>
            <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold text-sky-600 dark:text-sky-400 tracking-tight">
              {formatEuro(openAmount)}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
              {openInvoices.length} {t('dash.openInvoicesDue', 'Rechnungen im Zahlungsziel')}
            </p>
          </div>
        </div>

        {/* 3. Overdue Amount */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t('dash.overdueAmount', 'Überfällige Beträge')}
            </span>
            <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <AlertOctagon className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold text-rose-600 dark:text-rose-400 tracking-tight">
              {formatEuro(overdueAmount)}
            </div>
            <p className="text-xs text-rose-600 dark:text-rose-400 mt-1 font-medium">
              {overdueInvoices.length} {t('dash.overdueDunnable', 'Rechnungen mahnfähig')}
            </p>
          </div>
        </div>

        {/* 4. Total Invoices Count */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t('dash.totalInvoices', 'Gesamt Rechnungen')}
            </span>
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {invoices.length}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
              {t('dash.inLocalDb', 'im lokalen SQLite Datenbestand')}
            </p>
          </div>
        </div>
      </div>

      {/* Recent Invoices Table */}
      <div className="glass-panel rounded-3xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              {t('dash.recentInvoices', 'Neueste Rechnungen')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('dash.recentSub', 'Die letzten erstellten Vorgänge')}
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('invoices')}
            className="flex items-center space-x-1.5 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-500 dark:hover:text-brand-300 transition-colors"
          >
            <span>{t('dash.viewAll', 'Alle anzeigen')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">{t('dash.tableInvNo', 'Rechnungs-Nr.')}</th>
                <th className="py-3 px-4">{t('dash.tableCustomer', 'Kunde')}</th>
                <th className="py-3 px-4">{t('dash.tableDate', 'Datum')}</th>
                <th className="py-3 px-4">{t('dash.tableDue', 'Fällig')}</th>
                <th className="py-3 px-4 text-right">{t('dash.tableGross', 'Betrag (Brutto)')}</th>
                <th className="py-3 px-4 text-center">{t('dash.tableStatus', 'Status')}</th>
                <th className="py-3 px-4 text-right">{t('dash.tableAction', 'Aktion')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {recentInvoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 text-sm">
                    {t('dash.noInvoices', 'Noch keine Rechnungen vorhanden. Erstellen Sie Ihre erste Rechnung.')}
                  </td>
                </tr>
              ) : (
                recentInvoices.map((inv) => {
                  const badge = getStatusBadgeConfig(inv.status);
                  return (
                    <tr
                      key={inv.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group"
                      onClick={() => onViewInvoice(inv)}
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-brand-600 dark:text-brand-400">
                        {inv.invoiceNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900 dark:text-white truncate max-w-xs">
                          {(inv.customerName || '').split('\n')[0]}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                        {formatDate(inv.invoiceDate)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">
                        {formatDate(inv.dueDate)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-slate-900 dark:text-white">
                        {formatEuro(inv.grossAmount)}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${badge.bg}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${badge.dot}`} />
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="text-xs font-semibold text-brand-600 dark:text-brand-400 group-hover:text-brand-500 dark:group-hover:text-brand-300 group-hover:underline">
                          {t('dash.tableOpen', 'Öffnen →')}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
