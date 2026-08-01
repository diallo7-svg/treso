import React, { useState } from 'react';
import { Account, AccountType, Transaction } from '../types';
import { formatCurrency } from '../lib/cashFlowEngine';
import {
  Building2,
  Smartphone,
  Wallet,
  ShieldAlert,
  Sliders,
  CheckCircle2,
  RefreshCw,
  PlusCircle,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  X
} from 'lucide-react';

interface AccountsViewProps {
  accounts: Account[];
  transactions: Transaction[];
  currency: string;
  onUpdateAccountThresholds: (id: string, min: number, max?: number) => void;
  onReconcileAccount: (id: string, realBalance: number) => void;
  onAddAccount?: (acc: Omit<Account, 'id' | 'currentBalance'>) => void;
}

export const AccountsView: React.FC<AccountsViewProps> = ({
  accounts,
  transactions,
  currency,
  onUpdateAccountThresholds,
  onReconcileAccount,
  onAddAccount
}) => {
  const [selectedAccountId, setSelectedAccountId] = useState<string>(accounts[0]?.id || '');
  const [realBalanceInput, setRealBalanceInput] = useState<number | ''>('');
  const [editingThresholdAccountId, setEditingThresholdAccountId] = useState<string | null>(null);
  const [minThresholdInput, setMinThresholdInput] = useState<number>(0);
  const [maxThresholdInput, setMaxThresholdInput] = useState<number>(0);

  // New Account Modal state
  const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState(false);
  const [newAccName, setNewAccName] = useState('');
  const [newAccType, setNewAccType] = useState<AccountType>('MOBILE_MONEY');
  const [newAccProvider, setNewAccProvider] = useState('Moov Money');
  const [newAccNumber, setNewAccNumber] = useState('');
  const [newAccInitialBalance, setNewAccInitialBalance] = useState<number | ''>('');
  const [newAccMinThreshold, setNewAccMinThreshold] = useState<number | ''>(100000);

  const selectedAccount = accounts.find(a => a.id === selectedAccountId) || accounts[0];

  const discrepancy = typeof realBalanceInput === 'number' && selectedAccount
    ? realBalanceInput - selectedAccount.currentBalance
    : null;

  const handleApplyReconciliation = () => {
    if (typeof realBalanceInput === 'number' && selectedAccount) {
      onReconcileAccount(selectedAccount.id, realBalanceInput);
      setRealBalanceInput('');
      alert(`Rapprochement effectué avec succès pour ${selectedAccount.name}. L écart a été ajusté dans le journal.`);
    }
  };

  const handleSaveThresholds = (accId: string) => {
    onUpdateAccountThresholds(accId, minThresholdInput, maxThresholdInput || undefined);
    setEditingThresholdAccountId(null);
  };

  const handleCreateAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName || newAccInitialBalance === '') return;

    if (onAddAccount) {
      onAddAccount({
        name: newAccName,
        type: newAccType,
        provider: newAccProvider,
        accountNumber: newAccNumber,
        initialBalance: Number(newAccInitialBalance),
        minThreshold: Number(newAccMinThreshold || 0)
      });
    }

    setIsAddAccountModalOpen(false);
    setNewAccName('');
    setNewAccNumber('');
    setNewAccInitialBalance('');
  };

  return (
    <div className="space-y-6">
      {/* Header with Add Account Button */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Gestion des Comptes de Trésorerie</h2>
          <p className="text-xs text-slate-500">Comptes bancaires, wallets Mobile Money (Moov, Wave, OM, MTN) et caisses physiques</p>
        </div>
        <button
          onClick={() => setIsAddAccountModalOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-xs transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          Nouveau Compte
        </button>
      </div>

      {/* Accounts List Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Banque Section */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">Comptes Bancaires</h3>
              <p className="text-xs text-slate-500">Ecobank, SGBS, BOA, CBAO...</p>
            </div>
          </div>

          <div className="space-y-3">
            {accounts.filter(a => a.type === 'BANQUE').map(acc => (
              <div
                key={acc.id}
                onClick={() => {
                  setSelectedAccountId(acc.id);
                  setRealBalanceInput('');
                }}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  selectedAccountId === acc.id
                    ? 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-500/20'
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>{acc.name}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{acc.accountNumber}</span>
                </div>
                <div className="text-lg font-black text-slate-900 mt-1">
                  {formatCurrency(acc.currentBalance, currency)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile Money Section */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">Mobile Money</h3>
              <p className="text-xs text-slate-500">Moov Money, Wave, Orange Money, MTN...</p>
            </div>
          </div>

          <div className="space-y-3">
            {accounts.filter(a => a.type === 'MOBILE_MONEY').map(acc => (
              <div
                key={acc.id}
                onClick={() => {
                  setSelectedAccountId(acc.id);
                  setRealBalanceInput('');
                }}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  selectedAccountId === acc.id
                    ? 'border-amber-500 bg-amber-50/50 ring-2 ring-amber-500/20'
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <div className="flex items-center gap-1.5">
                    <span>{acc.name}</span>
                    {acc.provider && (
                      <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-amber-100 text-amber-900">
                        {acc.provider}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">{acc.accountNumber}</span>
                </div>
                <div className="text-lg font-black text-slate-900 mt-1">
                  {formatCurrency(acc.currentBalance, currency)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Caisse Section */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">Caisse Espèces</h3>
              <p className="text-xs text-slate-500">Billetage & Petite caisse physique</p>
            </div>
          </div>

          <div className="space-y-3">
            {accounts.filter(a => a.type === 'CAISSE').map(acc => (
              <div
                key={acc.id}
                onClick={() => {
                  setSelectedAccountId(acc.id);
                  setRealBalanceInput('');
                }}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  selectedAccountId === acc.id
                    ? 'border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>{acc.name}</span>
                  <span className="text-[10px] text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded font-bold">
                    Physique
                  </span>
                </div>
                <div className="text-lg font-black text-slate-900 mt-1">
                  {formatCurrency(acc.currentBalance, currency)}
                </div>
                {acc.maxThreshold && (
                  <div className="text-[10px] text-slate-500 mt-1">
                    Plafond sécurité: {acc.maxThreshold.toLocaleString('fr-FR')} {currency}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reconciliation Module for Selected Account */}
      {selectedAccount && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Reconciliation Input Box */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-emerald-600" />
                Module de Rapprochement : {selectedAccount.name}
              </h3>
              <span className="text-xs font-bold px-2 py-0.5 bg-slate-100 text-slate-700 rounded-lg">
                {selectedAccount.type}
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Saisissez le solde réel constaté (comptage physique de la caisse ou relevé d application Wave / Banque) pour vérifier et régulariser l écart.
            </p>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 block">Solde Théorique (Logiciel)</span>
                  <span className="text-base font-extrabold text-slate-900">
                    {formatCurrency(selectedAccount.currentBalance, currency)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Seuil de Sécurité Min.</span>
                  <span className="text-base font-extrabold text-amber-700">
                    {formatCurrency(selectedAccount.minThreshold, currency)}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Solde Réel / Constaté sur Relevé ou Caisse ({currency})
                </label>
                <input
                  type="number"
                  placeholder="Ex: 850000"
                  value={realBalanceInput}
                  onChange={e => setRealBalanceInput(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-base font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              {discrepancy !== null && (
                <div className={`p-4 rounded-xl border text-xs font-semibold ${
                  discrepancy === 0
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : discrepancy < 0
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : 'bg-blue-50 border-blue-200 text-blue-900'
                }`}>
                  <div className="flex items-center justify-between">
                    <span>Écart de Rapprochement :</span>
                    <span className="text-sm font-extrabold">
                      {discrepancy > 0 ? '+' : ''}{formatCurrency(discrepancy, currency)}
                    </span>
                  </div>
                  <p className="text-[11px] font-normal mt-1 opacity-90">
                    {discrepancy === 0
                      ? ' Conforme ! Le solde théorique correspond parfaitement au solde réel.'
                      : discrepancy < 0
                      ? '⚠️ Manquant constaté (Déficit). Cliquer sur Régulariser pour enregistrer une sortie d écart.'
                      : ' En surplus constaté (Excédent). Cliquer sur Régulariser pour enregistrer une entrée d écart.'}
                  </p>

                  {discrepancy !== 0 && (
                    <button
                      onClick={handleApplyReconciliation}
                      className="mt-3 w-full py-2 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 transition-all text-xs"
                    >
                      Ajuster le solde et générer l écriture d écart
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Account Safety Settings & Thresholds */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  Règles & Seuils d Alerte
                </h4>
                <button
                  onClick={() => {
                    setEditingThresholdAccountId(selectedAccount.id);
                    setMinThresholdInput(selectedAccount.minThreshold);
                    setMaxThresholdInput(selectedAccount.maxThreshold || 0);
                  }}
                  className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-1"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  Modifier Seuils
                </button>
              </div>

              {editingThresholdAccountId === selectedAccount.id ? (
                <div className="space-y-3 text-xs bg-white p-4 rounded-xl border border-slate-200">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Seuil Min. d Alerte Solde Bas ({currency})</label>
                    <input
                      type="number"
                      value={minThresholdInput}
                      onChange={e => setMinThresholdInput(Number(e.target.value))}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                    />
                  </div>

                  {selectedAccount.type === 'CAISSE' && (
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Plafond Max. de Sécurité Caisse ({currency})</label>
                      <input
                        type="number"
                        value={maxThresholdInput}
                        onChange={e => setMaxThresholdInput(Number(e.target.value))}
                        className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                      />
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      onClick={() => handleSaveThresholds(selectedAccount.id)}
                      className="px-3 py-1.5 bg-emerald-600 text-white font-bold rounded-lg"
                    >
                      Sauvegarder
                    </button>
                    <button
                      onClick={() => setEditingThresholdAccountId(null)}
                      className="px-3 py-1.5 text-slate-500 font-semibold"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-white rounded-xl border border-slate-200">
                    <span className="text-slate-500 block">Seuil d Alerte Solde Bas</span>
                    <span className="text-sm font-bold text-slate-800">
                      {formatCurrency(selectedAccount.minThreshold, currency)}
                    </span>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Déclenche une alerte dès que le solde disponible passe sous ce niveau.
                    </p>
                  </div>

                  {selectedAccount.type === 'CAISSE' && selectedAccount.maxThreshold && (
                    <div className="p-3 bg-white rounded-xl border border-slate-200">
                      <span className="text-slate-500 block">Plafond Maximal Caisse</span>
                      <span className="text-sm font-bold text-slate-800">
                        {formatCurrency(selectedAccount.maxThreshold, currency)}
                      </span>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        Évite d accumuler trop d espèces physiques en caisse (sécurité vol / perte).
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] text-slate-500">
              💡 <strong>Règle de gestion :</strong> Pour Mobile Money (Moov, Wave, OM, MTN), veillez à comptabiliser systématiquement les frais de retrait/transfert (1% à 2%) dans la catégorie <em>"Frais Financiers & Mobile Money"</em>.
            </div>
          </div>
        </div>
      )}

      {/* Add New Account Modal */}
      {isAddAccountModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-base">Nouveau Compte de Trésorerie</h3>
                  <p className="text-xs text-slate-500">Créer un wallet Moov, OM, Wave, Banque ou Caisse</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddAccountModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAccountSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Type de Compte *</label>
                <select
                  value={newAccType}
                  onChange={e => {
                    const t = e.target.value as AccountType;
                    setNewAccType(t);
                    if (t === 'MOBILE_MONEY') setNewAccProvider('Moov Money');
                    else if (t === 'BANQUE') setNewAccProvider('Ecobank');
                    else setNewAccProvider('Caisse Physique');
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="MOBILE_MONEY">Mobile Money (Moov, Wave, Orange, MTN)</option>
                  <option value="BANQUE">Compte Bancaire (Ecobank, SGBS, BOA, etc.)</option>
                  <option value="CAISSE">Caisse Espèces (Billetage)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Intitulé du Compte *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Moov Money Flooz Pro, Compte BOA, Caisse N°2"
                  value={newAccName}
                  onChange={e => setNewAccName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Fournisseur / Opérateur</label>
                  <input
                    type="text"
                    placeholder="Moov Money, Wave, Orange..."
                    value={newAccProvider}
                    onChange={e => setNewAccProvider(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">N° Compte / Téléphone</label>
                  <input
                    type="text"
                    placeholder="Ex: +221 70 000 00 00"
                    value={newAccNumber}
                    onChange={e => setNewAccNumber(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Solde Initial ({currency}) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="Ex: 250000"
                    value={newAccInitialBalance}
                    onChange={e => setNewAccInitialBalance(e.target.value ? Number(e.target.value) : '')}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Seuil Min. d Alerte ({currency})</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Ex: 50000"
                    value={newAccMinThreshold}
                    onChange={e => setNewAccMinThreshold(e.target.value ? Number(e.target.value) : '')}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddAccountModalOpen(false)}
                  className="px-4 py-2 text-slate-600 font-semibold hover:bg-slate-100 rounded-xl"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 shadow-sm"
                >
                  Créer le Compte
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
