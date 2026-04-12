import { Customer } from './customer.model';
import { Bank } from './bank.model';
import { Transaction } from './transaction.model';
import { ATMCard } from './atm-card.model';

export enum AccountStatus {
  Active = 0,
  Dormant = 1,
  Closed = 2,
  Frozen = 3
}

export enum AccountType {
  Savings = 0,
  Current = 1
}

export interface Account {
  accountNumber: string;
  customerId: string;
  customer?: Customer;
  accountType: AccountType;
  balance: number;
  bankId: number;
  bank?: Bank;
  status: AccountStatus;
  createdAt: Date;
  updatedAt: Date;
  transactions?: Transaction[];
  atmCard?: ATMCard;
}