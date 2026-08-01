import { Account, Transaction, CashAlert, ForecastSummary } from '../types';

export function calculateAccountBalances(accounts: Account[], transactions: Transaction[]): Account[] {
  return accounts.map(acc => {
    let balance = acc.initialBalance;

    transactions.forEach(tx => {
      if (tx.status !== 'REALISE') return;

      if (tx.accountId === acc.id) {
        if (tx.type === 'ENCAISSEMENT') {
          balance += tx.amount;
        } else if (tx.type === 'DECAISSEMENT') {
          balance -= tx.amount;
          if (tx.feeAmount) balance -= tx.feeAmount;
        } else if (tx.type === 'TRANSFERT_INTERNE') {
          balance -= tx.amount;
          if (tx.feeAmount) balance -= tx.feeAmount;
        }
      }

      // If it's an internal transfer where this account is the destination
      if (tx.type === 'TRANSFERT_INTERNE' && tx.destinationAccountId === acc.id) {
        balance += tx.amount;
      }
    });

    return {
      ...acc,
      currentBalance: balance
    };
  });
}

export function generateCashAlerts(accounts: Account[], transactions: Transaction[]): CashAlert[] {
  const alerts: CashAlert[] = [];
  const todayStr = new Date().toISOString().split('T')[0];

  // 1. Account low balance alerts
  accounts.forEach(acc => {
    if (acc.currentBalance < acc.minThreshold) {
      alerts.push({
        id: `alert-low-${acc.id}`,
        type: 'CRITICAL_BALANCE',
        severity: acc.currentBalance < 0 ? 'HIGH' : 'MEDIUM',
        title: `Solde faible : ${acc.name}`,
        message: `Le solde actuel est de ${acc.currentBalance.toLocaleString('fr-FR')} FCFA, sous le seuil de sécurité (${acc.minThreshold.toLocaleString('fr-FR')} FCFA).`,
        accountId: acc.id,
        date: todayStr,
        resolved: false
      });
    }

    // 2. Caisse overlimit alert
    if (acc.type === 'CAISSE' && acc.maxThreshold && acc.currentBalance > acc.maxThreshold) {
      alerts.push({
        id: `alert-caisse-max-${acc.id}`,
        type: 'CAISSE_OVERLIMIT',
        severity: 'MEDIUM',
        title: `Plafond Caisse dépassé !`,
        message: `La caisse contient ${acc.currentBalance.toLocaleString('fr-FR')} FCFA (Plafond autorisé: ${acc.maxThreshold.toLocaleString('fr-FR')} FCFA). Veuillez effectuer un versement en banque ou Mobile Money.`,
        accountId: acc.id,
        date: todayStr,
        resolved: false
      });
    }
  });

  // 3. Missing receipt alerts for realized expenses
  transactions.forEach(tx => {
    if (tx.type === 'DECAISSEMENT' && tx.status === 'REALISE' && !tx.hasReceipt && tx.amount >= 5000) {
      alerts.push({
        id: `alert-receipt-${tx.id}`,
        type: 'MISSING_RECEIPT',
        severity: 'LOW',
        title: `Justificatif manquant`,
        message: `Dépense "${tx.description}" (${tx.amount.toLocaleString('fr-FR')} FCFA) le ${tx.date} n'a pas de bon/facture joint.`,
        transactionId: tx.id,
        date: tx.date,
        resolved: false
      });
    }

    // 4. Overdue income alerts (En retard)
    if (tx.type === 'ENCAISSEMENT' && tx.status === 'PREVU' && tx.dueDate && tx.dueDate < todayStr) {
      alerts.push({
        id: `alert-overdue-${tx.id}`,
        type: 'OVERDUE_INCOME',
        severity: 'HIGH',
        title: `Encaissement en retard !`,
        message: `Règlement client prévu de ${tx.entityName} (${tx.amount.toLocaleString('fr-FR')} FCFA) attendu le ${tx.dueDate} n'est pas encore encaissé.`,
        transactionId: tx.id,
        date: tx.dueDate,
        resolved: false
      });
    }
  });

  return alerts;
}

export function computeForecast(accounts: Account[], transactions: Transaction[], days: number): ForecastSummary {
  const currentTotal = accounts.reduce((sum, a) => sum + a.currentBalance, 0);
  const now = new Date();
  const futureDate = new Date();
  futureDate.setDate(now.getDate() + days);

  const futureStr = futureDate.toISOString().split('T')[0];
  const todayStr = now.toISOString().split('T')[0];

  let expectedInflows = 0;
  let expectedOutflows = 0;

  transactions.forEach(tx => {
    if (tx.status !== 'PREVU') return;
    const targetDate = tx.dueDate || tx.date;

    if (targetDate >= todayStr && targetDate <= futureStr) {
      if (tx.type === 'ENCAISSEMENT') {
        expectedInflows += tx.amount;
      } else if (tx.type === 'DECAISSEMENT') {
        expectedOutflows += tx.amount + (tx.feeAmount || 0);
      }
    }
  });

  return {
    periodDays: days,
    startingBalance: currentTotal,
    expectedInflows,
    expectedOutflows,
    projectedEndingBalance: currentTotal + expectedInflows - expectedOutflows
  };
}

export function calculateDailyTrajectory(accounts: Account[], transactions: Transaction[], days: number = 60) {
  const currentTotal = accounts.reduce((sum, a) => sum + a.currentBalance, 0);
  const trajectory = [];
  let runningBalance = currentTotal;

  const startDate = new Date();

  for (let i = 0; i <= days; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];

    let dayIn = 0;
    let dayOut = 0;

    transactions.forEach(tx => {
      if (tx.status !== 'PREVU') return;
      const targetDate = tx.dueDate || tx.date;

      if (targetDate === dateStr) {
        if (tx.type === 'ENCAISSEMENT') {
          dayIn += tx.amount;
        } else if (tx.type === 'DECAISSEMENT') {
          dayOut += tx.amount + (tx.feeAmount || 0);
        }
      }
    });

    runningBalance += (dayIn - dayOut);

    trajectory.push({
      date: dateStr,
      displayDate: d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }),
      solde: runningBalance,
      entrées: dayIn,
      sorties: dayOut,
    });
  }

  return trajectory;
}

export function formatCurrency(amount: number, currency: string = 'XOF'): string {
  const formatted = Math.round(amount).toLocaleString('fr-FR');
  if (currency === 'XOF') return `${formatted} FCFA`;
  if (currency === 'EUR') return `${formatted} €`;
  if (currency === 'USD') return `$${formatted}`;
  return `${formatted} ${currency}`;
}
