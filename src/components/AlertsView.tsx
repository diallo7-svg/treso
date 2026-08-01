import React from 'react';
import { CashAlert, Account } from '../types';
import { AlertTriangle, ShieldCheck, CheckCircle2, FileX, Calendar, Wallet } from 'lucide-react';

interface AlertsViewProps {
  alerts: CashAlert[];
  accounts: Account[];
  currency: string;
  onResolveAlert: (id: string) => void;
  onNavigateTab: (tab: string) => void;
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  alerts,
  accounts,
  currency,
  onResolveAlert,
  onNavigateTab
}) => {
  const unresolved = alerts.filter(a => !a.resolved);
  const resolved = alerts.filter(a => a.resolved);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-lg border border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            Centre d Alertes & Contrôle Financier
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Détection automatique des risques de trésorerie, anomalies de pièces et retards de paiement
          </p>
        </div>
        <div className="text-right">
          <span className="text-2xl font-black text-amber-400">{unresolved.length}</span>
          <span className="text-xs text-slate-400 block font-semibold">Anomalies Actives</span>
        </div>
      </div>

      {/* Unresolved Alerts */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
          Alertes Actives à Traiter ({unresolved.length})
        </h3>

        {unresolved.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
            <ShieldCheck className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
            <h4 className="font-bold text-slate-800 text-base">Aucune anomalie détectée !</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
              Tous vos comptes respectent leurs seuils de sécurité, aucune pièce justificative n est manquante et aucun retard client n est à déplorer.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {unresolved.map(alert => (
              <div
                key={alert.id}
                className={`p-4 rounded-2xl border shadow-xs flex flex-wrap items-center justify-between gap-4 transition-all ${
                  alert.severity === 'HIGH'
                    ? 'bg-rose-50/70 border-rose-200 text-rose-950'
                    : 'bg-amber-50/70 border-amber-200 text-amber-950'
                }`}
              >
                <div className="flex items-start gap-3.5 max-w-2xl">
                  <div className={`p-2.5 rounded-xl shrink-0 mt-0.5 ${
                    alert.severity === 'HIGH' ? 'bg-rose-600 text-white' : 'bg-amber-500 text-slate-950'
                  }`}>
                    {alert.type === 'CRITICAL_BALANCE' && <Wallet className="w-5 h-5" />}
                    {alert.type === 'OVERDUE_INCOME' && <Calendar className="w-5 h-5" />}
                    {alert.type === 'MISSING_RECEIPT' && <FileX className="w-5 h-5" />}
                    {alert.type === 'CAISSE_OVERLIMIT' && <AlertTriangle className="w-5 h-5" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-slate-900">{alert.title}</h4>
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase ${
                        alert.severity === 'HIGH' ? 'bg-rose-200 text-rose-900' : 'bg-amber-200 text-amber-900'
                      }`}>
                        Priorité {alert.severity}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 mt-1">{alert.message}</p>
                    <span className="text-[10px] text-slate-500 mt-1 block">Détecté le {alert.date}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {alert.type === 'MISSING_RECEIPT' || alert.type === 'OVERDUE_INCOME' ? (
                    <button
                      onClick={() => onNavigateTab('transactions')}
                      className="px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Voir dans le journal
                    </button>
                  ) : null}

                  <button
                    onClick={() => onResolveAlert(alert.id)}
                    className="px-3.5 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 flex items-center gap-1.5 shadow-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Marquer Résolu
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Resolved Alerts Archive */}
      {resolved.length > 0 && (
        <div className="pt-4 border-t border-slate-200">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">
            Historique des Alertes Résolues ({resolved.length})
          </h3>
          <div className="space-y-2">
            {resolved.map(alert => (
              <div key={alert.id} className="p-3 bg-slate-100 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-700">{alert.title}</span> - {alert.message}
                </div>
                <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded">
                  ✓ Résolu
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
