import React, { useState, useMemo } from 'react';
import {
  Users,
  Plus,
  Search,
  Edit,
  Trash2,
  Mail,
  Phone,
  Building,
  FileText,
} from 'lucide-react';
import { Customer, CustomerType } from '../../types';
import { api } from '../../lib/api';
import { useToast } from '../common/Toast';
import { Modal } from '../common/Modal';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { useTranslation } from '../../lib/i18n';

interface CustomerListProps {
  customers: Customer[];
  onRefresh: () => void;
  onSelectCustomerInvoices?: (customerId: string) => void;
}

export const CustomerList: React.FC<CustomerListProps> = ({
  customers,
  onRefresh,
  onSelectCustomerInvoices,
}) => {
  const { showToast } = useToast();
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<Customer | null>(null);

  // Form State
  const [customerNumber, setCustomerNumber] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [street, setStreet] = useState('');
  const [houseNumber, setHouseNumber] = useState('');
  const [zip, setZip] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Deutschland');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [vatId, setVatId] = useState('');
  const [taxNumber, setTaxNumber] = useState('');
  const [customerType, setCustomerType] = useState<CustomerType>('Unternehmen');
  const [notes, setNotes] = useState('');

  const openCreateModal = async () => {
    setEditingCustomer(null);
    try {
      const nextNum = await api.getNextCustomerNumber();
      setCustomerNumber(nextNum);
    } catch {
      setCustomerNumber(`KD-${1000 + customers.length + 1}`);
    }
    setCompanyName('');
    setFirstName('');
    setLastName('');
    setStreet('');
    setHouseNumber('');
    setZip('');
    setCity('');
    setCountry('Deutschland');
    setEmail('');
    setPhone('');
    setVatId('');
    setTaxNumber('');
    setCustomerType('Unternehmen');
    setNotes('');
    setIsModalOpen(true);
  };

  const openEditModal = (customer: Customer) => {
    setEditingCustomer(customer);
    setCustomerNumber(customer.customerNumber);
    setCompanyName(customer.companyName || '');
    setFirstName(customer.firstName || '');
    setLastName(customer.lastName || '');
    setStreet(customer.street);
    setHouseNumber(customer.houseNumber || '');
    setZip(customer.zip);
    setCity(customer.city);
    setCountry(customer.country || 'Deutschland');
    setEmail(customer.email || '');
    setPhone(customer.phone || '');
    setVatId(customer.vatId || '');
    setTaxNumber(customer.taxNumber || '');
    setCustomerType(customer.customerType);
    setNotes(customer.notes || '');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerNumber.trim() || !street.trim() || !zip.trim() || !city.trim()) {
      showToast('Bitte füllen Sie alle Pflichtfelder aus (Kundennummer, Straße, PLZ, Ort).', 'error');
      return;
    }
    if (!companyName.trim() && !lastName.trim()) {
      showToast('Bitte geben Sie entweder einen Firmennamen oder einen Nachnamen an.', 'error');
      return;
    }

    try {
      const payload: Partial<Customer> = {
        customerNumber,
        companyName: companyName.trim() || undefined,
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
        street,
        houseNumber: houseNumber.trim() || undefined,
        zip,
        city,
        country,
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        vatId: vatId.trim() || undefined,
        taxNumber: taxNumber.trim() || undefined,
        customerType,
        notes: notes.trim() || undefined,
      };

      if (editingCustomer) {
        await api.updateCustomer(editingCustomer.id, payload);
        showToast('Kunde erfolgreich aktualisiert!', 'success');
      } else {
        await api.createCustomer(payload);
        showToast('Kunde erfolgreich angelegt!', 'success');
      }

      setIsModalOpen(false);
      onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Fehler beim Speichern', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteCandidate) return;
    try {
      const res = await api.deleteCustomer(deleteCandidate.id);
      showToast(res.message || 'Kunde gelöscht/archiviert', 'success');
      setDeleteCandidate(null);
      onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Fehler beim Löschen', 'error');
    }
  };

  const filteredCustomers = useMemo(() => {
    if (!searchTerm.trim()) return customers;
    const q = searchTerm.toLowerCase();
    return customers.filter((c) => {
      return (
        c.customerNumber.toLowerCase().includes(q) ||
        (c.companyName && c.companyName.toLowerCase().includes(q)) ||
        (c.lastName && c.lastName.toLowerCase().includes(q)) ||
        (c.firstName && c.firstName.toLowerCase().includes(q)) ||
        c.city.toLowerCase().includes(q) ||
        (c.email && c.email.toLowerCase().includes(q))
      );
    });
  }, [customers, searchTerm]);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 glass-panel p-6 rounded-3xl">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t('cust.title', 'Kundenverwaltung')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {customers.length} {t('cust.subtitle', 'Kunden im lokalen Kundenstamm')}
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl text-sm font-semibold shadow-md transition-all hover:scale-105"
        >
          <Plus className="w-4 h-4" />
          <span>{t('cust.newCustomer', 'Neuen Kunden anlegen')}</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={t('cust.searchPlaceholder', 'Kunde suchen nach Name, Firma, PLZ, Ort...')}
          className="w-full bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-brand-500 outline-none shadow-sm"
        />
      </div>

      {/* Customers Cards / Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredCustomers.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-500 glass-panel rounded-3xl">
            <Users className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-600 mb-2" />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
              {t('cust.noCustomers', 'Keine Kunden gefunden')}
            </p>
          </div>
        ) : (
          filteredCustomers.map((cust) => (
            <div
              key={cust.id}
              className="glass-card p-5 rounded-2xl hover:border-brand-500/50 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400 px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-500/10 border border-brand-200 dark:border-brand-500/20">
                    {cust.customerNumber}
                  </span>
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                    {cust.customerType}
                  </span>
                </div>

                <div className="mt-3">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                    {cust.companyName || `${cust.firstName} ${cust.lastName}`}
                  </h3>
                  {cust.companyName && (cust.firstName || cust.lastName) && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      z.Hd. {[cust.firstName, cust.lastName].filter(Boolean).join(' ')}
                    </p>
                  )}
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
                    <Building className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {cust.street} {cust.houseNumber}, {cust.zip} {cust.city}
                    </span>
                  </div>

                  {cust.email && (
                    <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400 truncate">
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{cust.email}</span>
                    </div>
                  )}

                  {cust.phone && (
                    <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      <span>{cust.phone}</span>
                    </div>
                  )}

                  {cust.vatId && (
                    <div className="text-[11px] font-mono text-slate-500 pt-1">
                      USt-ID: <span className="text-slate-700 dark:text-slate-300 font-semibold">{cust.vatId}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                {onSelectCustomerInvoices && (
                  <button
                    onClick={() => onSelectCustomerInvoices(cust.id)}
                    className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-500 dark:hover:text-brand-300 flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{t('cust.invoices', 'Rechnungen')}</span>
                  </button>
                )}

                <div className="flex items-center space-x-1 ml-auto">
                  <button
                    onClick={() => openEditModal(cust)}
                    className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    title={t('cust.edit', 'Bearbeiten')}
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteCandidate(cust)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 dark:text-slate-500 dark:hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                    title={t('cust.delete', 'Löschen')}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Customer Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCustomer ? t('cust.modalTitleEdit', 'Kundendaten bearbeiten') : t('cust.modalTitleNew', 'Neuen Kunden anlegen')}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                {t('cust.customerNumber', 'Kundennummer *')}
              </label>
              <input
                type="text"
                value={customerNumber}
                onChange={(e) => setCustomerNumber(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-bold text-brand-600 dark:text-brand-400 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                {t('cust.type', 'Kundentyp')}
              </label>
              <select
                value={customerType}
                onChange={(e) => setCustomerType(e.target.value as CustomerType)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none"
              >
                <option value="Unternehmen">Unternehmen (B2B)</option>
                <option value="Privatperson">Privatperson (B2C)</option>
                <option value="Behoerde">Behörde / Öffentliche Hand</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              {t('cust.companyName', 'Firmenname')}
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="z. B. Automaten König GmbH"
              className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('cust.firstName', 'Vorname')}</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Max"
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('cust.lastName', 'Nachname')}</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Mustermann"
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('cust.street', 'Straße *')}</label>
              <input
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="Hauptstraße"
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('cust.houseNumber', 'Hausnummer')}</label>
              <input
                type="text"
                value={houseNumber}
                onChange={(e) => setHouseNumber(e.target.value)}
                placeholder="10"
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('cust.zip', 'PLZ *')}</label>
              <input
                type="text"
                value={zip}
                onChange={(e) => setZip(e.target.value)}
                placeholder="60311"
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('cust.city', 'Ort *')}</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Frankfurt am Main"
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('cust.email', 'E-Mail-Adresse')}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="buchhaltung@firma.de"
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('cust.phone', 'Telefonnummer')}</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+49 69 123456"
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('cust.vatId', 'USt-IdNr. (optional)')}</label>
              <input
                type="text"
                value={vatId}
                onChange={(e) => setVatId(e.target.value)}
                placeholder="DE123456789"
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('cust.taxNumber', 'Steuernummer (optional)')}</label>
              <input
                type="text"
                value={taxNumber}
                onChange={(e) => setTaxNumber(e.target.value)}
                placeholder="014/123/45678"
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('cust.notes', 'Interne Notizen')}</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Besondere Vereinbarungen, Ansprechpartner etc."
              className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              {t('common.cancel', 'Abbrechen')}
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl text-xs font-bold shadow-md transition-all hover:scale-105"
            >
              {t('cust.save', 'Kunde speichern')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteCandidate)}
        title={t('cust.deleteTitle', 'Kunde löschen')}
        message={t('cust.deleteConfirm', 'Möchten Sie diesen Kunden wirklich löschen?')}
        confirmLabel={t('common.delete', 'Löschen')}
        cancelLabel={t('common.cancel', 'Abbrechen')}
        isDestructive
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteCandidate(null)}
      />
    </div>
  );
};
