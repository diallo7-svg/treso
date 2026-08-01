import React, { useState } from 'react';
import { Account, Category, Transaction, TransactionType, TransactionStatus } from '../types';
import { X, ArrowRightLeft, Plus, DollarSign, FileText } from 'lucide-react';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (tx: Omit<Transaction, 'id'>) => void;
  accounts: Account[];
  categories: Category[];
  currency: string;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  accounts,
  categories,
  currency
}) => {
  const [type, setType] = useState<TransactionType>('ENCAISSEMENT');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [accountId, setAccountId] = useState<string>(accounts[0]?.id || '');
  const [destinationAccountId, setDestinationAccountId] = useState<string>(accounts[1]?.id || '');
  const [category, setCategory] = useState<string>(categories[0]?.name || 'Ventes & Prestations');
  const [subcategory, setSubcategory] = useState<string>('');
  const [entityName, setEntityName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [amount, setAmount] = useState<number | ''>('');
  const [feeAmount, setFeeAmount] = useState<number | ''>('');
  const [paymentMethod, setPaymentMethod] = useState<string>('Wave');
  const [reference, setReference] = useState<string>('');
  const [status, setStatus] = useState<TransactionStatus>('REALISE');
  const [hasReceipt, setHasReceipt] = useState<boolean>(true);
  const [receiptNote, setReceiptNote] = useState<string>('');

  if (!isOpen) return null;

  const currentCategoryObj = categories.find(c => c.name === category);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || amount <= 0) return;

    onSave({
      date,
      dueDate: status === 'PREVU' ? dueDate : date,
      accountId,
      destinationAccountId: type === 'TRANSFERT_INTERNE' ? destinationAccountId : undefined,
      type,
      category: type === 'TRANSFERT_INTERNE' ? 'Transfert Interne' : category,
      subcategory,
      entityName: type === 'TRANSFERT_INTERNE' ? 'Virement Propre' : entityName,
      description,
      amount: Number(amount),
      feeAmount: feeAmount ? Number(feeAmount) : 0,
      paymentMethod,
      reference,
      status,
      hasReceipt,
      receiptNote
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 border border-slate-100 my-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${
              type === 'ENCAISSEMENT' ? 'bg-emerald-50 text-emerald-600' :
              type === 'DECAISSEMENT' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
            }`}>
              {type === 'ENCAISSEMENT' && <Plus className="w-5 h-5" />}
              {type === 'DECAISSEMENT' && <DollarSign className="w-5 h-5" />}
              {type === 'TRANSFERT_INTERNE' && <ArrowRightLeft className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                {type === 'ENCAISSEMENT' ? 'Nouvel Encaissement (Entrée)' :
                 type === 'DECAISSEMENT' ? 'Nouveau Décaissement (Sortie)' :
                 'Transfert Interne (Ex: Banque ➔ Mobile Money)'}
              </h2>
              <p className="text-xs text-slate-500">Enregistrer une opération financière dans le journal</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Type Selector Buttons */}
          <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-xl text-sm font-medium">
            <button
              type="button"
              onClick={() => setType('ENCAISSEMENT')}
              className={`py-2 rounded-lg transition-all ${
                type === 'ENCAISSEMENT' ? 'bg-emerald-600 text-white shadow-sm font-semibold' : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              + Entrée (Encaissement)
            </button>
            <button
              type="button"
              onClick={() => setType('DECAISSEMENT')}
              className={`py-2 rounded-lg transition-all ${
                type === 'DECAISSEMENT' ? 'bg-rose-600 text-white shadow-sm font-semibold' : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              - Sortie (Décaissement)
            </button>
            <button
              type="button"
              onClick={() => setType('TRANSFERT_INTERNE')}
              className={`py-2 rounded-lg transition-all ${
                type === 'TRANSFERT_INTERNE' ? 'bg-blue-600 text-white shadow-sm font-semibold' : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              ⇄ Transfert Interne
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Amount */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Montant Opération ({currency}) *</label>
              <input
                type="number"
                required
                min="1"
                placeholder="Ex: 50000"
                value={amount}
                onChange={e => setAmount(e.target.value ? Number(e.target.value) : '')}
                className="w-full px-3 py-2 text-base font-bold text-slate-900 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            {/* Fee Amount (Mobile Money / Bank fee) */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Frais de transaction ({currency})</label>
              <input
                type="number"
                min="0"
                placeholder="Ex: 500 (Wave/OM/Moov/Frais banque)"
                value={feeAmount}
                onChange={e => setFeeAmount(e.target.value ? Number(e.target.value) : '')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Account Source */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {type === 'TRANSFERT_INTERNE' ? 'Compte Source (Débit)' : 'Compte Concerné'} *
              </label>
              <select
                value={accountId}
                onChange={e => setAccountId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>
                    [{acc.type}] {acc.name} ({acc.currentBalance.toLocaleString('fr-FR')} {currency})
                  </option>
                ))}
              </select>
            </div>

            {/* Account Destination (For Transfer) */}
            {type === 'TRANSFERT_INTERNE' ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Compte Destination (Crédit) *</label>
                <select
                  value={destinationAccountId}
                  onChange={e => setDestinationAccountId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  {accounts.filter(a => a.id !== accountId).map(acc => (
                    <option key={acc.id} value={acc.id}>
                      [{acc.type}] {acc.name} ({acc.currentBalance.toLocaleString('fr-FR')} {currency})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mode de Règlement</label>
                <select
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="Wave">Wave</option>
                  <option value="Orange Money">Orange Money</option>
                  <option value="Moov Money">Moov Money (Flooz)</option>
                  <option value="MTN MoMo">MTN Mobile Money</option>
                  <option value="Espèces">Espèces (Caisse)</option>
                  <option value="Virement">Virement Bancaire</option>
                  <option value="Chèque">Chèque Bancaire</option>
                  <option value="Carte">Carte Bancaire / TPE</option>
                </select>
              </div>
            )}
          </div>

          {/* Categories */}
          {type !== 'TRANSFERT_INTERNE' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Catégorie *</label>
                <select
                  value={category}
                  onChange={e => {
                    setCategory(e.target.value);
                    const catObj = categories.find(c => c.name === e.target.value);
                    if (catObj && catObj.subcategories.length > 0) {
                      setSubcategory(catObj.subcategories[0]);
                    }
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Sous-catégorie</label>
                <select
                  value={subcategory}
                  onChange={e => setSubcategory(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="">-- Choisir sous-catégorie --</option>
                  {currentCategoryObj?.subcategories.map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Entity / Partner Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tiers / Client / Fournisseur</label>
              <input
                type="text"
                placeholder="Ex: Client ABC, Papeterie Teranga..."
                value={entityName}
                onChange={e => setEntityName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            {/* Reference */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Référence / N° Reçu / ID MM</label>
              <input
                type="text"
                placeholder="Ex: WAVE-88201, Reçu #042, Chèque 882"
                value={reference}
                onChange={e => setReference(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Libellé détaillé de l opération *</label>
            <input
              type="text"
              required
              placeholder="Ex: Règlement facture F-2026-092 ou Achat ramette papier"
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Status & Dates */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Statut de l Opération</label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as TransactionStatus)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium"
              >
                <option value="REALISE">Réalisé (Encaissé / Décaissement effectif)</option>
                <option value="PREVU">Prévu (Échéancier / Engagé futur)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date d opération</label>
              <input
                type="date"
                required
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            {status === 'PREVU' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Date d écheance prévue *</label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none text-emerald-700 font-medium"
                />
              </div>
            )}
          </div>

          {/* Receipt compliance */}
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-600" />
              <div>
                <span className="text-xs font-semibold text-slate-800">Justificatif disponible ?</span>
                <p className="text-[11px] text-slate-500">Facture, ticket de caisse ou capture de transfert Mobile Money</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={hasReceipt}
                onChange={e => setHasReceipt(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
            </label>
          </div>

          {!hasReceipt && (
            <div>
              <label className="block text-xs font-semibold text-amber-700 mb-1">Motif absence de justificatif</label>
              <input
                type="text"
                placeholder="Ex: Reçu en attente du fournisseur..."
                value={receiptNote}
                onChange={e => setReceiptNote(e.target.value)}
                className="w-full px-3 py-2 border border-amber-300 bg-amber-50 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none text-amber-900"
              />
            </div>
          )}

          {/* Action Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 shadow-md transition-all"
            >
              Enregistrer l Opération
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
