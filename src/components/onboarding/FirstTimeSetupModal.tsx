import React, { useState } from 'react';
import {
  Building2,
  User,
  MapPin,
  Mail,
  Phone,
  Globe,
  CreditCard,
  FileCheck,
  Upload,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Info,
} from 'lucide-react';
import { CompanySettings } from '../../types';
import { api } from '../../lib/api';
import { useToast } from '../common/Toast';
import { useTranslation } from '../../lib/i18n';

interface FirstTimeSetupModalProps {
  initialSettings: CompanySettings;
  onCompleted: (updatedSettings: CompanySettings) => void;
}

export const FirstTimeSetupModal: React.FC<FirstTimeSetupModalProps> = ({
  initialSettings,
  onCompleted,
}) => {
  const { showToast } = useToast();
  const { t } = useTranslation();
  const [formData, setFormData] = useState<CompanySettings>({
    ...initialSettings,
    country: initialSettings.country || 'Deutschland',
    defaultPaymentTermsDays: initialSettings.defaultPaymentTermsDays || 14,
    defaultVatRate: initialSettings.defaultVatRate || 19,
    defaultNotes: initialSettings.defaultNotes || 'Vielen Dank für Ihren Auftrag.',
    defaultPaymentTermsText:
      initialSettings.defaultPaymentTermsText ||
      'Zahlbar innerhalb von 14 Tagen rein netto ohne Abzug.',
  });

  const [logoPreview, setLogoPreview] = useState<string>(initialSettings.logoUrl || '');
  const [logoBase64, setLogoBase64] = useState<string | null>(null);
  const [logoFilename, setLogoFilename] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  const handleInputChange = (field: keyof CompanySettings, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast('Datei ist zu groß (max. 5 MB erlaubt)', 'error');
      return;
    }

    setLogoFilename(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setLogoPreview(base64);
      setLogoBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.companyName.trim()) {
      showToast('Bitte geben Sie Ihren Firmennamen ein', 'error');
      return;
    }
    if (!formData.street.trim() || !formData.zip.trim() || !formData.city.trim()) {
      showToast('Bitte geben Sie Ihre vollständige Anschrift ein', 'error');
      return;
    }

    setIsSaving(true);
    try {
      // 1. Upload logo if selected
      let finalLogoUrl = formData.logoUrl;
      if (logoBase64) {
        const logoRes = await api.uploadLogo(logoBase64, logoFilename);
        finalLogoUrl = logoRes.logoUrl;
      }

      // 2. Save company profile with isConfigured = true
      const payload: CompanySettings = {
        ...formData,
        logoUrl: finalLogoUrl || '',
        isConfigured: true,
      };

      const saved = await api.updateSettings(payload);
      showToast('🎉 Willkommen bei Hisora! Firmendaten erfolgreich eingerichtet.', 'success');
      onCompleted(saved);
    } catch (err: any) {
      showToast('Fehler beim Speichern: ' + err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-3xl my-8 overflow-hidden">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-brand-600 via-brand-500 to-amber-500 p-6 text-white text-center relative">
          <div className="inline-flex items-center justify-center p-3 bg-white/10 backdrop-blur-sm rounded-2xl mb-3 border border-white/20">
            <Sparkles className="w-8 h-8 text-amber-200" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">
            Willkommen bei HISORA
          </h2>
          <p className="text-sm text-white/90 max-w-lg mx-auto mt-1 font-medium">
            Richten Sie Ihr Unternehmensprofil ein. Diese Angaben werden automatisch auf Ihren DIN 5008 Rechnungen, im Briefkopf und im DATEV-Export verwendet.
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Section 1: Company Profile */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              <Building2 className="w-4 h-4 text-brand-500" />
              <span>1. Basis-Firmendaten</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Firmenname / Unternehmensbezeichnung *
                </label>
                <input
                  type="text"
                  required
                  value={formData.companyName}
                  onChange={(e) => handleInputChange('companyName', e.target.value)}
                  placeholder="z. B. Mustermann Automaten Service GmbH"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Inhaber / Geschäftsführer
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={formData.ownerName}
                    onChange={(e) => handleInputChange('ownerName', e.target.value)}
                    placeholder="z. B. Max Mustermann"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl pl-9 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Land
                </label>
                <input
                  type="text"
                  value={formData.country}
                  onChange={(e) => handleInputChange('country', e.target.value)}
                  placeholder="Deutschland"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>

              <div className="md:col-span-2 grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Straße & Hausnummer *
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={formData.street}
                      onChange={(e) => handleInputChange('street', e.target.value)}
                      placeholder="Musterstraße"
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl pl-9 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nr.
                  </label>
                  <input
                    type="text"
                    value={formData.houseNumber || ''}
                    onChange={(e) => handleInputChange('houseNumber', e.target.value)}
                    placeholder="12a"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 md:col-span-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    PLZ *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.zip}
                    onChange={(e) => handleInputChange('zip', e.target.value)}
                    placeholder="10115"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none font-mono"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Stadt *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    placeholder="Berlin"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  E-Mail-Adresse
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="rechnung@firma.de"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl pl-9 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Telefon
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="+49 30 12345678"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl pl-9 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Tax and Banking */}
          <div className="space-y-4 pt-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              <CreditCard className="w-4 h-4 text-amber-500" />
              <span>2. Steuer- & Bankdaten (für Rechnungsfußzeile)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Steuernummer
                </label>
                <input
                  type="text"
                  value={formData.taxNumber}
                  onChange={(e) => handleInputChange('taxNumber', e.target.value)}
                  placeholder="z. B. 015/863/32211"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Umsatzsteuer-Identifikationsnummer (USt-IdNr.)
                </label>
                <input
                  type="text"
                  value={formData.vatId}
                  onChange={(e) => handleInputChange('vatId', e.target.value)}
                  placeholder="z. B. DE123456789"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none font-mono"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Bankname / Kreditinstitut
                </label>
                <input
                  type="text"
                  value={formData.bankName}
                  onChange={(e) => handleInputChange('bankName', e.target.value)}
                  placeholder="z. B. Deutsche Bank / Frankfurter Volksbank"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  IBAN
                </label>
                <input
                  type="text"
                  value={formData.iban}
                  onChange={(e) => handleInputChange('iban', e.target.value)}
                  placeholder="DE..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none font-mono font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  BIC / SWIFT
                </label>
                <input
                  type="text"
                  value={formData.bic}
                  onChange={(e) => handleInputChange('bic', e.target.value)}
                  placeholder="z. B. FFVBDEFF"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Company Logo */}
          <div className="space-y-4 pt-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              <Upload className="w-4 h-4 text-emerald-500" />
              <span>3. Firmenlogo (DIN 5008 Briefkopf)</span>
            </h3>

            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="w-48 h-20 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center p-2 shadow-inner overflow-hidden shrink-0">
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Logo Vorschau"
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-slate-400 font-medium">Kein Logo gewählt</span>
                )}
              </div>

              <div className="space-y-2 flex-1 text-center sm:text-left">
                <label className="inline-flex items-center space-x-2 px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer shadow-sm transition-all hover:scale-105">
                  <Upload className="w-4 h-4" />
                  <span>Logo-Datei auswählen</span>
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/jpg"
                    onChange={handleLogoFileChange}
                    className="hidden"
                  />
                </label>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Empfohlen: PNG mit transparentem Hintergrund (ca. 600×200 px). Max. 5 MB.
                </p>
              </div>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center space-x-2 px-8 py-3.5 bg-gradient-to-r from-brand-600 to-amber-500 hover:from-brand-500 hover:to-amber-400 text-white font-bold rounded-2xl shadow-lg transition-all hover:scale-105 disabled:opacity-50 text-sm"
            >
              <span>{isSaving ? 'Wird gespeichert...' : 'Firmendaten speichern & Loslegen'}</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
