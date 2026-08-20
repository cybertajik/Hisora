import React, { useState, useRef } from 'react';
import {
  Save,
  Building,
  CreditCard,
  FileText,
  Download,
  Upload,
  Database,
  ShieldCheck,
  Globe,
  ImageIcon,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { CompanySettings } from '../../types';
import { api } from '../../lib/api';
import { useToast } from '../common/Toast';
import { useTranslation, EU_LANGUAGES, OTHER_LANGUAGES } from '../../lib/i18n';

interface SettingsViewProps {
  settings: CompanySettings;
  onSettingsUpdated: (newSettings: CompanySettings) => void;
  onRefreshAllData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSettingsUpdated,
  onRefreshAllData,
}) => {
  const { showToast } = useToast();
  const { language, setLanguage, t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  // Form State
  const [companyName, setCompanyName] = useState(settings.companyName);
  const [ownerName, setOwnerName] = useState(settings.ownerName);
  const [street, setStreet] = useState(settings.street);
  const [houseNumber, setHouseNumber] = useState(settings.houseNumber || '');
  const [zip, setZip] = useState(settings.zip);
  const [city, setCity] = useState(settings.city);
  const [country, setCountry] = useState(settings.country || 'Deutschland');
  const [phone, setPhone] = useState(settings.phone);
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp || '');
  const [email, setEmail] = useState(settings.email);
  const [website, setWebsite] = useState(settings.website);
  const [taxNumber, setTaxNumber] = useState(settings.taxNumber);
  const [vatId, setVatId] = useState(settings.vatId);
  const [bankName, setBankName] = useState(settings.bankName);
  const [iban, setIban] = useState(settings.iban);
  const [bic, setBic] = useState(settings.bic);
  const [defaultPaymentTermsDays, setDefaultPaymentTermsDays] = useState(
    settings.defaultPaymentTermsDays
  );
  const [defaultNotes, setDefaultNotes] = useState(settings.defaultNotes || '');
  const [defaultPaymentTermsText, setDefaultPaymentTermsText] = useState(
    settings.defaultPaymentTermsText || ''
  );
  const [defaultVatRate, setDefaultVatRate] = useState(settings.defaultVatRate || 19);
  const [currentLogoUrl, setCurrentLogoUrl] = useState(settings.logoUrl || '/assets/logo.png');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const updated = await api.updateSettings({
        companyName,
        ownerName,
        street,
        houseNumber,
        zip,
        city,
        country,
        phone,
        whatsapp,
        email,
        website,
        taxNumber,
        vatId,
        bankName,
        iban,
        bic,
        defaultPaymentTermsDays: Number(defaultPaymentTermsDays),
        defaultNotes,
        defaultPaymentTermsText,
        defaultVatRate: Number(defaultVatRate),
        logoUrl: currentLogoUrl,
      });

      onSettingsUpdated(updated);
      showToast(t('common.savedSuccess', 'Einstellungen erfolgreich gespeichert!'), 'success');
    } catch (err: any) {
      showToast(err.message || 'Fehler beim Speichern', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Logo Upload Handler
  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Bitte wählen Sie eine gültige Bilddatei (PNG oder JPG) aus.', 'error');
      if (logoInputRef.current) logoInputRef.current.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('Die Datei ist zu groß (maximal 5 MB erlaubt).', 'error');
      if (logoInputRef.current) logoInputRef.current.value = '';
      return;
    }

    setIsUploadingLogo(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;
        try {
          const res = await api.uploadLogo(base64, file.name);
          setCurrentLogoUrl(res.logoUrl);
          onSettingsUpdated(res.data);
          showToast('Firmenlogo erfolgreich hochgeladen und in assets/ gespeichert!', 'success');
        } catch (err: any) {
          showToast(err.message || 'Fehler beim Hochladen des Logos', 'error');
        } finally {
          setIsUploadingLogo(false);
          if (logoInputRef.current) logoInputRef.current.value = '';
        }
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      showToast(err.message || 'Fehler beim Lesen der Datei', 'error');
      setIsUploadingLogo(false);
    }
  };

  // Backup Export
  const handleExportBackup = async () => {
    try {
      const blob = await api.exportBackup();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hisora_backup_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showToast('Datenbank-Backup erfolgreich heruntergeladen!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Fehler beim Exportieren des Backups', 'error');
    }
  };

  // Backup Import
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!confirm('Achtung: Dies stellt die Datenbank aus dem Backup wieder her. Fortfahren?')) {
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsRestoring(true);
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const res = await api.importBackup(json);
      showToast(res.message || 'Backup erfolgreich eingespielt!', 'success');
      onRefreshAllData();
    } catch (err: any) {
      showToast(err.message || 'Ungültige Backup-Datei', 'error');
    } finally {
      setIsRestoring(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 glass-panel p-6 rounded-3xl">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t('set.title', 'Einstellungen & Stammdaten')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t('set.subtitle', 'Firmendaten, Bankverbindung, Steuernummern & DIN 5008 Fußzeile')}
          </p>
        </div>

        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" />
          <span>SQLite Lokaler Speicher</span>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Language Selection: Clean with no side blue field, Title: Language */}
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <div className="flex items-center space-x-2 text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider border-b border-slate-200 dark:border-slate-800 pb-3">
            <Globe className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <span>Language</span>
          </div>

          <div className="max-w-xs">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {t('set.languageHint', 'Wählen Sie die Sprache für das gesamte Programm:')}
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as any)}
              className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 dark:text-white focus:border-brand-500 outline-none shadow-sm cursor-pointer"
            >
              <optgroup label={t('set.languageEuGroup', '🇪🇺 Amtssprachen der Europäischen Union (EU)')}>
                {EU_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.nativeName} ({lang.name})
                  </option>
                ))}
              </optgroup>
              <optgroup label={t('set.languageOtherGroup', '🌐 Weitere Sprachen')}>
                {OTHER_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.nativeName} ({lang.name})
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
        </div>

        {/* Company Logo Upload & Recommended Specs */}
        <div className="glass-panel p-6 rounded-3xl space-y-5">
          <div className="flex items-center space-x-2 text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider border-b border-slate-200 dark:border-slate-800 pb-3">
            <ImageIcon className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <span>{t('set.logoSection', 'Firmenlogo (DIN 5008 Briefkopf)')}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Logo Preview & Upload Button */}
            <div className="lg:col-span-5 space-y-3">
              <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {t('set.logoCurrent', 'Aktuelles Logo:')}
              </div>

              {/* Logo Preview Container */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-center min-h-[120px] max-h-[140px] overflow-hidden shadow-inner">
                {currentLogoUrl ? (
                  <img
                    src={currentLogoUrl}
                    alt={companyName}
                    className="max-h-24 max-w-full object-contain"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="text-xs text-slate-400 dark:text-slate-500 italic">
                    Kein Logo vorhanden
                  </div>
                )}
              </div>

              <div>
                <input
                  type="file"
                  ref={logoInputRef}
                  onChange={handleLogoFileChange}
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  disabled={isUploadingLogo}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-semibold shadow-md transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                >
                  <Upload className="w-4 h-4" />
                  <span>
                    {isUploadingLogo
                      ? 'Logo wird hochgeladen...'
                      : t('set.logoUpload', 'Neues Logo hochladen')}
                  </span>
                </button>
              </div>
            </div>

            {/* Right: Recommended Specs & Information */}
            <div className="lg:col-span-7 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 space-y-3">
              <div className="flex items-center space-x-1.5 font-bold text-slate-900 dark:text-white">
                <Info className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                <span>{t('set.logoRecommended', 'Empfohlene Spezifikationen & Format:')}</span>
              </div>

              <ul className="space-y-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900 dark:text-white">Format:</strong> PNG mit transparentem Hintergrund (beste Druckqualität) oder JPG/JPEG.
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900 dark:text-white">Abmessungen:</strong> ca. 600 × 200 px (Seitenverhältnis 3:1 bis 5:1) oder bis zu 1200 × 400 px für 300 DPI Druck.
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900 dark:text-white">Dateigröße:</strong> Maximal 5 MB.
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900 dark:text-white">Speicherort:</strong> Das Logo wird automatisch in den lokalen Ordner <code className="px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono text-[10px] text-slate-800 dark:text-slate-200">assets/logo.png</code> bzw. <code className="px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono text-[10px] text-slate-800 dark:text-slate-200">logo.jpg</code> abgelegt.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* 1. Company Profile */}
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <div className="flex items-center space-x-2 text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider border-b border-slate-200 dark:border-slate-800 pb-3">
            <Building className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <span>{t('set.companySection', '1. Unternehmensangaben & Kontaktdaten')}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                {t('set.companyName', 'Firmenname / Rechnungssteller *')}
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white focus:border-brand-500 outline-none shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                {t('set.ownerName', 'Inhaber / Geschäftsführer *')}
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                required
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-brand-500 outline-none shadow-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('set.street', 'Straße')}</label>
              <input
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-brand-500 outline-none shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('set.houseNumber', 'Hausnummer')}</label>
              <input
                type="text"
                value={houseNumber}
                onChange={(e) => setHouseNumber(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-brand-500 outline-none shadow-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('set.zip', 'PLZ')}</label>
              <input
                type="text"
                value={zip}
                onChange={(e) => setZip(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-brand-500 outline-none shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('set.city', 'Stadt')}</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-brand-500 outline-none shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('set.country', 'Land')}</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-brand-500 outline-none shadow-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('set.phone', 'Telefon')}</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-brand-500 outline-none shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('set.email', 'E-Mail')}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-brand-500 outline-none shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('set.website', 'Webseite')}</label>
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-brand-500 outline-none shadow-sm"
              />
            </div>
          </div>
        </div>

        {/* 2. Bank Details & Tax Identifiers */}
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <div className="flex items-center space-x-2 text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider border-b border-slate-200 dark:border-slate-800 pb-3">
            <CreditCard className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <span>{t('set.bankSection', '2. Bankverbindung & Steuerrecht')}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('set.bankName', 'Kreditinstitut')}</label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="Frankfurter Volksbank VVB"
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-brand-500 outline-none shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('set.iban', 'IBAN *')}</label>
              <input
                type="text"
                value={iban}
                onChange={(e) => setIban(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-semibold text-slate-900 dark:text-slate-100 focus:border-brand-500 outline-none shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('set.bic', 'BIC')}</label>
              <input
                type="text"
                value={bic}
                onChange={(e) => setBic(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-brand-500 outline-none shadow-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('set.taxNumber', 'Steuernummer')}</label>
              <input
                type="text"
                value={taxNumber}
                onChange={(e) => setTaxNumber(e.target.value)}
                placeholder="015/..."
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-brand-500 outline-none shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t('set.vatId', 'USt-IdNr.')}</label>
              <input
                type="text"
                value={vatId}
                onChange={(e) => setVatId(e.target.value)}
                placeholder="DE..."
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-semibold text-slate-900 dark:text-slate-100 focus:border-brand-500 outline-none shadow-sm"
              />
            </div>
          </div>
        </div>

        {/* 3. Defaults & Terms */}
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <div className="flex items-center space-x-2 text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider border-b border-slate-200 dark:border-slate-800 pb-3">
            <FileText className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <span>{t('set.defaultsSection', '3. Rechnungs-Voreinstellungen')}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                {t('set.defaultTerms', 'Standard-Zahlungsziel (Tage)')}
              </label>
              <input
                type="number"
                min="0"
                value={defaultPaymentTermsDays}
                onChange={(e) => setDefaultPaymentTermsDays(Number(e.target.value))}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-brand-500 outline-none shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                {t('set.defaultVat', 'Standard USt-Satz (%)')}
              </label>
              <select
                value={defaultVatRate}
                onChange={(e) => setDefaultVatRate(Number(e.target.value))}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-brand-500 outline-none shadow-sm"
              >
                <option value={19}>19% Standard</option>
                <option value={7}>7% Ermäßigt</option>
                <option value={0}>0% Steuerfrei</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              {t('set.defaultPaymentText', 'Standard-Zahlungsbedingungstext (auf Rechnung)')}
            </label>
            <textarea
              rows={2}
              value={defaultPaymentTermsText}
              onChange={(e) => setDefaultPaymentTermsText(e.target.value)}
              className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-brand-500 outline-none shadow-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              {t('set.defaultClosingNotes', 'Standard-Schlussbemerkung')}
            </label>
            <textarea
              rows={2}
              value={defaultNotes}
              onChange={(e) => setDefaultNotes(e.target.value)}
              className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-brand-500 outline-none shadow-sm"
            />
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center space-x-2 px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl text-sm font-bold shadow-md transition-all hover:scale-105 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? t('set.saving', 'Wird gespeichert...') : t('set.saveSettings', 'Einstellungen speichern')}</span>
          </button>
        </div>
      </form>

      {/* 4. Disaster Recovery & Backup */}
      <div className="glass-panel p-6 rounded-3xl space-y-4">
        <div className="flex items-center space-x-2 text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider border-b border-slate-200 dark:border-slate-800 pb-3">
          <Database className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{t('set.backupSection', '4. Lokale Datensicherung & Wiederherstellung (Disaster Recovery)')}</span>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {t('set.backupDescription', 'Exportieren Sie jederzeit ein vollständiges, portables JSON-Backup Ihrer lokalen SQLite Datenbank (Kunden, Rechnungen, Einstellungen, Nummernkreise). Dieses Backup kann auf jedem Rechner mit 1 Klick wiederhergestellt werden.')}
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <button
            type="button"
            onClick={handleExportBackup}
            className="flex items-center space-x-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-semibold shadow-md transition-all hover:scale-105"
          >
            <Download className="w-4 h-4" />
            <span>{t('set.backupExport', 'Vollständiges Backup exportieren (.json)')}</span>
          </button>

          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isRestoring}
              className="flex items-center space-x-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold transition-all shadow-sm disabled:opacity-50"
            >
              <Upload className="w-4 h-4 text-amber-500" />
              <span>{isRestoring ? t('set.restoring', 'Wiederherstellung läuft...') : t('set.backupImport', 'Backup wiederherstellen (.json)')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
