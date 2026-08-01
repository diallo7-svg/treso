import React, { useState } from 'react';
import { Account, Transaction } from '../types';
import { X, FileSpreadsheet, Download, Printer, Database, Zap, CheckCircle2, Globe, ExternalLink } from 'lucide-react';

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
  const [autoExportEnabled, setAutoExportEnabled] = useState<boolean>(() => {
    return localStorage.getItem('auto_export_enabled') === 'true';
  });
  const [downloadSuccessMessage, setDownloadSuccessMessage] = useState<string | null>(null);
  const [showVercelGuide, setShowVercelGuide] = useState(false);

  if (!isOpen) return null;

  const toggleAutoExport = () => {
    const newValue = !autoExportEnabled;
    setAutoExportEnabled(newValue);
    localStorage.setItem('auto_export_enabled', String(newValue));
    if (newValue) {
      setDownloadSuccessMessage('Téléchargement automatique activé ! Le journal sera sauvegardé automatiquement.');
      setTimeout(() => setDownloadSuccessMessage(null), 3000);
    }
  };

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
    link.setAttribute('download', `tresorerie_pro_journal_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccessMessage('Fichier Excel / CSV téléchargé automatiquement avec succès !');
    setTimeout(() => setDownloadSuccessMessage(null), 3500);
  };

  const exportJSONBackup = () => {
    const data = {
      exportDate: new Date().toISOString(),
      currency,
      accounts,
      transactions
    };
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sauvegarde_tresorerie_auto_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadSuccessMessage('Sauvegarde complète au format JSON téléchargée avec succès !');
    setTimeout(() => setDownloadSuccessMessage(null), 3500);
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
              <h3 className="font-bold text-slate-800 text-lg">Exporter & Téléchargement Automatique</h3>
              <p className="text-xs text-slate-500">Exporter pour Excel, Google Sheets, JSON Backup ou impression PDF</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {downloadSuccessMessage && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{downloadSuccessMessage}</span>
          </div>
        )}

        <div className="py-5 space-y-4 text-xs">
          {/* Automatic Download Toggle Section */}
          <div className="p-4 bg-slate-900 text-white rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-100">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Mode Téléchargement Automatique</span>
              </div>
              <button
                type="button"
                onClick={toggleAutoExport}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  autoExportEnabled ? 'bg-emerald-500' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    autoExportEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              {autoExportEnabled
                ? '🟢 Activé : Un téléchargement automatique du journal Excel/CSV est déclenché lors des modifications de trésorerie.'
                : '⚪ Désactivé : Cliquez ci-dessous pour déclencher manuellement le téléchargement immédiat des rapports.'}
            </p>
          </div>

          {/* Vercel Hosting Box */}
          <div className="p-4 bg-slate-950 text-white rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-white">
                <Globe className="w-4 h-4 text-emerald-400" />
                <span>Hébergement Automatique Vercel</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold">
                Config. Prête (`vercel.json`)
              </span>
            </div>

            <p className="text-[11px] text-slate-300 leading-relaxed">
              L application inclut le fichier <code className="bg-slate-800 px-1 rounded text-emerald-300">vercel.json</code> préconfiguré pour un déploiement instantané et automatique sur <strong>Vercel</strong> avec domaine SSL gratuit.
            </p>

            <div className="pt-1 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowVercelGuide(!showVercelGuide)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                {showVercelGuide ? 'Masquer le Guide' : 'Voir Guide Vercel'}
              </button>
              <a
                href="https://vercel.com/new"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-lg text-xs flex items-center gap-1.5 transition-all ml-auto"
              >
                Déployer sur Vercel
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {showVercelGuide && (
              <div className="mt-3 p-3 bg-slate-900 rounded-lg border border-slate-800 text-[11px] text-slate-300 space-y-2 animate-fadeIn">
                <div className="font-bold text-emerald-400">🚀 Déploiement Vercel en 30 secondes :</div>
                <ol className="list-decimal pl-4 space-y-1.5 text-slate-300">
                  <li>Exportez ou pchez le projet sur GitHub (menu Paramètres/GitHub).</li>
                  <li>Rendez-vous sur <a href="https://vercel.com/new" target="_blank" rel="noreferrer" className="text-emerald-400 underline">vercel.com/new</a> et sélectionnez votre dépôt.</li>
                  <li>Vercel lira automatiquement le fichier <code className="bg-slate-800 px-1 rounded text-emerald-300">vercel.json</code> et configurera Vite.</li>
                  <li>Cliquez sur <strong>Deploy</strong> : Votre application web est en ligne avec un lien public HTTPS permanent !</li>
                </ol>
              </div>
            )}
          </div>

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

          <div className="space-y-2">
            <button
              onClick={exportCSV}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Télécharger Automatiquement le Journal (Excel / CSV)
            </button>

            <button
              onClick={exportJSONBackup}
              className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Database className="w-4 h-4 text-emerald-400" />
              Télécharger Sauvegarde Automatique Complète (.JSON)
            </button>

            <button
              onClick={handlePrint}
              className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl flex items-center justify-center gap-2 border border-slate-300 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Imprimer la Fiche de Synthèse (PDF)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

