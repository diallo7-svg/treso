import React from 'react';
import { Account, Transaction } from '../types';
import { X, FileSpreadsheet, Download, Printer } from 'lucide-react';
import { formatCurrency } from '../lib/cashFlowEngine';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
  accounts: Account[];
  currency: string;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  transactions,
  accounts,
  currency
}) => {
  if (!isOpen) return null;

  const exportCSV = () => {
    const headers = [
      'ID', 'Date', 'Date Echeance', 'Compte', 'Type', 'Categorie',
      'Sous-categorie', 'Tiers', 'Libelle', 'Montant', 'Frais',
      'Mode', 'Reference', 'Statut', 'Justificatif'
    ];

    const rows = transactions.map(t => {
      const acc = accounts.find(a => a.id === t.accountId);
      return [
        t.id,
        t.date,
        t.dueDate || '',
        `"${acc?.name || ''}"`,
        t.type,
        `"${t.category}"`,
        `"${t.subcategory || ''}"`,
        `"${t.entityName || ''}"`,
        `"${t.description.replace(/"/g, '""')}"`,
        t.amount,
        t.feeAmount || 0,
        t.paymentMethod,
        `"${t.reference}"`,
        t.status,
        t.hasReceipt ? 'OUI' : 'NON'
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `journal_tresorerie_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-lg">Exporter Rapport & Journal</h3>
              <p className="text-xs text-slate-500">Exporter pour Excel, Google Sheets ou impression PDF</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-6 space-y-4 text-xs">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between mb-1 font-bold text-slate-800">
              <span>Nombre total de transactions :</span>
              <span className="text-emerald-700 font-extrabold">{transactions.length}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Nombre de comptes :</span>
              <span>{accounts.length}</span>
            </div>
          </div>

          <button
            onClick={exportCSV}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Télécharger le Journal Complet (Format Excel / CSV)
          </button>

          <button
            onClick={handlePrint}
            className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Imprimer Fiche de Synthèse (PDF)
          </button>
        </div>
      </div>
    </div>
  );
};
