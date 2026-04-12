import { Account } from './account.model';

export enum TransactionType {
  Withdrawal = 0,
  Deposit = 1,
  Transfer = 2,
  MiniStatement = 3,
  PinChange = 4,
  BalanceInquiry = 5
}

export enum TransactionStatus {
  Pending = 0,
  Success = 1,
  Failed = 2
}

export interface Transaction {
  transactionId: string;
  type: TransactionType;
  accountNumber: string;
  account?: Account;
  toAccountNumber?: string;
  transferAmount: number;
  balanceAfter: number;
  status: TransactionStatus;
  summary: string;
  transactionDate: Date;
  referenceId: string;
}