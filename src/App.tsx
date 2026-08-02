import React, { useState, useEffect, useMemo } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Account, Transaction, CashAlert } from './types';
import { INITIAL_ACCOUNTS, INITIAL_TRANSACTIONS } from './data/mockData';
import { RECOMMENDED_CATEGORIES } from './data/categories';
import { calculateAccountBalances, generateCashAlerts } from './lib/cashFlowEngine';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { TransactionsView } from './components/TransactionsView';
import { ForecastingView } from './components/ForecastingView';
import { AccountsView } from './components/AccountsView';
import { AlertsView } from './components/AlertsView';
import { GuideView } from './components/GuideView';
import { TransactionModal } from './components/TransactionModal';
import { ExportModal } from './components/ExportModal';
import { ChecklistModal } from './components/ChecklistModal';
import { ReceiptModal } from './components/ReceiptModal';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [currency, setCurrency] = useState<string>('XOF');

  // Modals
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isChecklistModalOpen, setIsChecklistModalOpen] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [accounts, setAccounts] = useState<Account[]>(() => {
    const saved = localStorage.getItem('treso_accounts');
    return saved ? JSON.parse(saved) : INITIAL_ACCOUNTS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('treso_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [resolvedAlertIds, setResolvedAlertIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('treso_resolved_alerts');
    return saved ? JSON.parse(saved) : [];
  });

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem('treso_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem('treso_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('treso_resolved_alerts', JSON.stringify(resolvedAlertIds));
  }, [resolvedAlertIds]);

  // Dynamically calculate account balances from initial balances + transactions
  const calculatedAccounts = useMemo(() => {
    return calculateAccountBalances(accounts, transactions);
  }, [accounts, transactions]);

  // Calculate liquidity total
  const totalLiquidity = useMemo(() => {
    return calculatedAccounts.reduce((sum, a) => sum + a.currentBalance, 0);
  }, [calculatedAccounts]);

  // Dynamic alerts
  const allAlerts = useMemo(() => {
    const rawAlerts = generateCashAlerts(calculatedAccounts, transactions);
    return rawAlerts.map(a => ({
      ...a,
      resolved: resolvedAlertIds.includes(a.id)
    }));
  }, [calculatedAccounts, transactions, resolvedAlertIds]);

  // Handlers
  const handleSaveTransaction = (txData: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = {
      ...txData,
      id: `tx-${Date.now()}`
    };
    setTransactions(prev => [newTx, ...prev]);
  };

  const handleUpdateStatus = (id: string, newStatus: 'REALISE' | 'PREVU') => {
    setTransactions(prev => prev.map(t => {
      if (t.id === id) {
        return {
          ...t,
          status: newStatus,
          date: newStatus === 'REALISE' ? new Date().toISOString().split('T')[0] : t.date
        };
      }
      return t;
    }));
  };

  const handleDeleteTransaction = (id: string) => {
    if (confirm('Voulez-vous vraiment supprimer cette opération du journal ?')) {
      setTransactions(prev => prev.filter(t => t.id !== id));
    }
  };

  const handleAddAccount = (newAcc: Omit<Account, 'id' | 'currentBalance'>) => {
    const acc: Account = {
      ...newAcc,
      id: `acc-${Date.now()}`,
      currentBalance: newAcc.initialBalance
    };
    setAccounts(prev => [...prev, acc]);
  };

  const handleUpdateAccountThresholds = (id: string, min: number, max?: number) => {
    setAccounts(prev => prev.map(acc => {
      if (acc.id === id) {
        return {
          ...acc,
          minThreshold: min,
          maxThreshold: max
        };
      }
      return acc;
    }));
  };

  const handleReconcileAccount = (accId: string, realBalance: number) => {
    const targetAcc = calculatedAccounts.find(a => a.id === accId);
    if (!targetAcc) return;

    const discrepancy = realBalance - targetAcc.currentBalance;
    if (discrepancy === 0) return;

    // Create adjustment transaction
    const adjustmentTx: Transaction = {
      id: `adj-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      accountId: accId,
      type: discrepancy > 0 ? 'ENCAISSEMENT' : 'DECAISSEMENT',
      category: 'Autres Encaissements',
      subcategory: 'Ajustement Rapprochement',
      entityName: 'Rapprochement Caisse / Banque',
      description: `Régularisation d écart de trésorerie (${discrepancy > 0 ? 'Excédent' : 'Déficit'})`,
      amount: Math.abs(discrepancy),
      paymentMethod: targetAcc.type === 'CAISSE' ? 'Espèces' : 'Virement',
      reference: `RAP-PRO-${Date.now().toString().slice(-4)}`,
      status: 'REALISE',
      hasReceipt: true,
      receiptNote: 'Fiche d ajustement automatique'
    };

    setTransactions(prev => [adjustmentTx, ...prev]);
  };

  const handleResolveAlert = (alertId: string) => {
    setResolvedAlertIds(prev => [...prev, alertId]);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Navbar Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currency={currency}
        setCurrency={setCurrency}
        totalLiquidity={totalLiquidity}
        alerts={allAlerts}
        onNewTransaction={() => setIsTransactionModalOpen(true)}
        onOpenExport={() => setIsExportModalOpen(true)}
        onOpenChecklist={() => setIsChecklistModalOpen(true)}
        onOpenReceipt={() => setIsReceiptModalOpen(true)}
      />

      {/* Main App Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            accounts={calculatedAccounts}
            transactions={transactions}
            alerts={allAlerts}
            currency={currency}
            onNewTransaction={() => setIsTransactionModalOpen(true)}
            onSelectAccount={(accId) => {
              setSelectedAccountId(accId);
              setActiveTab('accounts');
            }}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionsView
            transactions={transactions}
            accounts={calculatedAccounts}
            categories={RECOMMENDED_CATEGORIES}
            currency={currency}
            onNewTransaction={() => setIsTransactionModalOpen(true)}
            onUpdateStatus={handleUpdateStatus}
            onDeleteTransaction={handleDeleteTransaction}
          />
        )}

        {activeTab === 'forecast' && (
          <ForecastingView
            accounts={calculatedAccounts}
            transactions={transactions}
            currency={currency}
            onUpdateStatus={handleUpdateStatus}
            onNewTransaction={() => setIsTransactionModalOpen(true)}
          />
        )}

        {activeTab === 'accounts' && (
          <AccountsView
            accounts={calculatedAccounts}
            transactions={transactions}
            currency={currency}
            onUpdateAccountThresholds={handleUpdateAccountThresholds}
            onReconcileAccount={handleReconcileAccount}
            onAddAccount={handleAddAccount}
          />
        )}

        {activeTab === 'alerts' && (
          <AlertsView
            alerts={allAlerts}
            accounts={calculatedAccounts}
            currency={currency}
            onResolveAlert={handleResolveAlert}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'guide' && (
          <GuideView />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-6 border-t border-slate-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-emerald-500 text-slate-950 font-bold flex items-center justify-center text-xs">
              T
            </div>
            <span className="font-bold text-slate-200">Trésorerie Pro SMB</span>
            <span>• Outil de Gestion Multi-Comptes & Prévisionnel</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <button onClick={() => setIsChecklistModalOpen(true)} className="hover:text-emerald-400 underline">
              Checklist Terrain
            </button>
            <button onClick={() => setIsExportModalOpen(true)} className="hover:text-emerald-400 underline">
              Export Excel / CSV
            </button>
            <button onClick={() => setActiveTab('guide')} className="hover:text-emerald-400 underline">
              Guide & Formules
            </button>
          </div>
        </div>
      </footer>

      {/* Transaction Entry Modal */}
      <TransactionModal
        isOpen={isTransactionModalOpen}
        onClose={() => setIsTransactionModalOpen(false)}
        onSave={handleSaveTransaction}
        accounts={calculatedAccounts}
        categories={RECOMMENDED_CATEGORIES}
        currency={currency}
      />

      {/* Vercel Speed Insights */}
      <SpeedInsights />

      {/* Export Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        transactions={transactions}
        accounts={calculatedAccounts}
        currency={currency}
      />

      {/* Checklist Modal */}
      <ChecklistModal
        isOpen={isChecklistModalOpen}
        onClose={() => setIsChecklistModalOpen(false)}
      />

      {/* Official Receipt & Invoice Modal */}
      <ReceiptModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        currency={currency}
        onAddTransaction={(tx) => {
          handleSaveTransaction({
            date: tx.date,
            accountId: tx.accountId,
            type: 'ENCAISSEMENT',
            category: tx.category,
            subcategory: 'Vente directe licence/service',
            entityName: 'Client Reçu Officiel',
            description: tx.description,
            amount: tx.amount,
            paymentMethod: 'Wave',
            reference: `REC-${Date.now().toString().slice(-6)}`,
            status: 'REALISE',
            hasReceipt: true,
            receiptNote: tx.notes
          });
        }}
      />
    </div>
  );
}
