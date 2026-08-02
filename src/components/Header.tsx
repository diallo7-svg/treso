import React from 'react';
import {
  LayoutDashboard,
  ReceiptText,
  Wallet,
  TrendingUp,
  Bell,
  BookOpen,
  PlusCircle,
  Download,
  AlertTriangle,
  CheckSquare,
  FileCheck
} from 'lucide-react';
import { formatCurrency } from '../lib/cashFlowEngine';
import { CashAlert } from '../types';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currency: string;
  setCurrency: (cur: string) => void;
  totalLiquidity: number;
  alerts: CashAlert[];
  onNewTransaction: () => void;
  onOpenExport: () => void;
  onOpenChecklist: () => void;
  onOpenReceipt: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  currency,
  setCurrency,
  totalLiquidity,
  alerts,
  onNewTransaction,
  onOpenExport,
  onOpenChecklist,
  onOpenReceipt
}) => {
  const unresolvedAlertsCount = alerts.filter(a => !a.resolved).length;
  const highSeverityAlerts = alerts.filter(a => !a.resolved && a.severity === 'HIGH');

  const navItems = [
    { id: 'dashboard', label: 'Tableau de Bord', icon: LayoutDashboard },
    { id: 'transactions', label: 'Journal & Saisie', icon: ReceiptText },
    { id: 'accounts', label: 'Comptes & Solde', icon: Wallet },
    { id: 'forecast', label: 'Prévisionnel', icon: TrendingUp },
    { id: 'alerts', label: 'Alertes', icon: Bell, badge: unresolvedAlertsCount },
    { id: 'guide', label: 'Guide & Modèle', icon: BookOpen }
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white shadow-xl border-b border-slate-800">
      {/* High Severity Banner */}
      {highSeverityAlerts.length > 0 && (
        <div className="bg-amber-500 text-slate-950 px-4 py-1.5 text-xs font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <AlertTriangle className="w-4 h-4 shrink-0 text-slate-950 animate-bounce" />
            <span>
              <strong>Alerte Trésorerie Urgent ({highSeverityAlerts.length}) :</strong> {highSeverityAlerts[0].title} - {highSeverityAlerts[0].message}
            </span>
          </div>
          <button
            onClick={() => setActiveTab('alerts')}
            className="underline hover:text-slate-900 text-xs shrink-0 font-bold ml-4"
          >
            Voir les alertes ➔
          </button>
        </div>
      )}

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center font-black text-white text-xl shadow-lg shadow-emerald-900/40">
            T
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-tight text-slate-100 flex items-center gap-2">
              Trésorerie Pro <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Caisse • Banque • Mobile Money</span>
            </h1>
            <p className="text-xs text-slate-400">Gestion financière & Prévisionnel d exploitation</p>
          </div>
        </div>

        {/* Global Liquidity Card & Controls */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="bg-slate-800/80 px-4 py-1.5 rounded-xl border border-slate-700/60 flex items-center gap-3">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-semibold">Total Liquidités</span>
              <span className="text-lg font-black text-emerald-400">
                {formatCurrency(totalLiquidity, currency)}
              </span>
            </div>
          </div>

          <select
            value={currency}
            onChange={e => setCurrency(e.target.value)}
            className="bg-slate-800 text-slate-200 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="XOF">FCFA (XOF)</option>
            <option value="EUR">Euro (€)</option>
            <option value="USD">USD ($)</option>
          </select>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={onNewTransaction}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              Saisie Opération
            </button>

            <button
              onClick={onOpenReceipt}
              className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Générer une facture / reçu d'encaissement"
            >
              <FileCheck className="w-4 h-4 text-emerald-400" />
              <span>Générer Reçu "Payé"</span>
            </button>

            <button
              onClick={onOpenChecklist}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 border border-slate-700 transition-all"
              title="Checklist de contrôle terrain"
            >
              <CheckSquare className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Checklist</span>
            </button>

            <button
              onClick={onOpenExport}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 border border-slate-700 transition-all"
              title="Exporter les données"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Nav Tabs */}
      <div className="border-t border-slate-800/80 bg-slate-900/90 backdrop-blur-md px-4 sm:px-6">
        <nav className="max-w-7xl mx-auto flex items-center space-x-1 overflow-x-auto py-1 scrollbar-none">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                {item.label}
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
