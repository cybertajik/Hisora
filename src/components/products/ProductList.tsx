import React, { useState, useMemo } from 'react';
import { Package, Plus, Search, Edit, Trash2 } from 'lucide-react';
import { Product } from '../../types';
import { formatEuro } from '../../lib/formatters';
import { api } from '../../lib/api';
import { useToast } from '../common/Toast';
import { Modal } from '../common/Modal';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { useTranslation } from '../../lib/i18n';

interface ProductListProps {
  products: Product[];
  onRefresh: () => void;
}

export const ProductList: React.FC<ProductListProps> = ({ products, onRefresh }) => {
  const { showToast } = useToast();
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<Product | null>(null);

  // Form State
  const [sku, setSku] = useState('');
  const [description, setDescription] = useState('');
  const [defaultPrice, setDefaultPrice] = useState<number | string>(0);
  const [defaultVatRate, setDefaultVatRate] = useState<number | string>(19);
  const [defaultUnit, setDefaultUnit] = useState('Stück');
  const [notes, setNotes] = useState('');

  const openCreateModal = () => {
    setEditingProduct(null);
    setSku('');
    setDescription('');
    setDefaultPrice(0);
    setDefaultVatRate(19);
    setDefaultUnit('Stück');
    setNotes('');
    setIsModalOpen(true);
  };

  const openEditModal = (prod: Product) => {
    setEditingProduct(prod);
    setSku(prod.sku || '');
    setDescription(prod.description);
    setDefaultPrice(prod.defaultPrice);
    setDefaultVatRate(prod.defaultVatRate);
    setDefaultUnit(prod.defaultUnit || 'Stück');
    setNotes(prod.notes || '');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      showToast('Beschreibung ist erforderlich.', 'error');
      return;
    }

    try {
      const payload: Partial<Product> = {
        sku: sku.trim() || null,
        description: description.trim(),
        defaultPrice: Number(defaultPrice) || 0,
        defaultVatRate: Number(defaultVatRate) || 19,
        defaultUnit: defaultUnit.trim() || 'Stück',
        notes: notes.trim() || null,
      };

      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
        showToast('Artikel aktualisiert!', 'success');
      } else {
        await api.createProduct(payload);
        showToast('Artikel angelegt!', 'success');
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
      await api.deleteProduct(deleteCandidate.id);
      showToast('Artikel gelöscht!', 'success');
      setDeleteCandidate(null);
      onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Fehler beim Löschen', 'error');
    }
  };

  const filteredProducts = useMemo(() => {
    if (!searchTerm.trim()) return products;
    const q = searchTerm.toLowerCase();
    return products.filter((p) => {
      return (
        (p.sku && p.sku.toLowerCase().includes(q)) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [products, searchTerm]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 glass-panel p-6 rounded-3xl">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t('prod.title', 'Artikel- & Leistungskatalog')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {products.length} {t('prod.subtitle', 'vordefinierte Positionen & Dienstleistungen')}
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl text-sm font-semibold shadow-md transition-all hover:scale-105"
        >
          <Plus className="w-4 h-4" />
          <span>{t('prod.addProduct', 'Artikel hinzufügen')}</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={t('prod.searchPlaceholder', 'Artikel suchen nach SKU oder Bezeichnung...')}
          className="w-full bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-brand-500 outline-none shadow-sm"
        />
      </div>

      {/* Products Table */}
      <div className="glass-panel rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-4">{t('prod.sku', 'Art.-Nr. (SKU)')}</th>
                <th className="py-3.5 px-4">{t('prod.description', 'Bezeichnung & Beschreibung')}</th>
                <th className="py-3.5 px-4">{t('prod.unit', 'Einheit')}</th>
                <th className="py-3.5 px-4 text-center">{t('prod.vatRate', 'USt %')}</th>
                <th className="py-3.5 px-4 text-right">{t('prod.price', 'Standardpreis (Netto)')}</th>
                <th className="py-3.5 px-4 text-right">{t('prod.actions', 'Aktionen')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    <Package className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-600 mb-2" />
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                      {t('prod.noProducts', 'Keine Artikel gefunden')}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((prod) => (
                  <tr key={prod.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs font-bold text-brand-600 dark:text-brand-400">
                      {prod.sku || '-'}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-white">{prod.description}</td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 dark:text-slate-400">
                      {prod.defaultUnit || 'Stück'}
                    </td>
                    <td className="py-3.5 px-4 text-center text-xs text-slate-600 dark:text-slate-300">
                      {prod.defaultVatRate}%
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                      {formatEuro(prod.defaultPrice)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => openEditModal(prod)}
                          className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                          title={t('prod.edit', 'Bearbeiten')}
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteCandidate(prod)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 dark:text-slate-500 dark:hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                          title={t('prod.delete', 'Löschen')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? t('prod.modalTitleEdit', 'Artikel bearbeiten') : t('prod.modalTitleNew', 'Neuen Artikel anlegen')}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              {t('prod.sku', 'Artikelnummer / SKU (optional)')}
            </label>
            <input
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="z. B. ART-101"
              className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              {t('prod.description', 'Bezeichnung / Positionsbeschreibung')} *
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="z. B. Warenschubladen Spirale rechts 55mm"
              className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                {t('prod.price', 'Standardpreis (€ Netto)')} *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={defaultPrice}
                onChange={(e) => setDefaultPrice(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 outline-none text-right"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                {t('prod.vatRate', 'USt-Satz')}
              </label>
              <select
                value={defaultVatRate}
                onChange={(e) => setDefaultVatRate(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none"
              >
                <option value={19}>19%</option>
                <option value={7}>7%</option>
                <option value={0}>0%</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                {t('prod.unit', 'Einheit')}
              </label>
              <input
                type="text"
                value={defaultUnit}
                onChange={(e) => setDefaultUnit(e.target.value)}
                placeholder="Stück"
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Interne Notiz (optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Lieferant, Einkaufsquelle..."
              className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-colors"
            >
              {t('common.cancel', 'Abbrechen')}
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl text-xs font-bold shadow-md transition-all hover:scale-105"
            >
              {editingProduct ? t('prod.save', 'Änderungen speichern') : t('prod.save', 'Artikel anlegen')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteCandidate)}
        onClose={() => setDeleteCandidate(null)}
        onConfirm={handleDeleteConfirm}
        title={t('prod.deleteTitle', 'Artikel löschen')}
        message={t('prod.deleteConfirm', 'Möchten Sie diesen Artikel wirklich löschen?')}
        confirmLabel={t('common.delete', 'Löschen')}
        cancelLabel={t('common.cancel', 'Abbrechen')}
        isDestructive
      />
    </div>
  );
};
