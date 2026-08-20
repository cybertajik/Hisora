import React from 'react';
import {
  FileText,
  Users,
  Package,
  Settings,
  LayoutDashboard,
  Plus,
  ShieldCheck,
  Sun,
  Moon,
} from 'lucide-react';
import { useTheme } from '../../lib/theme';
import { useTranslation } from '../../lib/i18n';

export type NavTab = 'dashboard' | 'invoices' | 'customers' | 'products' | 'settings' | 'new-invoice';

interface NavbarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  onNewInvoice: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onNewInvoice }) => {
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();

  const navItems = [
    { id: 'dashboard', label: t('nav.dashboard', 'Dashboard'), icon: LayoutDashboard },
    { id: 'invoices', label: t('nav.invoices', 'Rechnungen'), icon: FileText },
    { id: 'customers', label: t('nav.customers', 'Kunden'), icon: Users },
    { id: 'products', label: t('nav.products', 'Artikel & Preise'), icon: Package },
    { id: 'settings', label: t('nav.settings', 'Einstellungen'), icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <img src="/icon.png" alt="Hisora" className="w-9 h-9 rounded-xl shadow-md border border-amber-500/20 object-contain hover:scale-105 transition-transform" />
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-xl text-slate-900 dark:text-white tracking-tight">HISORA</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <ShieldCheck className="w-3 h-3 mr-1" />
                  {t('nav.offline', 'Offline')}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {t('nav.portalSubtitle', 'Rechnungsverwaltung')}
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as NavTab)}
                  className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Actions: Theme Toggle + New Invoice */}
          <div className="flex items-center space-x-2.5">
            {/* Bright / Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors border border-slate-200 dark:border-slate-700/60"
              title={theme === 'dark' ? 'Zu Hellmodus (Bright Mode) wechseln' : 'Zu Dunkelmodus (Dark Mode) wechseln'}
              aria-label="Theme toggle"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-brand-600" />
              )}
            </button>

            <button
              onClick={onNewInvoice}
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl text-sm font-semibold shadow-md shadow-emerald-900/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-4 h-4" />
              <span>{t('nav.newInvoice', 'Neue Rechnung')}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
