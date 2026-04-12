import { Account } from './account.model';

export enum CardStatus {
  Active = 0,
  Blocked = 1,
  Expired = 2,
  Stolen = 3
}

export interface ATMCard {
  cardId: number;
  cardNumber: string;
  accountNumber: string;
  account?: Account;
  cvv: string;
  expiryDate: Date;
  status: CardStatus;
  wrongPinAttempts: number;
  allowedPinAttempts: number;
  pinHash: string;
  isDefaultPinChanged: boolean;
  numberOfTransactions: number;
}