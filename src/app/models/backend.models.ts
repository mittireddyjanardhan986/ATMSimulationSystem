// Backend DTOs matching your C# models exactly

// Auth DTOs
export interface LoginDTO {
  email: string;
  password: string;
}

export interface AuthResponseDTO {
  token: string;
  expiresAt: Date;
  userId: number;
  email: string;
  role: string;
}

// Customer DTOs
export interface CreateCustomerDTO {
  firstName: string;
  middleName?: string;
  lastName: string;
  mobileNumber: string;
  aadharNumber: string;
  panNumber?: string;
  email: string;
  aadhaarFile: File;
  panFile?: File;
}

export interface GetAllCustomerDTO {
  customerId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  mobileNumber: string;
  aadharNumber?: string;
  panNumber?: string;
  email?: string;
  isKycVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateCustomerDTO {
  customerId: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  mobileNumber?: string;
  panNumber?: string;
  email?: string;
  aadhaarFile?: File;
  panFile?: File;
}

// Transaction DTOs
export interface CreateTransactionDTO {
  cardNumber: string;
  pin?: string;
  otp?: string;
  newPin?: string;
  type: TransactionType;
  toAccountNumber?: string;
  amount?: number;
  summary?: string;
  referenceId?: string;
  isForgotPin?: boolean;
}

export interface GetTransactionDTO {
  transactionId: string;
  type: TransactionType;
  accountNumber: string;
  toAccountNumber?: string;
  transferAmount: number;
  balanceAfter: number;
  status: TransactionStatus;
  summary: string;
  transactionDate: Date;
  referenceId: string;
}

// Bank DTOs
export interface CreateBankDTO {
  bankName: string;
  ifscCode: string;
  branch: string;
}

export interface GetAllBankDTO {
  bankId: number;
  bankName: string;
  ifscCode: string;
  branch: string;
}

// Account DTOs
export interface CreateAccountDTO {
  customerId: string;
  bankId: number;
  accountType: AccountType;
  status: AccountStatus;
  balance: number;
}

export interface GetAllAccountDTO {
  accountNumber: string;
  customerId: string;
  customerName?: string;
  accountType: AccountType;
  balance: number;
  bankId?: number;
  bankName?: string;
  status: AccountStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateAccountDTO {
  accountNumber: string;
  balance?: number;
}

// ATM Card DTOs
export interface CreateATMCardDTO {
  accountNumber: string;
}

export interface GetAllATMCardDTO {
  cardId: number;
  cardNumber: string;
  accountNumber: string;
  cvv: string;
  expiryDate: Date;
  status: CardStatus;
  wrongPinAttempts: number;
  allowedPinAttempts: number;
  isDefaultPinChanged: boolean;
  numberOfTransactions: number;
}

// OTP DTOs
export interface GenerateOTPDTO {
  number: string;
  Purpose: OtpPurpose;
  CustomerId?: string;
  Email?: string;
}

export interface ValidateOTPWithDTO {
  otp: string;
  mobileNumber: string;
  email?: string;
  purpose: OtpPurpose;
  customerId?: string;
}

export interface GetAllOTPWithDTO {
  otpId: number;
  mobileNumber: string;
  otpCode: string;
  expiryTime: Date;
  isUsed: boolean;
  createdAt: Date;
  purpose: OtpPurpose;
  customerId?: string;
}

// Enums (matching your C# enums)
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

export enum AccountType {
  Savings = 0,
  Current = 1
}

export enum AccountStatus {
  Active = 0,
  Dormant = 1,
  Closed = 2,
  Frozen = 3
}

export enum CardStatus {
  Active = 0,
  Blocked = 1,
  Expired = 2,
  Stolen = 3
}

export enum OtpPurpose {
  Registration = 0,
  Login = 1,
  PinChange = 2,
  Transaction = 3,
  ForgotPin = 4
}

export enum Role {
  Admin = 0,
  Manager = 1
}

// API Response wrapper (if your backend uses one)
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}