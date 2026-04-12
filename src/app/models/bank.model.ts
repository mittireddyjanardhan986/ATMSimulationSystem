import { Account } from './account.model';

export interface Bank {
  bankId: number;
  bankName: string;
  ifscCode: string;
  branch: string;
  accounts?: Account[];
}