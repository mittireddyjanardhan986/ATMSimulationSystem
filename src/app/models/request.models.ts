import { AccountType } from './account.model';
import { TransactionType } from './transaction.model';
import { OtpPurpose } from './otp.model';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CreateCustomerRequest {
  firstName: string;
  middleName?: string;
  lastName: string;
  mobileNumber: string;
  aadharNumber?: string;
  panNumber?: string;
  email?: string;
}

export interface CreateBankRequest {
  bankName: string;
  ifscCode: string;
  branch: string;
}

export interface CreateAccountRequest {
  customerId: string;
  accountType: AccountType;
  bankId: number;
  initialDeposit: number;
}

export interface TransactionRequest {
  cardNumber: string;
  pin?: string;
  amount?: number;
  toAccountNumber?: string;
  transactionType: TransactionType;
}

export interface OTPRequest {
  mobileNumber: string;
  purpose: OtpPurpose;
  customerId?: string;
}

export interface VerifyOTPRequest {
  mobileNumber: string;
  otpCode: string;
  purpose: OtpPurpose;
}

export interface WithdrawalRequest {
  cardNumber: string;
  pin: string;
  amount: number;
}

export interface DepositRequest {
  cardNumber: string;
  pin: string;
  amount: number;
}

export interface TransferRequest {
  cardNumber: string;
  pin: string;
  amount: number;
  toAccountNumber: string;
}

export interface PinChangeRequest {
  cardNumber: string;
  oldPin: string;
  newPin: string;
}

export interface BalanceEnquiryRequest {
  cardNumber: string;
  pin: string;
}

export interface MiniStatementRequest {
  cardNumber: string;
  pin: string;
}

export interface ForgotPinRequest {
  cardNumber: string;
  mobileNumber: string;
  newPin: string;
  otpCode: string;
}

export interface SetDefaultPinRequest {
  cardNumber: string;
  mobileNumber: string;
  newPin: string;
  otpCode: string;
}

export interface CreateManagerRequest {
  email: string;
  fullName: string;
  password?: string;
}