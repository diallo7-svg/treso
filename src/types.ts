export type AccountType = 'CAISSE' | 'BANQUE' | 'MOBILE_MONEY';

export type TransactionType = 'ENCAISSEMENT' | 'DECAISSEMENT' | 'TRANSFERT_INTERNE';

export type TransactionStatus = 'REALISE' | 'ENGAGE' | 'PREVU';

export type Currency = 'XOF' | 'EUR' | 'USD' | 'GHS' | 'MAD';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  provider?: string; // e.g. Orange Money, Wave, MTN MoMo, SGBS, Ecobank, Caisse Centrale
  accountNumber?: string;
  initialBalance: number;
  currentBalance: number;
  minThreshold: number; // Alert threshold if balance falls below
  maxThreshold?: number; // E.g. max cash limit for caisse
}

export interface Category {
  id: string;
  name: string;
  type: 'INCOME' | 'EXPENSE' | 'BOTH';
  subcategories: string[];
  description?: string;
  color?: string;
}

export interface Transaction {
  id: string;
  date: string; // ISO format YYYY-MM-DD
  dueDate?: string; // ISO format for forecasts
  accountId: string; // Account ID or source
  destinationAccountId?: string; // For internal transfers
  type: TransactionType;
  category: string;
  subcategory?: string;
  entityName: string; // Client, Fournisseur, Employé, Organisme
  description: string;
  amount: number; // Always positive
  feeAmount?: number; // Fees (e.g. Mobile Money withdrawal fee, Bank transfer fee)
  paymentMethod: string; // Espèces, Virement, Chèque, Orange Money, Wave, MTN MoMo, CB
  reference: string; // Reçu N°, ID Transaction MM, N° Chèque
  status: TransactionStatus;
  hasReceipt: boolean; // Justificatif joint (Facture / Reçu)
  receiptNote?: string;
  createdByName?: string;
}

export interface CashAlert {
  id: string;
  type: 'CRITICAL_BALANCE' | 'PROJECTED_DEFICIT' | 'OVERDUE_INCOME' | 'MISSING_RECEIPT' | 'CAISSE_OVERLIMIT';
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  message: string;
  accountId?: string;
  transactionId?: string;
  date: string;
  resolved: boolean;
}

export interface ForecastSummary {
  periodDays: number;
  startingBalance: number;
  expectedInflows: number;
  expectedOutflows: number;
  projectedEndingBalance: number;
  lowestPointDate?: string;
  lowestPointBalance?: number;
}
