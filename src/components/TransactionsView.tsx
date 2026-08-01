import React, { useState } from 'react';
import { Account, Transaction, Category } from '../types';
import { formatCurrency } from '../lib/cashFlowEngine';
import {
  Search,
  Filter,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRightLeft,
  FileCheck,
  FileX,
  CheckCircle2,
  Trash2,
  Edit2,
  Calendar,
  AlertCircle
} from 'lucide-react';

interface TransactionsViewProps {
  transactions: Transaction[];
  accounts: Account[];
  categories: Category[];
  currency: string;
  onNewTransaction: () => void;
  onUpdateStatus: (id: string, status: 'REALISE' | 'PREVU') => void;
  onDeleteTransaction: (id: string) => void;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  transactions,
  accounts,
  categories,
  currency,
  onNewTransaction,
  onUpdateStatus,
  onDeleteTransaction
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [missingReceiptOnly, setMissingReceiptOnly] = useState(false);

  const filtered = transactions.filter(tx => {
    const matchesAccount = selectedAccountId === 'ALL' || tx.accountId === selectedAccountId || tx.destinationAccountId === selectedAccountId;
    const matchesType = selectedType === 'ALL' || tx.type === selectedType;
    const matchesStatus = selectedStatus === 'ALL' || tx.status === selectedStatus;
    const matchesReceipt = !missingReceiptOnly || (tx.type === 'DECAISSEMENT' && tx.status === 'REALISE' && !tx.hasReceipt);

    const q = searchTerm.toLowerCase();
    const matchesSearch = !q ||
      tx.description.toLowerCase().includes(q) ||
      tx.entityName.toLowerCase().includes(q) ||
      tx.category.toLowerCase().includes(q) ||
      tx.reference.toLowerCase().includes(q) ||
      tx.paymentMethod.toLowerCase().includes(q);

    return matchesAccount && matchesType && matchesStatus && matchesReceipt && matchesSearch;
  });

  return (
    <div className="space-y-4">
      {/* Search & Filter Header Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher par libellé, client, fournisseur, référence Wave/N° reçu..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Account Filter */}
          <select
            value={selectedAccountId}
            onChange={e => setSelectedAccountId(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="ALL">Tous les comptes</option>
            {accounts.map(acc => (
              <option key={acc.id} value={acc.id}>[{acc.type}] {acc.name}</option>
            ))}
          </select>

          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={e => setSelectedType(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="ALL">Tous les types (In/Out)</option>
            <option value="ENCAISSEMENT">Encaissements (+)</option>
            <option value="DECAISSEMENT">Décaissements (-)</option>
            <option value="TRANSFERT_INTERNE">Transferts Internes (⇄)</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={e => setSelectedStatus(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="ALL">Tous les statuts</option>
            <option value="REALISE">Réalisé (Effectif)</option>
            <option value="PREVU">Prévu (Échéancier)</option>
          </select>

          {/* Missing Receipt Toggle */}
          <button
            onClick={() => setMissingReceiptOnly(!missingReceiptOnly)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
              missingReceiptOnly
                ? 'bg-amber-500 text-slate-950 border-amber-600 font-bold'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <FileX className="w-3.5 h-3.5" />
            <span>Justificatifs manquants</span>
          </button>

          {/* Add Button */}
          <button
            onClick={onNewTransaction}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Nouvelle Saisie
          </button>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-900 text-slate-200 font-semibold border-b border-slate-800">
                <th className="p-3.5 w-24">Date</th>
                <th className="p-3.5">Compte / Mode</th>
                <th className="p-3.5">Tiers / Client / Fdr</th>
                <th className="p-3.5">Catégorie</th>
                <th className="p-3.5">Libellé & Référence</th>
                <th className="p-3.5 text-right">Montant ({currency})</th>
                <th className="p-3.5 text-center">Justificatif</th>
                <th className="p-3.5 text-center">Statut</th>
                <th className="p-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-500">
                    <AlertCircle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    Aucune opération ne correspond à vos filtres.
                  </td>
                </tr>
              ) : (
                filtered.map(tx => {
                  const account = accounts.find(a => a.id === tx.accountId);
                  const destAccount = tx.destinationAccountId ? accounts.find(a => a.id === tx.destinationAccountId) : null;

                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Date */}
                      <td className="p-3.5 font-medium text-slate-700 whitespace-nowrap">
                        {tx.date}
                        {tx.status === 'PREVU' && tx.dueDate && (
                          <div className="text-[10px] text-amber-600 font-bold flex items-center gap-0.5">
                            <Calendar className="w-3 h-3" />
                            Échéance: {tx.dueDate}
                          </div>
                        )}
                      </td>

                      {/* Account & Payment Method */}
                      <td className="p-3.5 whitespace-nowrap">
                        <div className="font-bold text-slate-800">
                          {tx.type === 'TRANSFERT_INTERNE' ? (
                            <span className="text-blue-700 font-semibold flex items-center gap-1">
                              {account?.name} ➔ {destAccount?.name}
                            </span>
                          ) : (
                            account?.name
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {tx.paymentMethod}
                        </div>
                      </td>

                      {/* Tiers / Partner */}
                      <td className="p-3.5 font-semibold text-slate-800 whitespace-nowrap">
                        {tx.entityName || '-'}
                      </td>

                      {/* Category */}
                      <td className="p-3.5 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                          {tx.category}
                        </span>
                        {tx.subcategory && (
                          <div className="text-[10px] text-slate-500 mt-0.5">{tx.subcategory}</div>
                        )}
                      </td>

                      {/* Description & Reference */}
                      <td className="p-3.5">
                        <div className="font-medium text-slate-900">{tx.description}</div>
                        {tx.reference && (
                          <div className="text-[10px] text-slate-500 font-mono">Réf: {tx.reference}</div>
                        )}
                      </td>

                      {/* Amount */}
                      <td className="p-3.5 text-right whitespace-nowrap">
                        <div className={`font-black text-sm ${
                          tx.type === 'ENCAISSEMENT' ? 'text-emerald-600' :
                          tx.type === 'DECAISSEMENT' ? 'text-rose-600' : 'text-blue-600'
                        }`}>
                          {tx.type === 'ENCAISSEMENT' ? '+' : '-'}{formatCurrency(tx.amount, currency)}
                        </div>
                        {tx.feeAmount ? (
                          <div className="text-[10px] text-slate-400">
                            Frais: {formatCurrency(tx.feeAmount, currency)}
                          </div>
                        ) : null}
                      </td>

                      {/* Receipt Status */}
                      <td className="p-3.5 text-center whitespace-nowrap">
                        {tx.hasReceipt ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                            <FileCheck className="w-3 h-3" /> Reçu Joint
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200" title={tx.receiptNote || 'Pas de justificatif'}>
                            <FileX className="w-3 h-3" /> Manquant
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="p-3.5 text-center whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black tracking-wide ${
                          tx.status === 'REALISE'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}>
                          {tx.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          {tx.status === 'PREVU' && (
                            <button
                              onClick={() => onUpdateStatus(tx.id, 'REALISE')}
                              className="px-2 py-1 bg-emerald-600 text-white rounded text-[10px] font-bold hover:bg-emerald-500 flex items-center gap-1"
                              title="Valider l encaissement/décaissement effectif"
                            >
                              <CheckCircle2 className="w-3 h-3" /> Encaissé / Payé
                            </button>
                          )}

                          <button
                            onClick={() => onDeleteTransaction(tx.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded"
                            title="Supprimer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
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
