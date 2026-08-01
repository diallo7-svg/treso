import React from 'react';
import { Account, Transaction, CashAlert } from '../types';
import { formatCurrency } from '../lib/cashFlowEngine';
import {
  Wallet,
  Building2,
  Smartphone,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  TrendingUp,
  PlusCircle,
  FileCheck,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface DashboardViewProps {
  accounts: Account[];
  transactions: Transaction[];
  alerts: CashAlert[];
  currency: string;
  onNewTransaction: () => void;
  onSelectAccount: (accountId: string) => void;
  onNavigateTab: (tab: string) => void;
}

const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#8B5CF6', '#EC4899'];

export const DashboardView: React.FC<DashboardViewProps> = ({
  accounts,
  transactions,
  alerts,
  currency,
  onNewTransaction,
  onSelectAccount,
  onNavigateTab
}) => {
  const totalLiquidity = accounts.reduce((sum, a) => sum + a.currentBalance, 0);

  const bankTotal = accounts.filter(a => a.type === 'BANQUE').reduce((sum, a) => sum + a.currentBalance, 0);
  const mmTotal = accounts.filter(a => a.type === 'MOBILE_MONEY').reduce((sum, a) => sum + a.currentBalance, 0);
  const caisseTotal = accounts.filter(a => a.type === 'CAISSE').reduce((sum, a) => sum + a.currentBalance, 0);

  // Current Month Totals - Realized vs Forecasted
  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const monthRealizedIn = transactions
    .filter(t => t.status === 'REALISE' && t.type === 'ENCAISSEMENT' && t.date.startsWith(currentMonthStr))
    .reduce((sum, t) => sum + t.amount, 0);

  const monthRealizedOut = transactions
    .filter(t => t.status === 'REALISE' && t.type === 'DECAISSEMENT' && t.date.startsWith(currentMonthStr))
    .reduce((sum, t) => sum + t.amount + (t.feeAmount || 0), 0);

  const monthNetRealized = monthRealizedIn - monthRealizedOut;

  // Month Total Budgeted/Forecasted (Realized + Pending for current month)
  const monthTotalForecastIn = transactions
    .filter(t => t.type === 'ENCAISSEMENT' && (
      (t.status === 'REALISE' && t.date.startsWith(currentMonthStr)) ||
      (t.status === 'PREVU' && (t.dueDate || t.date).startsWith(currentMonthStr))
    ))
    .reduce((sum, t) => sum + t.amount, 0);

  const monthTotalForecastOut = transactions
    .filter(t => t.type === 'DECAISSEMENT' && (
      (t.status === 'REALISE' && t.date.startsWith(currentMonthStr)) ||
      (t.status === 'PREVU' && (t.dueDate || t.date).startsWith(currentMonthStr))
    ))
    .reduce((sum, t) => sum + t.amount + (t.feeAmount || 0), 0);

  const monthNetForecast = monthTotalForecastIn - monthTotalForecastOut;

  const inRealizationRate = monthTotalForecastIn > 0 ? Math.min(100, Math.round((monthRealizedIn / monthTotalForecastIn) * 100)) : 0;
  const outExecutionRate = monthTotalForecastOut > 0 ? Math.min(100, Math.round((monthRealizedOut / monthTotalForecastOut) * 100)) : 0;

  // Chart Data: Last 7 days trajectory
  const chartData = [
    { day: '25 Jul', solde: totalLiquidity - 800000 },
    { day: '26 Jul', solde: totalLiquidity - 650000 },
    { day: '27 Jul', solde: totalLiquidity - 500000 },
    { day: '28 Jul', solde: totalLiquidity - 325000 },
    { day: '29 Jul', solde: totalLiquidity + 875000 },
    { day: '30 Jul', solde: totalLiquidity - 35000 },
    { day: 'Aujourd hui', solde: totalLiquidity },
  ];

  // Pie Chart Data
  const pieData = accounts.map(acc => ({
    name: acc.name,
    value: Math.max(0, acc.currentBalance)
  }));

  const activeAlerts = alerts.filter(a => !a.resolved);

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Liquidity Card */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-5 rounded-2xl shadow-lg border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <span>Trésorerie Globale</span>
              <Wallet className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-white tracking-tight">
              {formatCurrency(totalLiquidity, currency)}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Disponibilités nettes tous comptes</p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between text-xs text-slate-300">
            <span>Flux Net ce Mois</span>
            <span className={`font-bold ${monthNetRealized >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {monthNetRealized >= 0 ? '+' : ''}{formatCurrency(monthNetRealized, currency)}
            </span>
          </div>
        </div>

        {/* Bank Card */}
        <div
          onClick={() => onNavigateTab('accounts')}
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Comptes Banque</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-slate-800">
            {formatCurrency(bankTotal, currency)}
          </div>
          <div className="mt-3 text-xs text-slate-500 flex items-center justify-between">
            <span>{accounts.filter(a => a.type === 'BANQUE').length} compte(s) actif(s)</span>
            <span className="text-blue-600 font-semibold group-hover:underline">Détails ➔</span>
          </div>
        </div>

        {/* Mobile Money Card */}
        <div
          onClick={() => onNavigateTab('accounts')}
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Mobile Money</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-all">
              <Smartphone className="w-5 h-5" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-slate-800">
            {formatCurrency(mmTotal, currency)}
          </div>
          <div className="mt-3 text-xs text-slate-500 flex items-center justify-between">
            <span>Wave, Orange Money, MTN</span>
            <span className="text-amber-600 font-semibold group-hover:underline">Gérer ➔</span>
          </div>
        </div>

        {/* Caisse Card */}
        <div
          onClick={() => onNavigateTab('accounts')}
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Caisse Espèces</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-slate-800">
            {formatCurrency(caisseTotal, currency)}
          </div>
          <div className="mt-3 text-xs text-slate-500 flex items-center justify-between">
            <span>Fond de caisse physique</span>
            <span className="text-emerald-600 font-semibold group-hover:underline">Contrôle ➔</span>
          </div>
        </div>
      </div>

      {/* Account Cards Detailed Strip */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
            Solde en Temps Réel par Compte
          </h2>
          <button
            onClick={() => onNavigateTab('accounts')}
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
          >
            Ajuster ou Rapprocher les comptes ➔
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {accounts.map(acc => (
            <div
              key={acc.id}
              onClick={() => onSelectAccount(acc.id)}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-slate-600 truncate">{acc.name}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  acc.type === 'BANQUE' ? 'bg-blue-100 text-blue-700' :
                  acc.type === 'MOBILE_MONEY' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {acc.type}
                </span>
              </div>
              <div className="text-lg font-black text-slate-900 mt-1">
                {formatCurrency(acc.currentBalance, currency)}
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                <span>Seuil min: {acc.minThreshold.toLocaleString('fr-FR')} {currency}</span>
                {acc.currentBalance < acc.minThreshold && (
                  <span className="text-rose-600 font-bold">⚠️ Bas</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Realized vs Forecast Comparison Block */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              Comparatif Réalisé vs Prévisionnel (Mois en Cours)
            </h2>
            <p className="text-xs text-slate-500">
              Mesure de l écart entre les flux effectivement encaissés/décaisssés et les objectifs budgétaires
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('forecast')}
            className="text-xs font-bold text-emerald-600 hover:underline"
          >
            Voir l échéancier complet ➔
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Encaissements (Entrées) */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700">Encaissements (Entrées)</span>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {inRealizationRate}% Réalisé
              </span>
            </div>

            <div className="flex items-baseline justify-between pt-1">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase">Réalisé Effectif</span>
                <span className="text-base font-black text-emerald-600">
                  {formatCurrency(monthRealizedIn, currency)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 block uppercase">Objectif / Prévu</span>
                <span className="text-sm font-bold text-slate-700">
                  {formatCurrency(monthTotalForecastIn, currency)}
                </span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${inRealizationRate}%` }}
              ></div>
            </div>
          </div>

          {/* Décaissements (Sorties) */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700">Décaissements (Sorties)</span>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                {outExecutionRate}% Engagé
              </span>
            </div>

            <div className="flex items-baseline justify-between pt-1">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase">Décaissement Réel</span>
                <span className="text-base font-black text-rose-600">
                  {formatCurrency(monthRealizedOut, currency)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 block uppercase">Budget Prévu</span>
                <span className="text-sm font-bold text-slate-700">
                  {formatCurrency(monthTotalForecastOut, currency)}
                </span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-rose-500 rounded-full transition-all duration-500"
                style={{ width: `${outExecutionRate}%` }}
              ></div>
            </div>
          </div>

          {/* Solde Net du Mois */}
          <div className={`p-4 rounded-xl border space-y-2 ${
            monthNetRealized >= 0 ? 'bg-emerald-50/60 border-emerald-200' : 'bg-rose-50/60 border-rose-200'
          }`}>
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800">Solde Net Mensuel</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                monthNetRealized >= 0 ? 'bg-emerald-200 text-emerald-900' : 'bg-rose-200 text-rose-900'
              }`}>
                {monthNetRealized >= monthNetForecast ? 'Conforme' : 'Déficit Temporel'}
              </span>
            </div>

            <div className="flex items-baseline justify-between pt-1">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase">Net Réalisé</span>
                <span className={`text-base font-black ${monthNetRealized >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {monthNetRealized >= 0 ? '+' : ''}{formatCurrency(monthNetRealized, currency)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 block uppercase">Net Projeté</span>
                <span className="text-sm font-bold text-slate-800">
                  {monthNetForecast >= 0 ? '+' : ''}{formatCurrency(monthNetForecast, currency)}
                </span>
              </div>
            </div>

            <p className="text-[10px] text-slate-600 italic">
              {monthNetRealized >= 0
                ? ' Excédent de trésorerie net dégagé sur la période.'
                : '⚠️ Décaissements supérieurs aux encaissements effectifs.'}
            </p>
          </div>
        </div>
      </div>

      {/* Charts & Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Evolution Chart */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-800">Évolution Recente de la Trésorerie</h2>
              <p className="text-xs text-slate-500">Suivi quotidien des liquidités globales disponibles</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-200">
              Solde Positif
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSolde" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#94A3B8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`} />
                <Tooltip
                  formatter={(value: any) => [formatCurrency(Number(value), currency), 'Solde']}
                  contentStyle={{ backgroundColor: '#0F172A', color: '#FFF', borderRadius: '12px', border: 'none', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="solde" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorSolde)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Breakdown Pie Chart */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-800 mb-1">Répartition des Liquidités</h2>
            <p className="text-xs text-slate-500 mb-4">Part par compte de paiement</p>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: any) => formatCurrency(Number(val), currency)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-2 mt-2 pt-2 border-t border-slate-100 text-xs">
            {accounts.map((acc, idx) => (
              <div key={acc.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                  <span className="text-slate-600 font-medium truncate max-w-[120px]">{acc.name}</span>
                </div>
                <span className="font-bold text-slate-800">
                  {totalLiquidity > 0 ? ((acc.currentBalance / totalLiquidity) * 100).toFixed(1) : 0}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Active Alerts & Recent Transactions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Alerts Box */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Contrôles & Alertes ({activeAlerts.length})
            </h2>
            <button
              onClick={() => onNavigateTab('alerts')}
              className="text-xs text-emerald-600 hover:underline font-semibold"
            >
              Voir tout ➔
            </button>
          </div>

          {activeAlerts.length === 0 ? (
            <div className="p-6 text-center text-slate-500 text-xs bg-slate-50 rounded-xl">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              Aucune anomalie détectée ! Vos comptes et justificatifs sont conformes.
            </div>
          ) : (
            <div className="space-y-2">
              {activeAlerts.slice(0, 3).map(alert => (
                <div
                  key={alert.id}
                  onClick={() => onNavigateTab('alerts')}
                  className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                    alert.severity === 'HIGH' ? 'bg-rose-50 border-rose-200 text-rose-900' :
                    'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <div className="font-bold flex items-center justify-between">
                    <span>{alert.title}</span>
                    <span className="text-[10px] uppercase font-extrabold px-1.5 py-0.5 rounded bg-white/80">
                      {alert.severity}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] opacity-90">{alert.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-800">Dernières Mouvements de Trésorerie</h2>
              <p className="text-xs text-slate-500">Opérations saisies récemment</p>
            </div>
            <button
              onClick={() => onNavigateTab('transactions')}
              className="text-xs font-semibold text-emerald-600 hover:underline"
            >
              Ouvrir le Journal Complet ➔
            </button>
          </div>

          <div className="divide-y divide-slate-100 overflow-x-auto">
            {transactions.slice(0, 5).map(tx => {
              const acc = accounts.find(a => a.id === tx.accountId);
              return (
                <div key={tx.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${
                      tx.type === 'ENCAISSEMENT' ? 'bg-emerald-50 text-emerald-600' :
                      tx.type === 'DECAISSEMENT' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
                    }`}>
                      {tx.type === 'ENCAISSEMENT' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="font-bold text-slate-800">{tx.description}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                        <span>{tx.date}</span>
                        <span>•</span>
                        <span className="font-semibold text-slate-600">{tx.entityName}</span>
                        <span>•</span>
                        <span className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-[10px]">{acc?.name}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className={`font-black text-sm ${
                      tx.type === 'ENCAISSEMENT' ? 'text-emerald-600' :
                      tx.type === 'DECAISSEMENT' ? 'text-rose-600' : 'text-blue-600'
                    }`}>
                      {tx.type === 'ENCAISSEMENT' ? '+' : '-'}{formatCurrency(tx.amount, currency)}
                    </div>
                    <span className={`inline-block mt-0.5 text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                      tx.status === 'REALISE' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {tx.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
