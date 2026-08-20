import React, { useState, useEffect } from 'react';
import { Customer, Product, Invoice, CompanySettings } from './types';
import { Navbar, NavTab } from './components/layout/Navbar';
import { DashboardView } from './components/dashboard/DashboardView';
import { InvoiceList } from './components/invoices/InvoiceList';
import { InvoicePreview } from './components/invoices/InvoicePreview';
import { InvoiceEditor } from './components/invoices/InvoiceEditor';
import { CustomerList } from './components/customers/CustomerList';
import { ProductList } from './components/products/ProductList';
import { SettingsView } from './components/settings/SettingsView';
import { FirstTimeSetupModal } from './components/onboarding/FirstTimeSetupModal';
import { ToastProvider, useToast } from './components/common/Toast';
import { ThemeProvider } from './lib/theme';
import { LanguageProvider } from './lib/i18n';
import { api } from './lib/api';
import { Loader2 } from 'lucide-react';

const defaultSettingsFallback: CompanySettings = {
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
  defaultVatRate: 19,
  invoicePrefix: '',
  logoUrl: '',
  isConfigured: false,
};

function MainApp() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [isLoading, setIsLoading] = useState(true);

  // Core Data
  const [settings, setSettings] = useState<CompanySettings>(defaultSettingsFallback);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  // Selected invoice for edit or preview
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // Load all initial data from local SQLite backend
  const loadAllData = async () => {
    try {
      const [fetchedSettings, fetchedInvoices, fetchedCustomers, fetchedProducts] =
        await Promise.all([
          api.getSettings(),
          api.getInvoices(),
          api.getCustomers(),
          api.getProducts(),
        ]);

      setSettings(fetchedSettings || defaultSettingsFallback);
      setInvoices(fetchedInvoices || []);
      setCustomers(fetchedCustomers || []);
      setProducts(fetchedProducts || []);
    } catch (err: any) {
      showToast('Konnte Daten nicht laden: ' + err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Handlers
  const handleNewInvoice = () => {
    setSelectedInvoice(null);
    setActiveTab('new-invoice');
  };

  const handleEditInvoice = (inv: Invoice) => {
    setSelectedInvoice(inv);
    setActiveTab('new-invoice');
  };

  const handleInvoiceSaved = (savedInvoice: Invoice) => {
    setSelectedInvoice(savedInvoice);
    setActiveTab('invoices');
    loadAllData();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-white space-y-4">
        <Loader2 className="w-10 h-10 text-brand-500 animate-spin" />
        <div className="text-center">
          <h2 className="text-xl font-bold tracking-tight">HISORA Offline</h2>
          <p className="text-xs text-slate-400 mt-1">Initialisiere SQLite Datenbank...</p>
        </div>
      </div>
    );
  }

  // Check if first time setup is needed
  const isFirstTimeSetupNeeded = !settings.isConfigured || !settings.companyName || settings.companyName.trim() === '';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* First Time Setup Wizard Modal */}
      {isFirstTimeSetupNeeded && (
        <FirstTimeSetupModal
          initialSettings={settings}
          onCompleted={(updatedSettings) => {
            setSettings(updatedSettings);
            loadAllData();
          }}
        />
      )}

      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setSelectedInvoice(null);
          setActiveTab(tab);
        }}
        onNewInvoice={handleNewInvoice}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* DASHBOARD */}
        {activeTab === 'dashboard' && (
          <DashboardView
            invoices={invoices}
            onNewInvoice={handleNewInvoice}
            onViewInvoice={(inv) => {
              setSelectedInvoice(inv);
              setActiveTab('invoices');
            }}
            onNavigateTab={(tab) => setActiveTab(tab as NavTab)}
          />
        )}

        {/* INVOICE LIST / PREVIEW */}
        {activeTab === 'invoices' && (
          selectedInvoice ? (
            <InvoicePreview
              invoice={selectedInvoice}
              settings={settings}
              onBack={() => setSelectedInvoice(null)}
              onEdit={handleEditInvoice}
              onStatusChange={async (newStatus) => {
                try {
                  await api.updateInvoiceStatus(selectedInvoice.id, newStatus);
                  showToast('Status erfolgreich aktualisiert', 'success');
                  loadAllData();
                  setSelectedInvoice({ ...selectedInvoice, status: newStatus });
                } catch (err: any) {
                  showToast('Fehler beim Aktualisieren des Status: ' + err.message, 'error');
                }
              }}
            />
          ) : (
            <InvoiceList
              invoices={invoices}
              customers={customers}
              onNewInvoice={handleNewInvoice}
              onViewInvoice={(inv) => {
                setSelectedInvoice(inv);
              }}
              onEditInvoice={handleEditInvoice}
              onRefreshInvoices={loadAllData}
            />
          )
        )}

        {/* INVOICE EDITOR / NEW INVOICE */}
        {activeTab === 'new-invoice' && (
          <InvoiceEditor
            initialInvoice={selectedInvoice}
            customers={customers}
            products={products}
            settings={settings}
            onSaveSuccess={handleInvoiceSaved}
            onCancel={() => {
              setSelectedInvoice(null);
              setActiveTab('invoices');
            }}
            onQuickCreateCustomer={() => setActiveTab('customers')}
          />
        )}

        {/* CUSTOMERS */}
        {activeTab === 'customers' && (
          <CustomerList
            customers={customers}
            onRefresh={loadAllData}
            onSelectCustomerInvoices={(customerId) => {
              setActiveTab('invoices');
            }}
          />
        )}

        {/* PRODUCTS */}
        {activeTab === 'products' && (
          <ProductList
            products={products}
            onRefresh={loadAllData}
          />
        )}

        {/* SETTINGS */}
        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onSettingsUpdated={(newSettings) => {
              setSettings(newSettings);
              showToast('Einstellungen erfolgreich aktualisiert', 'success');
            }}
            onRefreshAllData={loadAllData}
          />
        )}
      </main>
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <ToastProvider>
          <MainApp />
        </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
