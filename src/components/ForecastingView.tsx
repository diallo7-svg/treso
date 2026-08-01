import React, { useState } from 'react';
import { Account, Transaction } from '../types';
import { computeForecast, calculateDailyTrajectory, formatCurrency } from '../lib/cashFlowEngine';
import { TrendingUp, Calendar, ArrowUpRight, ArrowDownRight, CheckCircle2, AlertOctagon, PlusCircle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface ForecastingViewProps {
  accounts: Account[];
  transactions: Transaction[];
  currency: string;
  onUpdateStatus: (id: string, status: 'REALISE' | 'PREVU') => void;
  onNewTransaction: () => void;
}

export const ForecastingView: React.FC<ForecastingViewProps> = ({
  accounts,
  transactions,
  currency,
  onUpdateStatus,
  onNewTransaction
}) => {
  const [horizonDays, setHorizonDays] = useState<number>(60);

  const totalCurrentLiquidity = accounts.reduce((sum, a) => sum + a.currentBalance, 0);

  const forecast30 = computeForecast(accounts, transactions, 30);
  const forecast60 = computeForecast(accounts, transactions, 60);
  const forecast90 = computeForecast(accounts, transactions, 90);

  const trajectoryData = calculateDailyTrajectory(accounts, transactions, horizonDays);

  const activeForecast = horizonDays === 30 ? forecast30 : horizonDays === 60 ? forecast60 : forecast90;

  // Upcoming planned transactions sorted by due date
  const upcomingPlanned = transactions
    .filter(t => t.status === 'PREVU')
    .sort((a, b) => (a.dueDate || a.date).localeCompare(b.dueDate || b.date));

  return (
    <div className="space-y-6">
      {/* Horizon Selector Header */}
      <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-lg border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            Prévisionnel de Trésorerie d Exploitation
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Échéancier des encaissements clients et décaissements engagés (Salaires, Loyers, Fournisseurs)
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-800 p-1.5 rounded-xl border border-slate-700">
          <span className="text-xs text-slate-400 font-medium px-2">Horizon :</span>
          <button
            onClick={() => setHorizonDays(30)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              horizonDays === 30 ? 'bg-emerald-500 text-slate-950 shadow-sm' : 'text-slate-300 hover:bg-slate-700'
            }`}
          >
            30 Jours
          </button>
          <button
            onClick={() => setHorizonDays(60)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              horizonDays === 60 ? 'bg-emerald-500 text-slate-950 shadow-sm' : 'text-slate-300 hover:bg-slate-700'
            }`}
          >
            60 Jours
          </button>
          <button
            onClick={() => setHorizonDays(90)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              horizonDays === 90 ? 'bg-emerald-500 text-slate-950 shadow-sm' : 'text-slate-300 hover:bg-slate-700'
            }`}
          >
            90 Jours
          </button>
        </div>
      </div>

      {/* Summary Forecast Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Starting Balance */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Solde Actuel Disponible
          </span>
          <div className="text-xl font-extrabold text-slate-900">
            {formatCurrency(activeForecast.startingBalance, currency)}
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Disponibilité initiale à ce jour</p>
        </div>

        {/* Expected Inflows */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            <span>Entrées Prévues ({horizonDays}j)</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-black text-emerald-600">
            +{formatCurrency(activeForecast.expectedInflows, currency)}
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Factures clients à encaisser</p>
        </div>

        {/* Expected Outflows */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            <span>Sorties Prévues ({horizonDays}j)</span>
            <ArrowDownRight className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-xl font-black text-rose-600">
            -{formatCurrency(activeForecast.expectedOutflows, currency)}
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Engagements, charges & salaires</p>
        </div>

        {/* Projected Ending Balance */}
        <div className={`p-5 rounded-2xl border shadow-xs ${
          activeForecast.projectedEndingBalance < 0
            ? 'bg-rose-50 border-rose-200 text-rose-900'
            : 'bg-emerald-50 border-emerald-200 text-emerald-950'
        }`}>
          <span className="text-xs font-bold uppercase tracking-wider block mb-1">
            Solde Projeté à {horizonDays} jours
          </span>
          <div className="text-2xl font-black tracking-tight">
            {formatCurrency(activeForecast.projectedEndingBalance, currency)}
          </div>
          <p className="text-[11px] opacity-80 mt-2">
            {activeForecast.projectedEndingBalance >= 0
              ? ' Trésorerie saine et bénéficiaire'
              : '⚠️ Risque de déficit ! Anticiper un besoin de fonds.'}
          </p>
        </div>
      </div>

      {/* Trajectory Area Chart */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <h3 className="text-base font-bold text-slate-800 mb-1">
          Trajectoire de Trésorerie Prévisionnelle (Prochains {horizonDays} Jours)
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Visualisation du niveau de solde jour par jour en fonction des échéances d entrées et de sorties
        </p>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trajectoryData}>
              <defs>
                <linearGradient id="colorTrajectory" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="displayDate" stroke="#94A3B8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`} />
              <Tooltip
                formatter={(val: any, name: any) => [formatCurrency(Number(val), currency), name]}
                contentStyle={{ backgroundColor: '#0F172A', color: '#FFF', borderRadius: '12px', border: 'none', fontSize: '12px' }}
              />
              <Area type="monotone" dataKey="solde" name="Solde Projeté" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorTrajectory)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Planned Commitments Table */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-800">Échéancier des Flux Engagés & Prévus</h3>
            <p className="text-xs text-slate-500">Créances clients et dettes fournisseurs à régulariser</p>
          </div>
          <button
            onClick={onNewTransaction}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            Ajouter une Échéance
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <th className="p-3">Date Échéance</th>
                <th className="p-3">Type</th>
                <th className="p-3">Tiers / Client / Fournisseur</th>
                <th className="p-3">Libellé</th>
                <th className="p-3 text-right">Montant ({currency})</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {upcomingPlanned.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500">
                    Aucune échéance future enregistrée. Cliquez sur "Ajouter une Échéance" pour alimenter votre prévisionnel.
                  </td>
                </tr>
              ) : (
                upcomingPlanned.map(tx => (
                  <tr key={tx.id} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-800 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-amber-600" />
                      {tx.dueDate || tx.date}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        tx.type === 'ENCAISSEMENT' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {tx.type === 'ENCAISSEMENT' ? 'Entrée Attendu' : 'Sortie Engagée'}
                      </span>
                    </td>
                    <td className="p-3 font-semibold text-slate-800">{tx.entityName}</td>
                    <td className="p-3 text-slate-600">{tx.description}</td>
                    <td className={`p-3 text-right font-black ${
                      tx.type === 'ENCAISSEMENT' ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      {tx.type === 'ENCAISSEMENT' ? '+' : '-'}{formatCurrency(tx.amount, currency)}
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => onUpdateStatus(tx.id, 'REALISE')}
                        className="px-2.5 py-1 bg-emerald-600 text-white rounded text-[10px] font-bold hover:bg-emerald-500 inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Passer en Réalisé
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
